import ava from 'ava';
import { z } from 'zod';

import { Config, NetworkError } from '../../base';
import type { BackendRuntimeProvider } from '../../core/backend-runtime';
import type { FeatureService } from '../../core/features';
import type { Models } from '../../models';
import { CapabilityRuntime } from '../../plugins/copilot/runtime/capability-runtime';
import { CopilotRuntimeEventConsumer } from '../../plugins/copilot/runtime/copilot-runtime-event-consumer';
import { executeToolCall } from '../../plugins/copilot/runtime/tool/bridge';
import type { ToolRuntime } from '../../plugins/copilot/runtime/tool-runtime';

const test = ava;

async function collect<T>(source: AsyncIterable<T>) {
  const values: T[] = [];
  for await (const value of source) values.push(value);
  return values;
}

function runtimeFixture(
  streamError?: string,
  enabled = true,
  organizationUsers: string[] = []
) {
  const calls: Array<{
    slot: string;
    request?: unknown;
    access?: { organization: boolean; userByok: boolean };
    targetOverride?: { profileId: string; modelId: string };
  }> = [];
  const backend = {
    executeCopilot: async (input: {
      slot: string;
      request: unknown;
      targetOverride?: { profileId: string; modelId: string };
    }) => {
      calls.push(input);
      if (input.slot === 'index.embedding')
        return { events: [], result: { embeddings: [[1, 2]] } };
      if (input.slot === 'search.rerank')
        return { events: [], result: { scores: [0.9] } };
      if (
        input.slot === 'image.generate' ||
        input.slot === 'action.image.filter.anime'
      ) {
        return {
          events: [],
          result: {
            images: [
              { url: 'https://example.com/image.png', media_type: 'image/png' },
            ],
          },
        };
      }
      throw new Error(`unexpected slot ${input.slot}`);
    },
    streamCopilot: (input: {
      slot: string;
      request: unknown;
      targetOverride?: { profileId: string; modelId: string };
    }) => {
      calls.push(input);
      async function* events() {
        if (streamError) {
          yield { type: 'error', message: streamError };
          return;
        }
        yield { type: 'message_start', model: 'opaque/model' };
        yield { type: 'text_delta', text: 'hello' };
        yield { type: 'done', finish_reason: 'stop' };
      }
      return events();
    },
    assertCopilotRoute: async () => {
      throw new Error('llm_timeout: route check timed out');
    },
  } as unknown as BackendRuntimeProvider;
  const tools = { getTools: async () => ({}) } as unknown as ToolRuntime;
  const consumer = {
    consume: async () => {},
  } as unknown as CopilotRuntimeEventConsumer;
  const config = { copilot: { enabled } } as Config;
  const features = {
    canUseOrganizationAi: async (userId: string) =>
      organizationUsers.includes(userId),
  } as unknown as FeatureService;
  return {
    calls,
    runtime: new CapabilityRuntime(backend, tools, consumer, config, features),
  };
}

test('disabled copilot rejects native execution before route access', async t => {
  const { runtime, calls } = runtimeFixture(undefined, false);

  t.false(await runtime.embeddingConfigured('ignored'));
  await t.throwsAsync(runtime.embed('ignored', ['text']), {
    message: 'Copilot is disabled.',
  });
  t.deepEqual(calls, []);
});

test('organization AI is limited to allowed people, background tasks always use it', async t => {
  const { runtime, calls } = runtimeFixture(undefined, true, ['member-ok']);
  const organization = () => calls.at(-1)?.access?.organization;
  const personalKeys = () => calls.at(-1)?.access?.userByok;

  await collect(
    runtime.streamText({}, [{ role: 'user', content: 'hi' }], {
      user: 'member-ok',
    })
  );
  t.true(organization());
  t.true(personalKeys());

  await collect(
    runtime.streamText({}, [{ role: 'user', content: 'hi' }], {
      user: 'member-without-flag',
    })
  );
  t.false(organization());

  // Los títulos de las conversaciones son una tarea de fondo.
  await collect(
    runtime.streamText({}, [{ role: 'user', content: 'hi' }], {
      user: 'member-without-flag',
      builtInRouteId: 'Summary as title',
    })
  );
  t.true(organization());

  t.false(personalKeys());

  await runtime.embed('ignored', ['text'], { user: 'member-ok' });
  t.true(organization());
  t.false(personalKeys());
  await runtime.rerank('ignored', {
    query: 'query',
    candidates: [{ id: 'one', text: 'text' }],
  });
  t.true(organization());
});

test('all operation kinds enter the native slot pipeline', async t => {
  const { runtime, calls } = runtimeFixture();
  t.deepEqual(await runtime.embed('ignored', ['text']), [[1, 2]]);
  t.deepEqual(
    await runtime.rerank('ignored', {
      query: 'query',
      candidates: [{ id: 'one', text: 'text' }],
    }),
    [0.9]
  );
  t.deepEqual(
    await collect(
      runtime.streamImageArtifacts(
        {},
        [{ role: 'user', content: 'draw' }],
        {},
        undefined,
        'action.image.filter.anime'
      )
    ),
    [{ url: 'https://example.com/image.png', media_type: 'image/png' }]
  );
  t.deepEqual(
    calls.map(call => call.slot),
    ['index.embedding', 'search.rerank', 'action.image.filter.anime']
  );
});

test('image request builder receives only serializable request options', async t => {
  const { runtime, calls } = runtimeFixture();
  const controller = new AbortController();

  await collect(
    runtime.streamImageArtifacts({}, [{ role: 'user', content: 'draw' }], {
      quality: 'high',
      seed: 42,
      modelName: 'stabilityai/stable-diffusion-xl-base-1.0',
      loras: [{ path: 'https://example.com/sketch.safetensors', scale: 1 }],
      signal: controller.signal,
      user: 'user-1',
    })
  );

  t.deepEqual(calls[0].request, {
    model: 'route-selected',
    prompt: 'draw',
    operation: 'generate',
    options: {
      quality: 'high',
      outputFormat: 'webp',
      seed: 42,
    },
    providerOptions: {
      provider: 'fal',
      options: {
        model_name: 'stabilityai/stable-diffusion-xl-base-1.0',
        loras: [{ path: 'https://example.com/sketch.safetensors', scale: 1 }],
      },
    },
  });
});

test('text streaming consumes native generic events', async t => {
  const { runtime, calls } = runtimeFixture();
  const chunks = await collect(
    runtime.streamText({ profileId: 'profile-1', modelId: 'vendor/model:B' }, [
      { role: 'user', content: 'hello' },
    ])
  );
  t.is(chunks.join(''), 'hello');
  t.is(calls[0].slot, 'chat.default');
  t.deepEqual(calls[0].targetOverride, {
    profileId: 'profile-1',
    modelId: 'vendor/model:B',
  });
  await t.throwsAsync(runtime.assertRoute('chat.default', {}, {}), {
    instanceOf: NetworkError,
    message: 'route check timed out',
  });
  const slow = runtimeFixture('llm_timeout: stream timed out').runtime;
  await t.throwsAsync(
    async () =>
      await collect(slow.streamText({}, [{ role: 'user', content: 'slow' }])),
    { instanceOf: NetworkError, message: 'stream timed out' }
  );
});

test('product event consumer records route activity and real usage', async t => {
  const records: unknown[] = [];
  const activity: string[] = [];
  const failures: string[] = [];
  const models = {
    copilotUsage: { create: async (value: unknown) => records.push(value) },
    copilotWorkspaceByokConfig: {
      touchUsed: async (_workspaceId: string, profileId: string) =>
        activity.push(profileId),
      markFailure: async (
        _workspaceId: string,
        _profileId: string,
        errorKind: string
      ) => failures.push(errorKind),
    },
  } as unknown as Models;
  const consumer = new CopilotRuntimeEventConsumer(models);
  const route = {
    profileId: 'profile-1',
    source: 'server' as const,
    provider: 'openai',
    model: 'opaque/model:B',
  };
  await consumer.consume(
    [
      {
        type: 'usage',
        route,
        usage: { input_tokens: 3, output_tokens: 2, total_tokens: 5 },
      },
      { type: 'route_selected', route },
    ],
    { workspaceId: 'workspace-1', featureKind: 'chat' }
  );
  t.like(records[0], {
    workspaceId: 'workspace-1',
    provider: 'openai',
    providerSource: 'byok_server',
    model: 'opaque/model:B',
    promptTokens: 3,
    completionTokens: 2,
    totalTokens: 5,
  });
  t.deepEqual(activity, ['profile-1']);

  await consumer.consume(
    [{ type: 'route_selected', route: { ...route, profileId: 'profile-2' } }],
    { workspaceId: 'workspace-1', featureKind: 'chat' }
  );
  t.is(records.length, 1);
  t.deepEqual(activity, ['profile-1', 'profile-2']);

  await consumer.consume(
    [
      {
        type: 'usage',
        route: { ...route, source: 'local', profileId: 'local-1' },
        usage: {
          prompt_tokens: 0,
          completion_tokens: 0,
          total_tokens: 0,
          cached_tokens: 0,
        },
      },
      {
        type: 'route_selected',
        route: { ...route, source: 'local', profileId: 'local-1' },
      },
      {
        type: 'route_selected',
        route: { ...route, source: 'organization', profileId: 'managed-1' },
      },
      {
        type: 'usage',
        route: { ...route, source: 'organization', profileId: 'managed-1' },
        usage: { input_tokens: 4, output_tokens: 3, total_tokens: 7 },
      },
      { type: 'route_failed', route, errorKind: 'upstream_error' },
    ],
    { workspaceId: 'workspace-1', featureKind: 'chat' }
  );
  t.like(records[1], {
    providerSource: 'byok_local',
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
    cachedTokens: 0,
  });
  // El uso del perfil de la organización también queda registrado.
  t.like(records[2], {
    providerSource: 'organization',
    promptTokens: 4,
    completionTokens: 3,
    totalTokens: 7,
  });
  t.deepEqual(activity, ['profile-1', 'profile-2']);
  t.deepEqual(failures, ['upstream_error']);
});

test('tool callback validates arguments and preserves call identity', async t => {
  const result = await executeToolCall(
    {
      echo: {
        description: 'echo',
        inputSchema: z.object({ value: z.string() }),
        execute: async ({ value }) => ({ value }),
      },
    },
    { callId: 'call-1', name: 'echo', args: { value: 'ok' } },
    {}
  );
  t.deepEqual(result, {
    callId: 'call-1',
    name: 'echo',
    args: { value: 'ok' },
    rawArgumentsText: undefined,
    argumentParseError: undefined,
    output: { value: 'ok' },
  });
});

test('tool callback reports missing tools and invalid argument JSON', async t => {
  const missing = await executeToolCall(
    {},
    { callId: 'call-1', name: 'missing', args: {} },
    {}
  );
  const invalid = await executeToolCall(
    {},
    {
      callId: 'call-2',
      name: 'missing',
      args: {},
      rawArgumentsText: '{',
      argumentParseError: 'unexpected end',
    },
    {}
  );
  t.true(missing.isError);
  t.true(invalid.isError);
  t.deepEqual(invalid.output, {
    message: 'Invalid tool arguments JSON',
    rawArguments: '{',
    error: 'unexpected end',
  });
});

test('tool callback rejects invalid zod args without execution', async t => {
  let executed = false;
  const result = await executeToolCall(
    {
      echo: {
        description: 'echo',
        inputSchema: z.object({ value: z.string().trim() }),
        execute: async () => {
          executed = true;
        },
      },
    },
    {
      callId: 'call-1',
      name: 'echo',
      args: { value: 42 },
      rawArgumentsText: '{"value":42}',
    },
    {}
  );

  t.true(result.isError);
  t.false(executed);
});

test('tool callback passes transformed args without prototype pollution', async t => {
  const received: unknown[] = [];
  const result = await executeToolCall(
    {
      echo: {
        description: 'echo',
        inputSchema: z.object({ value: z.string().trim() }).passthrough(),
        execute: async args => received.push(args),
      },
    },
    {
      callId: 'call-1',
      name: 'echo',
      args: JSON.parse('{"value":" AFFiNE ","__proto__":{"polluted":true}}'),
    },
    {}
  );

  t.false(result.isError ?? false);
  t.deepEqual(received, [{ value: 'AFFiNE' }]);
  t.is((Object.prototype as Record<string, unknown>).polluted, undefined);
});
