import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import ava from 'ava';

import {
  recordToolChanges,
  WRITE_TOOLS,
} from '../../plugins/copilot/runtime/tool-changes';
import { toolError } from '../../plugins/copilot/tools/error';

const test = ava;

// Kamayuq (#34): queda registro de cada cambio de la IA, sin texto.

const context = { workspaceId: 'w1', userId: 'u1', sessionId: 's1' };

function setup(execute: (args: any) => unknown) {
  const changes: any[] = [];
  let clock = 1000;
  const tools = recordToolChanges(
    {
      doc_tags_update: { execute },
      doc_read: { execute },
    },
    context,
    async change => {
      changes.push(change);
    },
    () => (clock += 25)
  );
  return { tools, changes };
}

test('a write records who, what, on which page, the result and the time', async t => {
  const { tools, changes } = setup(async () => ({ success: true }));
  await tools.doc_tags_update.execute?.(
    { doc_id: 'page-1', add: ['Secreto del cliente'] },
    {}
  );
  await tools.doc_read.execute?.({ doc_id: 'page-1' }, {});

  t.deepEqual(changes, [
    {
      workspaceId: 'w1',
      userId: 'u1',
      sessionId: 's1',
      tool: 'doc_tags_update',
      targetId: 'page-1',
      status: 'success',
      error: null,
      durationMs: 25,
    },
  ]);
  t.false(
    JSON.stringify(changes).includes('Secreto'),
    'no text from the request'
  );
});

test('a refused change records only the kind of error', async t => {
  const { tools, changes } = setup(async () =>
    toolError('Tag Update Failed', 'Page "Sueldos 2026" cannot be seen.')
  );
  const result: any = await tools.doc_tags_update.execute?.(
    { doc_id: 'page-1' },
    {}
  );
  t.is(result.type, 'error', 'the tool result is unchanged');
  t.like(changes[0], { status: 'error', error: 'Tag Update Failed' });
  t.false(JSON.stringify(changes).includes('Sueldos'));
});

test('a failing tool is recorded and still fails; a failing record does not', async t => {
  const { tools, changes } = setup(async () => {
    throw new Error('boom');
  });
  await t.throwsAsync(
    async () => tools.doc_tags_update.execute?.({ doc_id: 'p' }, {}),
    { message: 'boom' }
  );
  t.like(changes[0], { status: 'error', error: 'Unexpected error' });

  const quiet = recordToolChanges(
    { doc_tags_update: { execute: async () => ({ success: true }) } },
    context,
    async () => {
      throw new Error('database down');
    }
  );
  t.deepEqual(await quiet.doc_tags_update.execute?.({}, {}), {
    success: true,
  });
});

test('every write tool exists', t => {
  const schemas = JSON.parse(
    readFileSync(
      fileURLToPath(
        new URL(
          '../../../../native/src/runtime/backend_runtime/copilot/tool_schemas.json',
          import.meta.url
        )
      ),
      'utf8'
    )
  );
  t.deepEqual(
    [...WRITE_TOOLS].filter(name => !(name in schemas)),
    [],
    'a name in WRITE_TOOLS that is not a tool would never be recorded'
  );
});
