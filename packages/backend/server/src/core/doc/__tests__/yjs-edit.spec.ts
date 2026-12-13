import test from 'ava';
import * as Y from 'yjs';

import {
  addDocToRootDoc,
  createDocWithMarkdown,
  parseYDocToMarkdown,
} from '../../../native';
import {
  appendDocContent,
  findRootDocPage,
  linkChildDoc,
  replaceUniqueText,
  rewriteBlockers,
  setPageTrash,
  unlinkChildDoc,
} from '../yjs-edit';

// Kamayuq (#34): ediciones que hace la IA sobre documentos reales.

function docFrom(markdown: string, id = 'doc-1') {
  const doc = new Y.Doc({ guid: id });
  Y.applyUpdate(doc, createDocWithMarkdown('Página', markdown, id));
  return doc;
}

function markdownOf(doc: Y.Doc, id = 'doc-1') {
  return parseYDocToMarkdown(
    Buffer.from(Y.encodeStateAsUpdate(doc)),
    id,
    false,
    undefined
  ).markdown.trim();
}

function rootWith(...ids: string[]) {
  const root = new Y.Doc();
  for (const id of ids) {
    Y.applyUpdate(
      root,
      addDocToRootDoc(Buffer.from(Y.encodeStateAsUpdate(root)), id, `T ${id}`)
    );
  }
  return root;
}

test('a page goes to the trash and comes back', t => {
  const root = rootWith('a', 'b');
  t.true(setPageTrash(root, 'a', true));
  t.like(findRootDocPage(root, 'a'), { id: 'a', title: 'T a', trash: true });
  t.false(findRootDocPage(root, 'b')!.trash);
  t.false(setPageTrash(root, 'a', true), 'already in the trash');
  t.true(setPageTrash(root, 'a', false));
  t.false(findRootDocPage(root, 'a')!.trash);
  t.throws(() => setPageTrash(root, 'missing', true));
});

test('a page is nested under another one and taken out again', t => {
  const parent = docFrom('Intro');
  t.true(linkChildDoc(parent, 'child-1'));
  t.false(linkChildDoc(parent, 'child-1'), 'already linked');
  const blocks = parent.getMap('blocks') as Y.Map<Y.Map<unknown>>;
  const linked = [...blocks.values()].filter(
    block => block.get('sys:flavour') === 'affine:embed-linked-doc'
  );
  t.is(linked.length, 1);
  t.is(linked[0].get('prop:pageId'), 'child-1');
  t.true(markdownOf(parent).startsWith('Intro'));

  t.is(unlinkChildDoc(parent, 'child-1'), 1);
  t.is(unlinkChildDoc(parent, 'child-1'), 0);
  t.is(markdownOf(parent), 'Intro');
});

test('text is replaced only when it appears once', t => {
  const doc = docFrom('Hola **mundo** querido\n\nOtro párrafo con mundo');
  t.deepEqual(replaceUniqueText(doc, 'mundo', 'x'), {
    ok: false,
    reason: 'ambiguous',
  });
  t.deepEqual(replaceUniqueText(doc, 'no está', 'x'), {
    ok: false,
    reason: 'not_found',
  });
  t.deepEqual(replaceUniqueText(doc, 'Otro párrafo', 'Segundo párrafo'), {
    ok: true,
  });
  // Toma el formato del inicio del fragmento.
  t.deepEqual(replaceUniqueText(doc, 'mundo** querido', 'planeta'), {
    ok: false,
    reason: 'not_found',
  });
  t.deepEqual(replaceUniqueText(doc, 'mundo querido', 'planeta'), {
    ok: true,
  });
  t.is(markdownOf(doc), 'Hola **planeta**\n\nSegundo párrafo con mundo');
});

test('markdown is appended without touching the existing content', t => {
  const doc = docFrom('Primero');
  const before = markdownOf(doc);
  const source = docFrom('## Nuevo\n\n- uno\n- dos', 'tmp');
  t.is(appendDocContent(doc, source), 3, 'heading and two list items');
  t.is(markdownOf(doc), `${before}\n\n## Nuevo\n\n* uno\n* dos`);
  // Los bloques copiados tienen ids nuevos.
  const ids = [...(doc.getMap('blocks') as Y.Map<unknown>).keys()];
  t.is(new Set(ids).size, ids.length);
  t.false(
    ids.some(id =>
      [...(source.getMap('blocks') as Y.Map<unknown>).keys()].includes(id)
    )
  );
});

test('a full rewrite is only allowed when nothing would be lost', t => {
  const plain = docFrom(
    '# Título\n\n- [ ] uno\n\nTexto **fuerte** con [enlace](https://example.com)'
  );
  t.deepEqual(rewriteBlockers(plain), []);

  const withChild = docFrom('Intro');
  linkChildDoc(withChild, 'child-1');
  t.deepEqual(rewriteBlockers(withChild), ['embed-linked-doc']);

  const withMention = docFrom('Ver página');
  for (const [, block] of withMention.getMap('blocks') as Y.Map<
    Y.Map<unknown>
  >) {
    const text = block.get('prop:text');
    if (text instanceof Y.Text && text.length) {
      text.format(0, 3, { reference: { type: 'LinkedPage', pageId: 'x' } });
      text.format(4, 6, { color: 'red' });
    }
  }
  t.deepEqual(rewriteBlockers(withMention), ['color', 'reference']);
});
