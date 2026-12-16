import ava from 'ava';

import { DatabaseEditError } from '../../core/doc/database';
import { buildDatabaseHandlers } from '../../plugins/copilot/tools/database';

const test = ava;

// Kamayuq (#34): la IA usa las bases de datos con los permisos de la persona.

const options = { user: 'u1', workspace: 'w1' } as any;

function setup(allowed: Record<string, string[]>, editError?: Error) {
  const calls: unknown[][] = [];
  const ac = {
    user: () => ({
      workspace: () => ({
        doc: (docId: string) => ({
          can: async (action: string) =>
            (allowed[docId] ?? []).includes(action),
        }),
      }),
    }),
  };
  const writer = {
    readDatabases: async (...args: unknown[]) => {
      calls.push(['readDatabases', ...args]);
      return [{ database_id: 'db1', rows: [] }];
    },
    editDatabase: async (...args: unknown[]) => {
      calls.push(['editDatabase', ...args]);
      if (editError) throw editError;
      return { databaseId: 'db1', rowIds: ['r1'] };
    },
  };
  return {
    db: buildDatabaseHandlers(ac as any, writer as any),
    calls,
  };
}

test('reading needs read permission and writing needs edit permission', async t => {
  const reader = setup({ d1: ['Doc.Read'] });
  t.like(await reader.db.read(options, 'd1'), { doc_id: 'd1' });
  const denied: any = await reader.db.addRows(options, 'd1', undefined, [
    [{ column: 'Title', value: 'x' }],
  ]);
  t.is(denied.type, 'error');
  t.regex(denied.message, /not found/);
  t.is(reader.calls.length, 1, 'nothing was written');

  const nobody: any = await setup({}).db.read(options, 'd1');
  t.is(nobody.type, 'error');
});

test('writes pass the values to check their mentions', async t => {
  const { db, calls } = setup({ d1: ['Doc.Update'] });
  t.like(
    await db.updateRows(options, 'd1', undefined, [
      { rowId: 'r1', cells: [{ column: 'Notas', value: '[A](doc:a)' }] },
    ]),
    { success: true, docId: 'd1' }
  );
  t.deepEqual(calls[0].slice(0, 4), [
    'editDatabase',
    'w1',
    'd1',
    ['[A](doc:a)'],
  ]);
});

test('a wrong value is explained to the AI and nothing changes', async t => {
  const { db } = setup(
    { d1: ['Doc.Update'] },
    new DatabaseEditError('Column "Horas": "x" is not a number.')
  );
  const result: any = await db.addRows(options, 'd1', undefined, [
    [{ column: 'Horas', value: 'x' }],
  ]);
  t.is(result.type, 'error');
  t.is(
    result.message,
    'Column "Horas": "x" is not a number. Nothing was changed.'
  );
});
