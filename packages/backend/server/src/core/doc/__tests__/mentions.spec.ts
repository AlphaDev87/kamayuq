import test from 'ava';
import * as Y from 'yjs';

import {
  addDocToRootDoc,
  createDocWithMarkdown,
  parseYDocToMarkdown,
} from '../../../native';
import {
  convertPageLinks,
  linkedPageIds,
  mentionTarget,
  missingPages,
  nameMentions,
  searchPieces,
  splitMentions,
} from '../mentions';
import { DocWriter } from '../writer';
import { replaceUniqueText, setPageTrash } from '../yjs-edit';

// Kamayuq (#34): la IA menciona páginas escribiendo enlaces a ellas.

const WS = 'ws-1';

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
    `/workspace/${WS}`
  ).markdown.trim();
}

type Run = { insert: unknown; attributes?: Record<string, any> };

function mentionsIn(doc: Y.Doc) {
  const found: string[] = [];
  for (const [, block] of doc.getMap('blocks')) {
    const text = block instanceof Y.Map ? block.get('prop:text') : undefined;
    if (!(text instanceof Y.Text)) continue;
    for (const run of text.toDelta() as Run[]) {
      const reference = run.attributes?.reference;
      if (reference) {
        found.push(`${reference.type}:${reference.pageId}:${run.insert}`);
        // Una mención es solo la referencia: no arrastra el enlace.
        if (run.attributes?.link) found.push('LEFTOVER LINK');
      }
    }
  }
  return found;
}

test('links to pages of this workspace are mentions; other links are not', t => {
  t.is(mentionTarget('doc:abc_1-Z', WS), 'abc_1-Z');
  t.is(mentionTarget(`/workspace/${WS}/abc`, WS), 'abc');
  t.is(
    mentionTarget(`https://staging.kamayuq.com.ar/workspace/${WS}/abc`, WS),
    'abc'
  );
  t.is(mentionTarget(`/workspace/${WS}/abc?mode=page`, WS), 'abc');
  t.is(mentionTarget('/workspace/other/abc', WS), undefined);
  t.is(mentionTarget('https://example.com/page', WS), undefined);
  t.is(mentionTarget('tArF8xfzlV', WS), undefined, 'a bare id is not a link');
});

test('page links become mentions like the ones the editor makes', t => {
  const doc = docFrom(
    'Ver [Tareas](doc:page-a) y [la web](https://example.com).\n\nTambién [ ](/workspace/ws-1/page-b).'
  );
  t.deepEqual(linkedPageIds(doc, WS), ['page-a', 'page-b']);
  t.is(convertPageLinks(doc, WS), 2);
  t.deepEqual(mentionsIn(doc).sort(), [
    'LinkedPage:page-a: ',
    'LinkedPage:page-b: ',
  ]);
  t.deepEqual(linkedPageIds(doc, WS), [], 'nothing left to convert');
  const markdown = markdownOf(doc);
  t.true(markdown.includes('[la web](https://example.com)'));
  t.true(markdown.includes(`(/workspace/${WS}/page-a)`));
});

test('a link split in formatted pieces is a single mention', t => {
  const doc = docFrom('Ver [Ta **reas**](doc:page-a) hoy.');
  t.is(convertPageLinks(doc, WS), 1);
  t.deepEqual(mentionsIn(doc), ['LinkedPage:page-a: ']);
});

test('a text replacement can bring new mentions', t => {
  const doc = docFrom('Pendientes en @Tareas para hoy.');
  const pieces = splitMentions(
    'en [Tareas](doc:page-a) y [web](https://x.y)',
    WS
  );
  t.deepEqual(pieces, ['en ', { pageId: 'page-a' }, ' y [web](https://x.y)']);
  t.deepEqual(replaceUniqueText(doc, 'en @Tareas', pieces), { ok: true });
  t.deepEqual(mentionsIn(doc), ['LinkedPage:page-a: ']);
  t.is(
    markdownOf(doc),
    'Pendientes en [](/workspace/ws-1/page-a) y [web](https://x.y) para hoy.'
  );
});

test('text is found as the AI reads it, mentions and links included', t => {
  // El caso de staging: la IA copia la mención tal como la lee.
  const doc = docFrom(
    'Por acá vamos al área de [Tareas](doc:page-a). Así no perdemos nada.\n\nVer [la web](https://example.com) y [Notas](/workspace/ws-1/page-c).'
  );
  convertPageLinks(doc, WS);
  const read = markdownOf(doc);
  t.true(read.includes('área de [](/workspace/ws-1/page-a).'));

  const search = searchPieces('área de [Tareas](/workspace/ws-1/page-a).', WS);
  t.deepEqual(search, ['área de ', { pageId: 'page-a', label: 'Tareas' }, '.']);
  t.deepEqual(
    replaceUniqueText(
      doc,
      search,
      splitMentions('página [Prueba Tareas](doc:page-b).', WS)
    ),
    { ok: true }
  );
  t.deepEqual(mentionsIn(doc).sort(), [
    'LinkedPage:page-b: ',
    'LinkedPage:page-c: ',
  ]);
  t.true(
    markdownOf(doc).startsWith(
      'Por acá vamos al página [](/workspace/ws-1/page-b). Así no perdemos nada.'
    ),
    'the sentence is not duplicated'
  );

  // Un enlace común vale por su texto.
  t.deepEqual(
    replaceUniqueText(
      doc,
      searchPieces('Ver [la web](https://example.com)', WS),
      'Mirar la web'
    ),
    { ok: true }
  );
  // Un enlace común a una página (no una mención) también se encuentra.
  const linked = docFrom('Ir a [Notas](/workspace/ws-1/page-c) hoy.');
  t.deepEqual(
    replaceUniqueText(
      linked,
      searchPieces('a [Notas](/workspace/ws-1/page-c) hoy', WS),
      splitMentions('a [Notas](doc:page-c) mañana', WS)
    ),
    { ok: true }
  );
  t.deepEqual(mentionsIn(linked), ['LinkedPage:page-c: ']);
});

test('only pages that exist and are not in the trash can be mentioned', t => {
  const pages = [
    { id: 'a', title: 'A', trash: false },
    { id: 'b', title: 'B', trash: true },
  ];
  t.deepEqual(missingPages(['a', 'b', 'c', WS], pages, WS), ['b', 'c', WS]);
});

test('mentions read from a page carry the page title', t => {
  const pages = [{ id: 'page-a', title: 'Tareas [v2]', trash: false }];
  t.is(
    nameMentions(
      'Ver [](/workspace/ws-1/page-a), [Otro](/workspace/ws-1/page-a) y [ ](/workspace/ws-1/gone).',
      WS,
      pages
    ),
    'Ver [Tareas \\[v2\\]](/workspace/ws-1/page-a), [Otro](/workspace/ws-1/page-a) y [Untitled](/workspace/ws-1/gone).'
  );
});

// El escritor completo, con un almacenamiento en memoria.

function memoryWriter() {
  const docs = new Map<string, Y.Doc>();
  const docOf = (ws: string, id: string) => {
    const key = `${ws}/${id}`;
    if (!docs.has(key)) docs.set(key, new Y.Doc({ guid: id }));
    return docs.get(key)!;
  };
  const storage = {
    getDoc: async (ws: string, id: string) => {
      const doc = docs.get(`${ws}/${id}`);
      return doc ? { bin: Buffer.from(Y.encodeStateAsUpdate(doc)) } : null;
    },
    pushDocUpdates: async (ws: string, id: string, updates: Uint8Array[]) => {
      for (const update of updates) Y.applyUpdate(docOf(ws, id), update);
      return Date.now();
    },
    isEmptyBin: (bin: Uint8Array) => bin.byteLength <= 2,
  };
  const root = docOf(WS, WS);
  for (const id of ['page-a', 'page-b']) {
    Y.applyUpdate(
      root,
      addDocToRootDoc(Buffer.from(Y.encodeStateAsUpdate(root)), id, `T ${id}`)
    );
  }
  setPageTrash(root, 'page-b', true);
  const writer = new DocWriter(storage as any, { emit: () => {} } as any);
  return { writer, docOf, docs };
}

test('the writer creates, appends and edits pages with real mentions', async t => {
  const { writer, docOf } = memoryWriter();
  const { docId } = await writer.createDoc(
    WS,
    'Nueva',
    'Ver [Tareas](doc:page-a).'
  );
  t.deepEqual(mentionsIn(docOf(WS, docId)), ['LinkedPage:page-a: ']);

  await writer.appendDocMarkdown(WS, docId, 'Y otra vez [A](doc:page-a).');
  await writer.replaceDocText(
    WS,
    docId,
    'Y otra vez',
    'Ahora [A](doc:page-a) y'
  );
  t.is(mentionsIn(docOf(WS, docId)).length, 3);
});

test('the writer rewrites a page keeping the mentions it is given', async t => {
  const { writer, docOf } = memoryWriter();
  const { docId } = await writer.createDoc(WS, 'Nueva', 'Texto viejo.');
  await writer.updateDoc(WS, docId, 'Texto nuevo con [Tareas](doc:page-a).');
  t.deepEqual(mentionsIn(docOf(WS, docId)), ['LinkedPage:page-a: ']);
});

test('nothing is written when a mention points to a page that cannot be mentioned', async t => {
  const { writer, docs, docOf } = memoryWriter();
  const before = docs.size;
  for (const id of ['missing', 'page-b']) {
    await t.throwsAsync(writer.createDoc(WS, 'Nueva', `Ver [X](doc:${id}).`), {
      message: new RegExp(`do not exist or are in the trash: ${id}`),
    });
  }
  t.is(docs.size, before, 'no page was created');

  await t.throwsAsync(
    writer.createDoc(
      WS,
      'Nueva',
      'Ver [A](doc:page-a).',
      undefined,
      async () => false
    ),
    { message: /page-a/ },
    'a page the person cannot see is not mentioned'
  );

  const { docId } = await writer.createDoc(WS, 'Nueva', 'Hola mundo.');
  const state = Y.encodeStateVector(docOf(WS, docId));
  await t.throwsAsync(
    writer.replaceDocText(WS, docId, 'mundo', '[X](doc:missing)')
  );
  await t.throwsAsync(writer.appendDocMarkdown(WS, docId, '[X](doc:missing)'));
  await t.throwsAsync(writer.updateDoc(WS, docId, '[X](doc:missing)'));
  t.deepEqual(
    Y.encodeStateVector(docOf(WS, docId)),
    state,
    'the page is unchanged'
  );
});
