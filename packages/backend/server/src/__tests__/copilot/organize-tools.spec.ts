import ava from 'ava';
import * as Y from 'yjs';

import { buildOrganizeHandlers } from '../../plugins/copilot/tools/organize';

const test = ava;

// Kamayuq (#34): la IA organiza con los permisos de la persona.

const options = { user: 'u1', workspace: 'w1' } as any;

function setup(workspace: string[], docs: Record<string, string[]>) {
  const folders = new Y.Doc();
  const root = new Y.Doc();
  const pageList = new Y.Array<Y.Map<unknown>>();
  for (const id of ['a', 'b', 'secret', 'old']) {
    const page = new Y.Map<unknown>();
    page.set('id', id);
    pageList.push([page]);
  }
  root.getMap('meta').set('pages', pageList);
  const icons = new Y.Doc();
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
    readWorkspaceRoot: async () => root,
    editWorkspaceRoot: async (_ws: string, edit: (doc: Y.Doc) => unknown) =>
      edit(root),
    editExplorerIcons: async (_ws: string, edit: (doc: Y.Doc) => unknown) =>
      edit(icons),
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

const editor = {
  a: ['Doc.Read', 'Doc.Update'],
  b: ['Doc.Read'],
  old: ['Doc.Read', 'Doc.Update'],
};

test('tagging a page needs permission to edit it', async t => {
  const organize = setup(['Workspace.Organize.Read'], editor);
  const tagged: any = await organize.tagDoc(options, 'a', ['Urgente'], []);
  t.like(tagged, { success: true, created: ['Urgente'] });

  const readOnly: any = await organize.tagDoc(options, 'b', ['Urgente'], []);
  t.regex(readOnly.message, /cannot edit this page/);
  const trashed: any = await organize.tagDoc(options, 'old', ['Urgente'], []);
  t.regex(trashed.message, /in the trash/);
  const hidden: any = await organize.tagDoc(options, 'secret', ['x'], []);
  t.regex(hidden.message, /cannot be seen/);

  const listed: any = await organize.tags(options);
  t.deepEqual(listed.tags[0].pages, [{ doc_id: 'a', title: 'Acta' }]);
});

test('collections hold only visible pages and need workspace write access', async t => {
  const reading = setup(['Workspace.Organize.Read'], editor);
  const refused: any = await reading.createCollection(options, 'Proyecto', []);
  t.regex(refused.message, /cannot organize/);

  const organize = setup(['Workspace.Sync', 'Workspace.Organize.Read'], editor);
  const hidden: any = await organize.createCollection(options, 'Proyecto', [
    'a',
    'secret',
  ]);
  t.regex(hidden.message, /secret\. Nothing was changed/);

  const created: any = await organize.createCollection(options, 'Proyecto', [
    'a',
  ]);
  t.like(created, { success: true, name: 'Proyecto', added: 1 });
  const listed: any = await organize.collections(options);
  t.deepEqual(listed.collections[0].pages, [{ doc_id: 'a', title: 'Acta' }]);

  const missing: any = await organize.deleteCollection(options, 'nope');
  t.regex(
    missing.message,
    /not found\. Use collection_list.*Nothing was changed/
  );
});

test('a page icon needs permission to edit the page', async t => {
  const organize = setup([], editor);
  t.like(await organize.setIcon(options, 'a', '📘'), {
    success: true,
    icon: '📘',
  });
  const refused: any = await organize.setIcon(options, 'b', '📘');
  t.regex(refused.message, /cannot edit this page/);
  const invalid: any = await organize.setIcon(options, 'a', 'libro');
  t.regex(invalid.message, /single emoji.*Nothing was changed/);
});
