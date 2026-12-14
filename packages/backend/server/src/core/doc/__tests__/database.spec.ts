import test from 'ava';
import * as Y from 'yjs';

import { createDocWithMarkdown, parseYDocToMarkdown } from '../../../native';
import {
  addDatabaseRows,
  createDatabase,
  DatabaseEditError,
  deleteDatabaseRows,
  readDatabases,
  updateDatabaseRows,
} from '../database';
import { DocWriter } from '../writer';

// Kamayuq (#34): bases de datos que lee y escribe la IA.

const WS = 'ws-1';

function docFrom(markdown = 'Intro', id = 'doc-1') {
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

const cells = (values: Record<string, string>) =>
  Object.entries(values).map(([column, value]) => ({ column, value }));

function tasksDoc() {
  const doc = docFrom();
  const { databaseId, rowIds } = createDatabase(
    doc,
    WS,
    {
      title: 'Tareas',
      titleColumn: 'Tarea',
      columns: [
        { name: 'Estado', type: 'select', options: ['Pendiente', 'Hecho'] },
        { name: 'Etiquetas', type: 'multi-select' },
        { name: 'Horas', type: 'number' },
        { name: 'Listo', type: 'checkbox' },
        { name: 'Vence', type: 'date' },
        { name: 'Notas', type: 'rich-text' },
      ],
      rows: [
        cells({ Tarea: 'Escribir acta', Estado: 'pendiente', Horas: '1,5' }),
        cells({ Tarea: 'Enviar minuta', Estado: 'Hecho', Listo: 'sí' }),
      ],
    },
    'user-1'
  );
  return { doc, databaseId, rowIds };
}

test('a database is created at the end of the page, as the editor stores it', t => {
  const { doc, databaseId, rowIds } = tasksDoc();
  const [db] = readDatabases(doc);
  t.like(db, { database_id: databaseId, title: 'Tareas', row_count: 2 });
  t.deepEqual(
    db.columns.map(column => `${column.name}:${column.type}`),
    [
      'Tarea:title',
      'Estado:select',
      'Etiquetas:multi-select',
      'Horas:number',
      'Listo:checkbox',
      'Vence:date',
      'Notas:rich-text',
    ]
  );
  t.deepEqual(db.columns[1].options, ['Pendiente', 'Hecho']);
  t.deepEqual(db.views, [{ name: 'Table View', mode: 'table' }]);
  t.deepEqual(
    db.rows.map(row => row.row_id),
    rowIds
  );
  t.like(db.rows[0].cells, {
    Tarea: 'Escribir acta',
    Estado: 'Pendiente',
    Horas: 1.5,
    Listo: null,
  });
  t.like(db.rows[1].cells, { Estado: 'Hecho', Listo: true });

  // El lector nativo (el mismo de doc_read) entiende el bloque.
  const markdown = markdownOf(doc);
  t.true(markdown.startsWith('Intro'));
  t.true(markdown.includes('Escribir acta'), markdown);
  t.true(markdown.includes('Pendiente'), markdown);

  // Cada fila es un párrafo con su creador.
  const row = doc.getMap('blocks').get(rowIds[0]) as Y.Map<unknown>;
  t.is(row.get('sys:flavour'), 'affine:paragraph');
  t.is(row.get('prop:meta:createdBy'), 'user-1');
});

test('rows are added, changed and deleted', t => {
  const { doc, rowIds } = tasksDoc();
  const added = addDatabaseRows(doc, WS, undefined, [
    cells({
      Tarea: 'Revisar [Acta](doc:page-a)',
      Etiquetas: 'urgente, Legal, URGENTE',
      Vence: '2026-12-20',
    }),
  ]);
  updateDatabaseRows(doc, WS, undefined, [
    { rowId: rowIds[0], cells: cells({ Estado: 'Bloqueado', Horas: '' }) },
  ]);
  deleteDatabaseRows(doc, WS, undefined, [rowIds[1]]);

  const [db] = readDatabases(doc, new Map([['page-a', 'Acta 12']]));
  t.deepEqual(db.columns[1].options, ['Pendiente', 'Hecho', 'Bloqueado']);
  t.deepEqual(db.columns[2].options, ['urgente', 'Legal']);
  t.deepEqual(
    db.rows.map(row => row.cells.Tarea),
    ['Escribir acta', 'Revisar [Acta 12](doc:page-a)']
  );
  t.like(db.rows[0].cells, { Estado: 'Bloqueado', Horas: null });
  t.like(db.rows[1].cells, { Vence: '2026-12-20' });
  t.deepEqual(db.rows[1].cells.Etiquetas, ['urgente', 'Legal']);
  t.false(doc.getMap('blocks').has(rowIds[1]), 'the deleted row block is gone');
  t.is(added.rowIds.length, 1);
});

test('a board groups its cards by a select column', t => {
  const doc = docFrom();
  createDatabase(doc, WS, {
    title: 'Tablero',
    columns: [
      { name: 'Prioridad', type: 'number' },
      { name: 'Estado', type: 'select', options: ['A', 'B'] },
    ],
    view: 'kanban',
  });
  const [db] = readDatabases(doc);
  t.deepEqual(db.views, [{ name: 'Kanban View', mode: 'kanban' }]);
  const block = [...doc.getMap('blocks').values()].find(
    b => (b as Y.Map<unknown>).get('sys:flavour') === 'affine:database'
  ) as Y.Map<unknown>;
  const view = (block.get('prop:views') as Y.Array<Y.Map<unknown>>).get(0);
  const status = (block.get('prop:columns') as Y.Array<Y.Map<unknown>>).get(2);
  t.deepEqual(view.get('groupBy'), {
    columnId: status.get('id'),
    name: 'select',
    type: 'groupBy',
  });

  t.throws(
    () =>
      createDatabase(doc, WS, {
        title: 'Sin estado',
        columns: [{ name: 'Notas', type: 'rich-text' }],
        view: 'kanban',
      }),
    { instanceOf: DatabaseEditError, message: /select column/ }
  );
});

test('a wrong value fails with a clear message', t => {
  const { doc, rowIds } = tasksDoc();
  const failures: Array<[() => unknown, RegExp]> = [
    [
      () => addDatabaseRows(doc, WS, undefined, [cells({ Horas: 'muchas' })]),
      /"muchas" is not a number/,
    ],
    [
      () => addDatabaseRows(doc, WS, undefined, [cells({ Vence: 'mañana' })]),
      /is not a date/,
    ],
    [
      () => addDatabaseRows(doc, WS, undefined, [cells({ Color: 'rojo' })]),
      /Column "Color" not found. Columns: Tarea \(title\), Estado/,
    ],
    [
      () =>
        updateDatabaseRows(doc, WS, undefined, [
          { rowId: 'nope', cells: cells({ Estado: 'Hecho' }) },
        ]),
      /Row nope is not in database/,
    ],
    [
      () => deleteDatabaseRows(doc, WS, undefined, [rowIds[0], 'nope']),
      /Row nope/,
    ],
    [
      () => addDatabaseRows(doc, WS, 'other-db', [cells({ Tarea: 'x' })]),
      /Database other-db is not in this document/,
    ],
  ];
  for (const [run, message] of failures) {
    t.throws(run, { instanceOf: DatabaseEditError, message });
  }
});

test('the writer saves nothing when a row fails', async t => {
  const stored = docFrom();
  createDatabase(stored, WS, {
    title: 'Tareas',
    columns: [{ name: 'Horas', type: 'number' }],
  });
  const pushed: Uint8Array[] = [];
  const storage = {
    getDoc: async () => ({ bin: Buffer.from(Y.encodeStateAsUpdate(stored)) }),
    pushDocUpdates: async (_ws: string, _id: string, updates: Uint8Array[]) => {
      pushed.push(...updates);
      return Date.now();
    },
  };
  const writer = new DocWriter(storage as any, { emit: () => {} } as any);
  await t.throwsAsync(
    writer.editDatabase(WS, 'doc-1', [], doc =>
      addDatabaseRows(doc, WS, undefined, [
        cells({ Title: 'Bien', Horas: '2' }),
        cells({ Title: 'Mal', Horas: 'muchas' }),
      ])
    ),
    { instanceOf: DatabaseEditError }
  );
  t.is(pushed.length, 0, 'not even the first row was saved');

  await writer.editDatabase(WS, 'doc-1', [], doc =>
    addDatabaseRows(doc, WS, undefined, [cells({ Title: 'Bien', Horas: '2' })])
  );
  t.is(pushed.length, 1);
});

test('with several databases the AI has to say which one', t => {
  const { doc } = tasksDoc();
  const second = createDatabase(doc, WS, {
    title: 'Gastos',
    columns: [{ name: 'Monto', type: 'number' }],
  });
  t.throws(
    () => addDatabaseRows(doc, WS, undefined, [cells({ Title: 'Taxi' })]),
    { message: /has 2 databases; ask the person which one/ }
  );
  addDatabaseRows(doc, WS, second.databaseId, [
    cells({ title: 'Taxi', Monto: '1200' }),
  ]);
  const gastos = readDatabases(doc).find(db => db.title === 'Gastos')!;
  t.like(gastos.rows[0].cells, { Title: 'Taxi', Monto: 1200 });
});

test('columns stored as plain objects by older documents are updated too', t => {
  const doc = docFrom();
  const { databaseId } = createDatabase(doc, WS, {
    title: 'Vieja',
    columns: [{ name: 'Estado', type: 'select', options: ['A'] }],
  });
  const block = doc.getMap('blocks').get(databaseId) as Y.Map<unknown>;
  const columns = block.get('prop:columns') as Y.Array<Y.Map<unknown>>;
  const plain = columns.get(1).toJSON();
  columns.delete(1, 1);
  columns.insert(1, [plain as any]);

  addDatabaseRows(doc, WS, undefined, [cells({ Estado: 'B' })]);
  t.deepEqual(readDatabases(doc)[0].columns[1].options, ['A', 'B']);
});
