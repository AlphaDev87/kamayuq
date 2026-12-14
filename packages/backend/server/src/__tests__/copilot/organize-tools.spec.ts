import ava from 'ava';
import * as Y from 'yjs';

import { buildOrganizeHandlers } from '../../plugins/copilot/tools/organize';

const test = ava;

// Kamayuq (#34): la IA organiza con los permisos de la persona.

const options = { user: 'u1', workspace: 'w1' } as any;

function setup(workspace: string[], docs: Record<string, string[]>) {
  const folders = new Y.Doc();
  const ac = {
    user: () => ({
      workspace: () => ({
        can: async (action: string) => workspace.includes(action),
        doc: (docId: string) => ({
          can: async (action: string) => (docs[docId] ?? []).includes(action),
        }),
      }),
    }),
  };
  const writer = {
    listPages: async () => [
      { id: 'a', title: 'Acta', trash: false },
      { id: 'b', title: 'Borrador', trash: false },
      { id: 'secret', title: 'Secreto', trash: false },
      { id: 'old', title: 'Vieja', trash: true },
    ],
    readFolders: async () =>
      (await import('../../core/doc/folders')).readFolders(folders),
    editFolders: async (_ws: string, edit: (doc: Y.Doc) => unknown) =>
      edit(folders),
  };
  const models = {
    doc: {
      findTimestampsByWorkspaceId: async () => ({
        a: 100,
        b: 300,
        secret: 400,
        old: 500,
        db$w1$folders: 600,
      }),
    },
  };
  return buildOrganizeHandlers(ac as any, writer as any, models as any);
}

const reader = { a: ['Doc.Read'], b: ['Doc.Read'], old: ['Doc.Read'] };

test('folders hold only pages the person can see', async t => {
  const organize = setup(['Workspace.Sync', 'Workspace.Organize.Read'], reader);
  const refused: any = await organize.create(options, 'Pruebas', null, [
    'a',
    'secret',
    'old',
  ]);
  t.is(refused.type, 'error');
  t.regex(refused.message, /secret, old\. Nothing was changed/);

  const created: any = await organize.create(options, 'Pruebas', null, ['a']);
  t.like(created, { success: true, added: 1 });
  const listed: any = await organize.list(options);
  t.deepEqual(listed.folders[0].pages, [{ doc_id: 'a', title: 'Acta' }]);
});

test('changing folders needs write access to the workspace', async t => {
  const organize = setup(['Workspace.Organize.Read'], reader);
  const result: any = await organize.create(options, 'Pruebas', null, []);
  t.is(result.type, 'error');
  t.regex(result.message, /cannot organize/);
});

test('recent pages are the visible ones, newest first', async t => {
  const organize = setup([], reader);
  const result: any = await organize.recent(options, 7, 10);
  t.deepEqual(
    result.pages.map((page: any) => page.title),
    ['Borrador', 'Acta'],
    'no hidden, trashed or internal documents'
  );
});
