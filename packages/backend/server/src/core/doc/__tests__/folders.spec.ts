import test from 'ava';
import * as Y from 'yjs';

import {
  createFolder,
  deleteFolder,
  FolderEditError,
  readFolders,
  updateFolder,
} from '../folders';

// Kamayuq (#34): carpetas de la barra lateral que maneja la IA.

test('a folder is stored as the sidebar stores it, after the existing ones', t => {
  const doc = new Y.Doc();
  // Una carpeta creada desde la app, con una clave del frontend.
  const existing = doc.getMap('old');
  existing.set('id', 'old');
  existing.set('type', 'folder');
  existing.set('data', 'Proyectos');
  existing.set('index', 'a00' + 'x'.repeat(32));

  const { folderId, added } = createFolder(doc, 'Pruebas', null, [
    'p1',
    'p2',
    'p1',
  ]);
  t.is(added, 2);
  const record = doc.getMap(folderId).toJSON();
  t.like(record, { id: folderId, type: 'folder', data: 'Pruebas' });
  t.false('parentId' in record, 'top level folders have no parent');
  t.true(record.index > String(existing.get('index')), 'it goes last');
  t.regex(record.index, /0[1-9A-Za-z]{32}$/, 'same key format as the app');

  t.deepEqual(readFolders(doc), [
    {
      folder_id: 'old',
      name: 'Proyectos',
      parent_folder_id: null,
      doc_ids: [],
    },
    {
      folder_id: folderId,
      name: 'Pruebas',
      parent_folder_id: null,
      doc_ids: ['p1', 'p2'],
    },
  ]);
});

test('folders are renamed and get pages added and taken out', t => {
  const doc = new Y.Doc();
  const { folderId } = createFolder(doc, 'Pruebas', null, ['p1', 'p2']);
  t.like(
    updateFolder(doc, folderId, {
      renameTo: 'Pruebas IA',
      addDocIds: ['p3', 'p2'],
      removeDocIds: ['p1'],
    }),
    { added: 1, removed: 1 }
  );
  t.like(readFolders(doc)[0], {
    name: 'Pruebas IA',
    doc_ids: ['p2', 'p3'],
  });

  t.throws(() => createFolder(doc, ' pruebas ia ', null), {
    instanceOf: FolderEditError,
    message: /already a folder "Pruebas IA"/,
  });
  t.throws(() => updateFolder(doc, 'nope', { renameTo: 'x' }), {
    message: /Folder nope not found/,
  });
});

test('deleting a folder removes its subfolders but not the pages', t => {
  const doc = new Y.Doc();
  const parent = createFolder(doc, 'Proyecto', null, ['p1']).folderId;
  const child = createFolder(doc, 'Notas', parent, ['p2', 'p3']).folderId;
  createFolder(doc, 'Otra', null, ['p1']);

  t.deepEqual(deleteFolder(doc, parent), {
    name: 'Proyecto',
    folders: 2,
    links: 3,
  });
  t.deepEqual(
    readFolders(doc).map(folder => folder.name),
    ['Otra']
  );
  // Como el frontend: el registro borrado conserva solo el id y la marca.
  t.deepEqual(doc.getMap(child).toJSON(), { id: child, $$DELETED: true });
});
