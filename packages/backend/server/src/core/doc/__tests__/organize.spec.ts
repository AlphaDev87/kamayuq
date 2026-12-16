import test from 'ava';
import * as Y from 'yjs';

import {
  createCollection,
  deleteCollection,
  readCollections,
  readDocIcon,
  readTags,
  setDocIcon,
  updateCollection,
  updateDocTags,
} from '../organize';

// Kamayuq (#34): etiquetas, colecciones e íconos con el formato de la app.

function workspace() {
  const root = new Y.Doc();
  const pages = new Y.Array<Y.Map<unknown>>();
  for (const id of ['a', 'b']) {
    const page = new Y.Map<unknown>();
    page.set('id', id);
    page.set('title', id.toUpperCase());
    pages.push([page]);
  }
  root.getMap('meta').set('pages', pages);
  return root;
}

test('tags are created once, by name, and attached to the page', t => {
  const root = workspace();
  const first = updateDocTags(root, 'a', ['Urgente', 'urgente '], [], 'red');
  t.deepEqual(first, { added: ['Urgente'], removed: [], created: ['Urgente'] });

  const second = updateDocTags(root, 'b', ['URGENTE', 'Cliente'], []);
  t.deepEqual(second.created, ['Cliente'], 'reuses the existing tag');

  const tags = readTags(root);
  t.is(tags.length, 2);
  t.like(tags[0], { name: 'Urgente', color: 'red', doc_ids: ['a', 'b'] });

  // Lo que lee la app: `properties.tags.options` es una lista de Y, y la
  // página guarda los ids de sus etiquetas.
  const options = (root.getMap('meta').get('properties') as Y.Map<any>)
    .get('tags')
    .get('options');
  t.true(options instanceof Y.Array);
  t.like(options.get(0).toJSON(), {
    value: 'Urgente',
    color: 'var(--affine-tag-red)',
  });
});

test('removing a tag from a page keeps it in the workspace', t => {
  const root = workspace();
  updateDocTags(root, 'a', ['Urgente'], []);
  const result = updateDocTags(root, 'a', [], ['urgente', 'no existe']);
  t.deepEqual(result.removed, ['Urgente']);
  t.deepEqual(readTags(root)[0].doc_ids, []);
  t.throws(() => updateDocTags(root, 'zzz', ['x'], []), {
    message: /not in the workspace/,
  });
});

test('collections keep the app format and only hold existing pages', t => {
  const root = workspace();
  const { collection_id } = createCollection(root, 'Proyecto', ['a', 'a']);
  t.throws(() => createCollection(root, 'proyecto', []), {
    message: /already exists/,
  });
  t.throws(() => createCollection(root, 'Otra', ['zzz']), {
    message: /not in the workspace/,
  });

  t.like(
    updateCollection(root, collection_id, {
      renameTo: 'Proyecto X',
      addDocIds: ['b'],
      removeDocIds: ['a'],
    }),
    { name: 'Proyecto X', added: 1, removed: 1 }
  );
  t.deepEqual(readCollections(root), [
    {
      collection_id,
      name: 'Proyecto X',
      doc_ids: ['b'],
      has_rules: false,
    },
  ]);
  const stored = (
    root.getMap('setting').get('collections') as Y.Array<any>
  ).get(0);
  t.deepEqual(stored.rules, { filters: [] }, 'what the app expects');

  deleteCollection(root, collection_id);
  t.deepEqual(readCollections(root), []);
  t.throws(() => deleteCollection(root, collection_id), {
    message: /not found/,
  });
});

test('a page icon is an emoji record, and can be removed', t => {
  const icons = new Y.Doc();
  setDocIcon(icons, 'a', '📘');
  t.is(readDocIcon(icons, 'a'), '📘');
  t.deepEqual(icons.getMap('doc:a').toJSON(), {
    id: 'doc:a',
    icon: { type: 'emoji', unicode: '📘' },
  });
  t.throws(() => setDocIcon(icons, 'a', 'libro'), { message: /single emoji/ });
  t.is(readDocIcon(icons, 'a'), '📘', 'a refused icon changes nothing');

  setDocIcon(icons, 'a', null);
  t.is(readDocIcon(icons, 'a'), null);
});
