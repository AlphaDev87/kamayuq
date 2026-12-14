import ava from 'ava';

import {
  buildDocCreateHandler,
  buildDocEditTextHandler,
  buildDocMoveHandler,
  buildDocTrashHandler,
  buildDocUpdateHandler,
} from '../../plugins/copilot/tools/doc-write';

const test = ava;

// Kamayuq (#34): la IA escribe con los permisos de quien le pide el cambio.

const options = { user: 'u1', workspace: 'w1' } as any;

function setup(allowed: Record<string, string[]> = {}) {
  const calls: unknown[][] = [];
  const ac = {
    user: () => ({
      workspace: () => ({
        assert: async () => {},
        doc: (docId: string) => ({
          can: async (action: string) =>
            (allowed[docId] ?? []).includes(action),
        }),
      }),
    }),
  };
  const record =
    (name: string, value?: unknown) =>
    async (...args: unknown[]) => {
      calls.push([name, ...args]);
      return value;
    };
  const writer = {
    createDoc: record('createDoc', { docId: 'new' }),
    linkDoc: record('linkDoc', true),
    unlinkDoc: record('unlinkDoc', 1),
    updateDoc: record('updateDoc', { success: true }),
    getRewriteBlockers: record('getRewriteBlockers', []),
    appendDocMarkdown: record('appendDocMarkdown', 1),
    replaceDocText: record('replaceDocText', { ok: true }),
    getDocPage: record('getDocPage', {
      id: 'd1',
      title: 'Actas',
      trash: false,
    }),
    setDocTrash: record('setDocTrash', true),
  };
  return { ac: ac as any, writer: writer as any, calls };
}

test('a new page can be nested under a parent the person can edit', async t => {
  const { ac, writer, calls } = setup({ parent: ['Doc.Update'] });
  const create = buildDocCreateHandler(ac, writer);
  t.like(await create(options, 'Hija', 'texto', 'parent'), {
    success: true,
    docId: 'new',
    parentDocId: 'parent',
  });
  t.deepEqual(calls[1], ['linkDoc', 'w1', 'parent', 'new', 'u1']);

  const denied = setup();
  const result: any = await buildDocCreateHandler(denied.ac, denied.writer)(
    options,
    'Hija',
    'texto',
    'parent'
  );
  t.is(result.type, 'error');
  t.is(denied.calls.length, 0, 'nothing is created');
});

test('without permission the document looks like it does not exist', async t => {
  const { ac, writer, calls } = setup({ d1: ['Doc.Read'] });
  for (const result of [
    await buildDocUpdateHandler(ac, writer)(options, 'd1', 'x'),
    await buildDocEditTextHandler(ac, writer)(options, 'd1', 'a', 'b'),
    await buildDocTrashHandler(ac, writer)(options, 'd1', true),
  ] as any[]) {
    t.is(result.type, 'error');
    t.regex(result.message, /not found/);
  }
  t.is(calls.length, 0);
});

test('the workspace root document is never edited', async t => {
  const { ac, writer, calls } = setup({ w1: ['Doc.Update', 'Doc.Trash'] });
  const result: any = await buildDocTrashHandler(ac, writer)(
    options,
    'w1',
    true
  );
  t.is(result.type, 'error');
  t.is(calls.length, 0);
});

test('append mode adds content at the end', async t => {
  const { ac, writer, calls } = setup({ d1: ['Doc.Update'] });
  await buildDocUpdateHandler(ac, writer)(
    options,
    'd1',
    '# T\n\nMás',
    'append'
  );
  t.deepEqual(calls[0].slice(0, 5), [
    'appendDocMarkdown',
    'w1',
    'd1',
    'Más',
    'u1',
  ]);
});

test('a full rewrite is refused when the page has content it would lose', async t => {
  const { ac, writer, calls } = setup({ d1: ['Doc.Update'] });
  writer.getRewriteBlockers = async () => ['database', 'reference'];
  const result: any = await buildDocUpdateHandler(ac, writer)(
    options,
    'd1',
    'Nuevo'
  );
  t.regex(result.message, /database, reference/);
  t.false(calls.some(([name]) => name === 'updateDoc'));

  const plain = setup({ d1: ['Doc.Update'] });
  await buildDocUpdateHandler(plain.ac, plain.writer)(options, 'd1', 'Nuevo');
  t.deepEqual(plain.calls.at(-1)!.slice(0, 5), [
    'updateDoc',
    'w1',
    'd1',
    'Nuevo',
    'u1',
  ]);
});

test('text edits explain why they could not be applied', async t => {
  const { ac, writer } = setup({ d1: ['Doc.Update'] });
  writer.replaceDocText = async () => ({ ok: false, reason: 'ambiguous' });
  const result: any = await buildDocEditTextHandler(ac, writer)(
    options,
    'd1',
    'a',
    'b'
  );
  t.regex(result.message, /more than once/);
});

test('trash and restore check their own permission and current state', async t => {
  const { ac, writer, calls } = setup({ d1: ['Doc.Trash'] });
  const trash = buildDocTrashHandler(ac, writer);
  t.like(await trash(options, 'd1', true), { success: true });
  t.deepEqual(calls.at(-1), ['setDocTrash', 'w1', 'd1', true, 'u1']);
  // Restaurar pide otro permiso.
  t.is(((await trash(options, 'd1', false)) as any).type, 'error');

  const restorable = setup({ d1: ['Doc.Restore'] });
  const restore = buildDocTrashHandler(restorable.ac, restorable.writer);
  const result: any = await restore(options, 'd1', false);
  t.regex(result.message, /was not in the trash/);
  t.false(restorable.calls.some(call => call[0] === 'setDocTrash'));
});

test('moving needs to edit the new and the old parent', async t => {
  const { ac, writer, calls } = setup({
    d1: ['Doc.Read'],
    to: ['Doc.Update'],
    from: ['Doc.Update'],
  });
  const move = buildDocMoveHandler(ac, writer);
  t.like(await move(options, 'd1', 'to', 'from'), { success: true });
  t.deepEqual(
    calls.map(call => call[0]),
    ['linkDoc', 'unlinkDoc']
  );
  t.is(((await move(options, 'd1', 'd1')) as any).type, 'error');

  const blocked = setup({ d1: ['Doc.Read'], to: ['Doc.Update'] });
  const result: any = await buildDocMoveHandler(blocked.ac, blocked.writer)(
    options,
    'd1',
    'to',
    'from'
  );
  t.is(result.type, 'error');
  t.is(blocked.calls.length, 0);
});

test('a page is only mentioned when the person can see it', async t => {
  const { ac, writer, calls } = setup({
    d1: ['Doc.Read', 'Doc.Update'],
    visible: ['Doc.Read'],
  });
  await buildDocEditTextHandler(ac, writer)(
    options,
    'd1',
    'a',
    '[V](doc:visible)'
  );
  const canMention = calls.at(-1)!.at(-1) as (id: string) => Promise<boolean>;
  t.true(await canMention('visible'));
  t.false(await canMention('hidden'));
  t.false(await canMention('w1'), 'the workspace itself is not a page');
});
