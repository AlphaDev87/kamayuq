import '../../plugins/copilot/runtime/prompt-runtime';

import ava from 'ava';

import { ToolRuntime } from '../../plugins/copilot/runtime/tool-runtime';

const test = ava;

// Kamayuq (#33, etapa 5): doc_compose tiene que llegarle al modelo con el
// pedido de la persona, no solo con "Write an article about this".
test('doc_compose forwards the user request to the prompt runtime', async t => {
  const calls: Array<{ name: string; options: any }> = [];
  const promptRuntime = {
    runText: async (name: string, _params: unknown, options: any) => {
      calls.push({ name, options });
      return 'Cuerpo del documento';
    },
  };
  const runtime = new ToolRuntime(
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    promptRuntime as any,
    {} as any,
    {} as any,
    {} as any
  );

  const tools = await runtime.getTools(
    { tools: ['docCompose'], user: 'u1', workspace: 'w1' } as any,
    'model'
  );
  const result = await (tools.doc_compose as any).execute(
    { title: 'Plan', userPrompt: 'Un plan de lectura sobre agroecología' },
    { toolCallId: 'c1', messages: [] }
  );

  t.is(result.markdown, 'Cuerpo del documento');
  t.is(calls.length, 1);
  t.deepEqual(calls[0].options.appendMessages, [
    { role: 'user', content: 'Un plan de lectura sobre agroecología' },
  ]);
  t.is(calls[0].options.providerOptions.user, 'u1');
});
