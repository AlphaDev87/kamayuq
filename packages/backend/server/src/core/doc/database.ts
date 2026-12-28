/**
 * Kamayuq (#34): bases de datos (tablas y tableros) que lee y escribe la IA.
 *
 * Funciones puras sobre un `Y.Doc`, con el mismo formato que guarda el editor
 * y que escribe `affine-mcp-server` en producción:
 * - el bloque `affine:database` tiene `prop:title`, `prop:columns` (cada una con
 *   `id`, `name`, `type`, `width` y `data`), `prop:views` y `prop:cells`
 *   (fila → columna → `{ columnId, value }`);
 * - cada fila es un párrafo hijo del bloque; su título es el texto del párrafo.
 *
 * Los errores se lanzan antes de publicar: `DocWriter.editYDoc` no publica nada
 * si la edición falla, así cada operación se aplica entera o no se aplica.
 */
import { nanoid } from 'nanoid';
import * as Y from 'yjs';

import { mentionInsert, splitMentions } from './mentions';

export class DatabaseEditError extends Error {}

const fail = (message: string): never => {
  throw new DatabaseEditError(message);
};

export const MAX_COLUMNS = 40;
export const MAX_ROWS_PER_CALL = 200;
export const MAX_OPTIONS = 200;

/** Tipos de columna que la IA puede crear y escribir. */
export const WRITABLE_COLUMN_TYPES = [
  'rich-text',
  'select',
  'multi-select',
  'number',
  'checkbox',
  'date',
  'link',
] as const;
export type WritableColumnType = (typeof WRITABLE_COLUMN_TYPES)[number];

const READ_ONLY_TYPES = new Set(['created-by', 'created-time']);

const TAG_COLORS = [
  'blue',
  'green',
  'red',
  'orange',
  'purple',
  'yellow',
  'teal',
  'pink',
  'gray',
].map(color => `var(--affine-tag-${color})`);

const newId = () => nanoid(10);

type Blocks = Y.Map<Y.Map<unknown>>;
type Run = { insert: unknown; attributes?: Record<string, unknown> };

export type CellInput = { column: string; value: string | null };

type Option = { id: string; value: string; color: string };
type Column = {
  index: number;
  id: string;
  name: string;
  type: string;
  options: Option[];
};

function blocksOf(doc: Y.Doc): Blocks {
  return doc.getMap('blocks') as Blocks;
}

/** Lee un campo de un valor que puede ser `Y.Map` u objeto plano. */
function field(value: unknown, key: string): unknown {
  if (value instanceof Y.Map) return value.get(key);
  if (value && typeof value === 'object') {
    return (value as Record<string, unknown>)[key];
  }
  return undefined;
}

function list(value: unknown): unknown[] {
  if (value instanceof Y.Array) return value.toArray();
  return Array.isArray(value) ? value : [];
}

function textOf(value: unknown): string {
  if (value instanceof Y.Text) return value.toString();
  return typeof value === 'string' ? value : '';
}

const normalize = (name: string) => name.trim().toLowerCase();

// ---------------------------------------------------------------- lectura

function databaseBlocks(doc: Y.Doc): Array<[string, Y.Map<unknown>]> {
  return [...blocksOf(doc).entries()].filter(
    ([, block]) =>
      block instanceof Y.Map && block.get('sys:flavour') === 'affine:database'
  );
}

function readOptions(column: unknown): Option[] {
  return list(field(field(column, 'data'), 'options')).map(option => ({
    id: String(field(option, 'id') ?? ''),
    value: String(field(option, 'value') ?? ''),
    color: String(field(option, 'color') ?? ''),
  }));
}

function readColumns(block: Y.Map<unknown>): Column[] {
  return list(block.get('prop:columns'))
    .map((column, index) => ({
      index,
      id: String(field(column, 'id') ?? ''),
      name: String(field(column, 'name') ?? ''),
      type: String(field(column, 'type') ?? 'rich-text'),
      options: readOptions(column),
    }))
    .filter(column => column.id);
}

function rowIdsOf(block: Y.Map<unknown>): string[] {
  return list(block.get('sys:children')).map(String);
}

export type DatabaseSummary = {
  database_id: string;
  title: string;
  columns: Array<{ name: string; type: string; options?: string[] }>;
  views: Array<{
    view_id: string;
    name: string;
    mode: string;
    group_by?: string;
    hidden_columns?: string[];
  }>;
  row_count: number;
};

export type DatabaseContent = DatabaseSummary & {
  rows: Array<{ row_id: string; cells: Record<string, unknown> }>;
  truncated: boolean;
};

/** Texto con las menciones escritas como enlaces `[Título](doc:<id>)`. */
function textWithMentions(value: unknown, titles: Map<string, string>): string {
  const runs: Run[] =
    value instanceof Y.Text
      ? (value.toDelta() as Run[])
      : Array.isArray(value)
        ? (value as Run[])
        : [{ insert: textOf(value) }];
  return runs
    .map(run => {
      const reference = run.attributes?.reference as
        | { pageId?: unknown }
        | undefined;
      if (typeof reference?.pageId === 'string') {
        const title = titles.get(reference.pageId) || 'Untitled';
        return `[${title}](doc:${reference.pageId})`;
      }
      return typeof run.insert === 'string' ? run.insert : '';
    })
    .join('');
}

const isoDate = (value: number) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
};

/**
 * Un día se guarda como número; una fecha con hora o con fin, como
 * `{ start, end?, time? }` (ver `property-presets/date/value.ts` en el editor).
 * El rango se lee y se escribe como intervalo ISO: `inicio/fin`.
 */
function readDate(value: unknown): string | null {
  if (typeof value === 'number') return isoDate(value);
  const start = field(value, 'start');
  if (typeof start !== 'number') return null;
  const end = field(value, 'end');
  const edge = (at: number) =>
    field(value, 'time') === true && !Number.isNaN(new Date(at).getTime())
      ? new Date(at).toISOString().replace(/:\d\d\.\d{3}Z$/, 'Z')
      : isoDate(at);
  const from = edge(start);
  return from && typeof end === 'number' ? `${from}/${edge(end)}` : from;
}

function readCell(
  column: Column,
  row: Y.Map<unknown> | undefined,
  cell: unknown,
  titles: Map<string, string>
): unknown {
  if (column.type === 'title') {
    return textWithMentions(row?.get('prop:text'), titles);
  }
  if (column.type === 'created-by') {
    return row?.get('prop:meta:createdBy') ?? null;
  }
  if (column.type === 'created-time') {
    const at = row?.get('prop:meta:createdAt');
    return typeof at === 'number' ? new Date(at).toISOString() : null;
  }
  const value = field(cell, 'value');
  if (value === undefined || value === null) return null;
  switch (column.type) {
    case 'rich-text':
      return textWithMentions(value, titles) || null;
    case 'select':
      return column.options.find(option => option.id === value)?.value ?? null;
    case 'multi-select':
      return list(value)
        .map(id => column.options.find(option => option.id === id)?.value)
        .filter((label): label is string => !!label);
    case 'number':
      return typeof value === 'number' ? value : Number(value);
    case 'checkbox':
      return value === true;
    case 'date':
      return readDate(value);
    default:
      if (value instanceof Y.Text) return value.toString();
      return typeof value === 'object' ? null : value;
  }
}

function summaryOf(id: string, block: Y.Map<unknown>): DatabaseSummary {
  const columns = readColumns(block);
  return {
    database_id: id,
    title: textOf(block.get('prop:title')),
    columns: columns.map(column =>
      column.type === 'select' || column.type === 'multi-select'
        ? {
            name: column.name,
            type: column.type,
            options: column.options.map(option => option.value),
          }
        : { name: column.name, type: column.type }
    ),
    views: list(block.get('prop:views')).map(view => {
      const nameOf = (id: unknown) =>
        columns.find(column => column.id === id)?.name ?? String(id);
      const groupBy = field(field(view, 'groupBy'), 'columnId');
      const hidden = list(field(view, 'columns'))
        .filter(entry => field(entry, 'hide') === true)
        .map(entry => nameOf(field(entry, 'id')));
      return {
        view_id: String(field(view, 'id') ?? ''),
        name: String(field(view, 'name') ?? ''),
        mode: String(field(view, 'mode') ?? 'table'),
        ...(groupBy ? { group_by: nameOf(groupBy) } : {}),
        ...(hidden.length ? { hidden_columns: hidden } : {}),
      };
    }),
    row_count: rowIdsOf(block).length,
  };
}

/**
 * Las bases de datos del documento con sus filas (hasta `maxRows` por base).
 * `titles` da el nombre de las páginas mencionadas en las celdas.
 */
export function readDatabases(
  doc: Y.Doc,
  titles: Map<string, string> = new Map(),
  maxRows = 500
): DatabaseContent[] {
  const blocks = blocksOf(doc);
  return databaseBlocks(doc).map(([id, block]) => {
    const columns = readColumns(block);
    const cells = block.get('prop:cells');
    const rowIds = rowIdsOf(block);
    const rows = rowIds.slice(0, maxRows).map(rowId => {
      const row = blocks.get(rowId);
      const rowCells = field(cells, rowId);
      return {
        row_id: rowId,
        cells: Object.fromEntries(
          columns.map(column => [
            column.name,
            readCell(
              column,
              row instanceof Y.Map ? row : undefined,
              field(rowCells, column.id),
              titles
            ),
          ])
        ),
      };
    });
    return {
      ...summaryOf(id, block),
      rows,
      truncated: rowIds.length > rows.length,
    };
  });
}

// ---------------------------------------------------------------- escritura

/** La base de datos indicada o, si el documento tiene una sola, esa. */
function findDatabase(doc: Y.Doc, databaseId?: string) {
  const databases = databaseBlocks(doc);
  if (databaseId) {
    const found = databases.find(([id]) => id === databaseId);
    return found ?? fail(`Database ${databaseId} is not in this document.`);
  }
  if (databases.length === 1) return databases[0];
  if (!databases.length) return fail('This document has no databases.');
  return fail(
    `This document has ${databases.length} databases; ask the person which one and pass its database_id: ${databases
      .map(([id, block]) => `${id} ("${textOf(block.get('prop:title'))}")`)
      .join(', ')}.`
  );
}

class DatabaseEditor {
  columns: Column[];

  constructor(
    private readonly doc: Y.Doc,
    private readonly workspaceId: string,
    readonly id: string,
    readonly block: Y.Map<unknown>
  ) {
    this.columns = readColumns(block);
  }

  private get titleColumn() {
    return this.columns.find(column => column.type === 'title');
  }

  column(name: string): Column {
    const key = normalize(name);
    const byName = this.columns.filter(
      column => normalize(column.name) === key
    );
    if (byName.length > 1) {
      fail(`There are ${byName.length} columns named "${name}".`);
    }
    const found =
      byName[0] ??
      this.columns.find(column => column.id === name) ??
      (key === 'title' ? this.titleColumn : undefined);
    return (
      found ??
      fail(
        `Column "${name}" not found. Columns: ${this.columns
          .map(column => `${column.name} (${column.type})`)
          .join(', ')}.`
      )
    );
  }

  /** El arreglo de columnas del bloque. */
  columnsArray(): Y.Array<unknown> {
    const columns = this.block.get('prop:columns');
    return columns instanceof Y.Array
      ? columns
      : fail('The database has no columns.');
  }

  /** La columna como `Y.Map`, convirtiéndola si estaba guardada como objeto. */
  columnMap(column: Column): Y.Map<unknown> {
    return mapAt(this.columnsArray(), column.index);
  }

  /** Las opciones de la columna como `Y.Map` dentro de un `Y.Array`. */
  optionsArray(column: Column): Y.Array<Y.Map<unknown>> {
    const map = this.columnMap(column);
    let data = map.get('data');
    if (!(data instanceof Y.Map)) {
      data = toYMap((data ?? {}) as Record<string, unknown>);
      map.set('data', data);
    }
    const dataMap = data as Y.Map<unknown>;
    let options = dataMap.get('options');
    if (!(options instanceof Y.Array)) {
      const previous = list(options);
      options = new Y.Array<unknown>();
      (options as Y.Array<unknown>).push(
        previous.map(item =>
          item instanceof Y.Map ? item : toYMap(item as Record<string, unknown>)
        )
      );
      dataMap.set('options', options);
    }
    const array = options as Y.Array<unknown>;
    for (let index = 0; index < array.length; index += 1) mapAt(array, index);
    return array as Y.Array<Y.Map<unknown>>;
  }

  /** Las celdas de todas las filas, fila → celdas. */
  allRowCells(): Array<[string, Y.Map<unknown>]> {
    return rowIdsOf(this.block).map(rowId => [rowId, this.rowCells(rowId)]);
  }

  /** El arreglo de vistas del bloque. */
  viewsArray(): Y.Array<unknown> {
    const views = this.block.get('prop:views');
    if (views instanceof Y.Array) return views;
    const created = new Y.Array<unknown>();
    created.push(list(views));
    this.block.set('prop:views', created);
    return created;
  }

  /** Cada vista como `Y.Map`, con sus columnas como `Y.Array` de `Y.Map`. */
  viewMaps(): Y.Map<unknown>[] {
    const views = this.viewsArray();
    return views.toArray().map((_, index) => {
      const view = mapAt(views, index);
      let entries = view.get('columns');
      if (!(entries instanceof Y.Array)) {
        const previous = list(entries);
        entries = new Y.Array<unknown>();
        (entries as Y.Array<unknown>).push(previous);
        view.set('columns', entries);
      }
      const array = entries as Y.Array<unknown>;
      for (let index = 0; index < array.length; index += 1) mapAt(array, index);
      return view;
    });
  }

  /** El id de la opción con ese texto (sin distinguir mayúsculas), o una nueva. */
  optionId(column: Column, label: string): string {
    const value = label.trim();
    if (!value) fail(`Column "${column.name}": an option cannot be empty.`);
    const existing = column.options.find(
      option => normalize(option.value) === normalize(value)
    );
    if (existing) return existing.id;
    if (column.options.length >= MAX_OPTIONS) {
      fail(`Column "${column.name}" already has ${MAX_OPTIONS} options.`);
    }
    const option: Option = {
      id: newId(),
      value,
      color: TAG_COLORS[column.options.length % TAG_COLORS.length],
    };
    this.optionsArray(column).push([toYMap(option)]);
    column.options.push(option);
    return option.id;
  }

  private cellValue(column: Column, raw: string): unknown {
    const value = raw.trim();
    switch (column.type) {
      case 'rich-text':
        return textFrom(raw, this.workspaceId);
      case 'number': {
        const number = Number(
          value.includes('.') ? value : value.replace(',', '.')
        );
        return Number.isFinite(number)
          ? number
          : fail(`Column "${column.name}": "${raw}" is not a number.`);
      }
      case 'checkbox': {
        const key = normalize(value);
        if (['true', 'yes', 'sí', 'si', '1', 'x', '✓'].includes(key))
          return true;
        if (['false', 'no', '0'].includes(key)) return false;
        return fail(`Column "${column.name}": use true or false.`);
      }
      case 'select':
        return this.optionId(column, value);
      case 'multi-select': {
        const ids = new Y.Array<string>();
        const labels = value
          .split(',')
          .map(label => label.trim())
          .filter(Boolean);
        ids.push([
          ...new Set(labels.map(label => this.optionId(column, label))),
        ]);
        return ids;
      }
      case 'date':
        return (
          parseDate(value) ??
          fail(
            `Column "${column.name}": "${raw}" is not a date (use YYYY-MM-DD, or YYYY-MM-DDTHH:mm with a UTC offset such as -03:00; for a range, start/end).`
          )
        );
      case 'link':
        return value;
      default:
        return fail(
          `Column "${column.name}" (${column.type}) cannot be written.`
        );
    }
  }

  rowCells(rowId: string): Y.Map<unknown> {
    let cells = this.block.get('prop:cells');
    if (!(cells instanceof Y.Map)) {
      cells = toYMap((cells ?? {}) as Record<string, unknown>);
      this.block.set('prop:cells', cells);
    }
    const cellsMap = cells as Y.Map<unknown>;
    const current = cellsMap.get(rowId);
    if (current instanceof Y.Map) return current;
    const map = toYMap((current ?? {}) as Record<string, unknown>);
    cellsMap.set(rowId, map);
    return map;
  }

  /** Escribe las celdas de una fila; un valor vacío o null vacía la celda. */
  writeCells(rowId: string, row: Y.Map<unknown>, cells: CellInput[]) {
    const rowCells = this.rowCells(rowId);
    const seen = new Set<string>();
    for (const input of cells) {
      const column = this.column(input.column);
      if (seen.has(column.id)) {
        fail(`Column "${column.name}" appears twice in the same row.`);
      }
      seen.add(column.id);
      if (READ_ONLY_TYPES.has(column.type)) {
        fail(
          `Column "${column.name}" (${column.type}) is filled in automatically.`
        );
      }
      const raw = input.value ?? '';
      if (column.type === 'title') {
        row.set('prop:text', textFrom(raw, this.workspaceId));
        // Como en producción: el título también queda en las celdas.
        rowCells.set(
          column.id,
          cellMap(column.id, textFrom(raw, this.workspaceId))
        );
        continue;
      }
      if (!raw.trim()) {
        rowCells.delete(column.id);
        continue;
      }
      rowCells.set(column.id, cellMap(column.id, this.cellValue(column, raw)));
    }
  }

  addRow(cells: CellInput[], creatorId?: string): string {
    const blocks = blocksOf(this.doc);
    const rowId = newId();
    const row = new Y.Map<unknown>();
    row.set('sys:id', rowId);
    row.set('sys:flavour', 'affine:paragraph');
    row.set('sys:version', 1);
    row.set('sys:parent', null);
    row.set('sys:children', new Y.Array<string>());
    row.set('prop:type', 'text');
    row.set('prop:text', new Y.Text());
    if (creatorId) row.set('prop:meta:createdBy', creatorId);
    row.set('prop:meta:createdAt', Date.now());
    blocks.set(rowId, row);
    childrenOf(this.block).push([rowId]);
    this.writeCells(rowId, row, cells);
    return rowId;
  }

  row(rowId: string): Y.Map<unknown> {
    const row = blocksOf(this.doc).get(rowId);
    if (!rowIdsOf(this.block).includes(rowId) || !(row instanceof Y.Map)) {
      fail(`Row ${rowId} is not in database ${this.id}.`);
    }
    return row as Y.Map<unknown>;
  }

  deleteRow(rowId: string) {
    this.row(rowId);
    const children = childrenOf(this.block);
    const index = children.toArray().indexOf(rowId);
    children.delete(index, 1);
    const cells = this.block.get('prop:cells');
    if (cells instanceof Y.Map) cells.delete(rowId);
    deleteBlockTree(blocksOf(this.doc), rowId);
  }
}

/** El elemento `index` como `Y.Map`, reemplazándolo si era un objeto. */
function mapAt(array: Y.Array<unknown>, index: number): Y.Map<unknown> {
  const current = array.get(index);
  if (current instanceof Y.Map) return current;
  const map = toYMap((current ?? {}) as Record<string, unknown>);
  array.delete(index, 1);
  array.insert(index, [map]);
  return map;
}

function toYMap(value: Record<string, unknown>): Y.Map<unknown> {
  const map = new Y.Map<unknown>();
  for (const [key, item] of Object.entries(value)) map.set(key, item);
  return map;
}

function cellMap(columnId: string, value: unknown) {
  return toYMap({ columnId, value });
}

function childrenOf(block: Y.Map<unknown>): Y.Array<string> {
  const children = block.get('sys:children');
  if (children instanceof Y.Array) return children as Y.Array<string>;
  const created = new Y.Array<string>();
  created.push(list(children).map(String));
  block.set('sys:children', created);
  return created;
}

function deleteBlockTree(blocks: Blocks, id: string) {
  const block = blocks.get(id);
  if (block instanceof Y.Map) {
    for (const child of list(block.get('sys:children'))) {
      deleteBlockTree(blocks, String(child));
    }
  }
  blocks.delete(id);
}

/** Texto de una celda; los enlaces a páginas (`[Título](doc:<id>)`) son menciones. */
function textFrom(raw: string, workspaceId: string): Y.Text {
  const text = new Y.Text();
  const delta = splitMentions(raw, workspaceId)
    .filter(piece => piece !== '')
    .map(piece =>
      typeof piece === 'string'
        ? { insert: piece }
        : mentionInsert(piece.pageId)
    );
  if (delta.length) text.applyDelta(delta);
  return text;
}

type DateEdge = { at: number; time: boolean };

/**
 * Fecha `YYYY-MM-DD` (al mediodía UTC, así se ve el mismo día en cualquier zona)
 * o fecha y hora ISO. La hora necesita su zona: el servidor no conoce la de la
 * persona.
 */
function parseDateEdge(value: string): DateEdge | undefined {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (day) {
    const at = Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3]), 12);
    return { at, time: false };
  }
  if (!/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:?\d{2})$/.test(value)) return;
  const at = Date.parse(value);
  return Number.isFinite(at) ? { at, time: true } : undefined;
}

function parseDate(value: string): number | Y.Map<unknown> | undefined {
  const edges = value.split('/').map(edge => parseDateEdge(edge.trim()));
  const [start, end] = edges;
  if (!start || edges.length > 2 || (edges.length === 2 && !end)) return;
  if (end && (end.time !== start.time || end.at < start.at)) return;
  if (!end && !start.time) return start.at;
  return toYMap({
    start: start.at,
    ...(end ? { end: end.at } : {}),
    ...(start.time ? { time: true } : {}),
  });
}

export type NewColumn = {
  name: string;
  type: WritableColumnType;
  options?: string[];
};

export type NewDatabase = {
  title: string;
  titleColumn?: string;
  columns: NewColumn[];
  view?: 'table' | 'kanban';
  groupBy?: string;
  rows?: CellInput[][];
};

function newColumn(
  id: string,
  name: string,
  type: string,
  options: string[] = []
) {
  const data = new Y.Map<unknown>();
  if (type === 'number') {
    data.set('decimal', 0);
    data.set('format', 'number');
  } else if (type === 'select' || type === 'multi-select') {
    const unique = [
      ...new Map(options.map(o => [normalize(o), o.trim()])).values(),
    ].filter(Boolean);
    if (unique.length > MAX_OPTIONS) {
      fail(`Column "${name}" can have up to ${MAX_OPTIONS} options.`);
    }
    const list = new Y.Array<unknown>();
    list.push(
      unique.map((value, index) =>
        toYMap({
          id: newId(),
          value,
          color: TAG_COLORS[index % TAG_COLORS.length],
        })
      )
    );
    data.set('options', list);
  }
  return toYMap({
    id,
    name,
    type,
    width: type === 'title' ? 320 : 200,
    data,
  });
}

function viewColumn(id: string, width: number) {
  return toYMap({ id, width, hide: false });
}

/**
 * Crea una base de datos al final del documento, con sus filas. Devuelve su id
 * y los de las filas.
 */
export function createDatabase(
  doc: Y.Doc,
  workspaceId: string,
  spec: NewDatabase,
  creatorId?: string
): { databaseId: string; rowIds: string[] } {
  const title = spec.title.trim();
  const titleColumn = spec.titleColumn?.trim() || 'Title';
  const names = [
    titleColumn,
    ...spec.columns.map(column => column.name.trim()),
  ];
  if (names.some(name => !name)) fail('Column names cannot be empty.');
  const repeated = names.find(
    (name, index) =>
      names.findIndex(n => normalize(n) === normalize(name)) !== index
  );
  if (repeated) fail(`Column "${repeated}" appears twice.`);
  if (names.length > MAX_COLUMNS) {
    fail(`A database can have up to ${MAX_COLUMNS} columns.`);
  }
  for (const column of spec.columns) {
    if (!WRITABLE_COLUMN_TYPES.includes(column.type)) {
      fail(`Column "${column.name}": type ${column.type} is not supported.`);
    }
  }
  const mode = spec.view ?? 'table';
  let groupColumn: NewColumn | undefined;
  if (mode === 'kanban') {
    const groupBy = spec.groupBy;
    groupColumn = groupBy
      ? spec.columns.find(
          column => normalize(column.name) === normalize(groupBy)
        )
      : spec.columns.find(column => column.type === 'select');
    if (!groupColumn || groupColumn.type !== 'select') {
      fail(
        'A board (kanban) groups its cards by a select column: add one and pass it as group_by.'
      );
    }
  }
  if ((spec.rows?.length ?? 0) > MAX_ROWS_PER_CALL) {
    fail(`Up to ${MAX_ROWS_PER_CALL} rows per call.`);
  }

  const blocks = blocksOf(doc);
  // La última nota, como `append`: ahí termina el contenido de la página.
  const note =
    [...blocks.values()].findLast(
      block =>
        block instanceof Y.Map && block.get('sys:flavour') === 'affine:note'
    ) ?? fail('The document has no content area.');

  const databaseId = newId();
  const titleId = newId();
  const others = spec.columns.map(column => ({ ...column, id: newId() }));
  const groupId = groupColumn
    ? others[spec.columns.indexOf(groupColumn)].id
    : undefined;
  const block = new Y.Map<unknown>();
  const columns = new Y.Array<unknown>();
  columns.push([
    newColumn(titleId, titleColumn, 'title'),
    ...others.map(column =>
      newColumn(column.id, column.name.trim(), column.type, column.options)
    ),
  ]);
  const viewColumns = new Y.Array<unknown>();
  viewColumns.push([
    viewColumn(titleId, 320),
    ...others.map(column => viewColumn(column.id, 200)),
  ]);
  const view = toYMap({
    id: newId(),
    name: mode === 'kanban' ? 'Kanban View' : 'Table View',
    mode,
    columns: viewColumns,
    filter: { type: 'group', op: 'and', conditions: [] },
    groupBy: groupId
      ? { columnId: groupId, name: 'select', type: 'groupBy' }
      : null,
    ...(mode === 'kanban' ? { groupProperties: [] } : {}),
    sort: null,
    header: { titleColumn: titleId, iconColumn: 'type' },
  });
  const views = new Y.Array<unknown>();
  views.push([view]);

  const titleText = new Y.Text();
  if (title) titleText.insert(0, title);
  let rowIds: string[] = [];
  doc.transact(() => {
    block.set('sys:id', databaseId);
    block.set('sys:flavour', 'affine:database');
    block.set('sys:version', 1);
    block.set('sys:parent', null);
    block.set('sys:children', new Y.Array<string>());
    block.set('prop:title', titleText);
    block.set('prop:cells', new Y.Map<unknown>());
    block.set('prop:columns', columns);
    block.set('prop:views', views);
    blocks.set(databaseId, block);
    childrenOf(note).push([databaseId]);
    const editor = new DatabaseEditor(doc, workspaceId, databaseId, block);
    rowIds = (spec.rows ?? []).map(cells => editor.addRow(cells, creatorId));
  });
  return { databaseId, rowIds };
}

/** Agrega filas; devuelve sus ids en el mismo orden. */
export function addDatabaseRows(
  doc: Y.Doc,
  workspaceId: string,
  databaseId: string | undefined,
  rows: CellInput[][],
  creatorId?: string
): { databaseId: string; rowIds: string[] } {
  if (!rows.length) fail('No rows to add.');
  if (rows.length > MAX_ROWS_PER_CALL)
    fail(`Up to ${MAX_ROWS_PER_CALL} rows per call.`);
  const [id, block] = findDatabase(doc, databaseId);
  const editor = new DatabaseEditor(doc, workspaceId, id, block);
  let rowIds: string[] = [];
  doc.transact(() => {
    rowIds = rows.map(cells => editor.addRow(cells, creatorId));
  });
  return { databaseId: id, rowIds };
}

/** Cambia celdas de filas existentes. */
export function updateDatabaseRows(
  doc: Y.Doc,
  workspaceId: string,
  databaseId: string | undefined,
  rows: Array<{ rowId: string; cells: CellInput[] }>
): { databaseId: string; updated: number } {
  if (!rows.length) fail('No rows to update.');
  if (rows.length > MAX_ROWS_PER_CALL)
    fail(`Up to ${MAX_ROWS_PER_CALL} rows per call.`);
  const [id, block] = findDatabase(doc, databaseId);
  const editor = new DatabaseEditor(doc, workspaceId, id, block);
  doc.transact(() => {
    for (const { rowId, cells } of rows) {
      editor.writeCells(rowId, editor.row(rowId), cells);
    }
  });
  return { databaseId: id, updated: rows.length };
}

/** Borra filas (y lo que tengan adentro). */
export function deleteDatabaseRows(
  doc: Y.Doc,
  workspaceId: string,
  databaseId: string | undefined,
  rowIds: string[]
): { databaseId: string; deleted: number } {
  const unique = [...new Set(rowIds)];
  if (!unique.length) fail('No rows to delete.');
  const [id, block] = findDatabase(doc, databaseId);
  const editor = new DatabaseEditor(doc, workspaceId, id, block);
  for (const rowId of unique) editor.row(rowId);
  doc.transact(() => {
    for (const rowId of unique) editor.deleteRow(rowId);
  });
  return { databaseId: id, deleted: unique.length };
}

/** Las páginas mencionadas en los valores (`[Título](doc:<id>)`), sin repetir. */
export function mentionedPagesIn(
  values: Array<string | null>,
  workspaceId: string
) {
  const ids = new Set<string>();
  for (const value of values) {
    for (const piece of splitMentions(value ?? '', workspaceId)) {
      if (typeof piece !== 'string') ids.add(piece.pageId);
    }
  }
  return [...ids];
}

// ------------------------------------------------- columnas, opciones y vistas

export const TAG_COLOR_NAMES = [
  'blue',
  'green',
  'red',
  'orange',
  'purple',
  'yellow',
  'teal',
  'pink',
  'gray',
] as const;
export type TagColor = (typeof TAG_COLOR_NAMES)[number];

const isOptionColumn = (column: Column) =>
  column.type === 'select' || column.type === 'multi-select';

function editorFor(doc: Y.Doc, workspaceId: string, databaseId?: string) {
  const [id, block] = findDatabase(doc, databaseId);
  return new DatabaseEditor(doc, workspaceId, id, block);
}

function assertNewColumnName(editor: DatabaseEditor, name: string) {
  if (!name) fail('Column names cannot be empty.');
  if (
    editor.columns.some(column => normalize(column.name) === normalize(name))
  ) {
    fail(`There is already a column named "${name}".`);
  }
}

/** Agrega una columna al final, visible en todas las vistas. */
export function addDatabaseColumn(
  doc: Y.Doc,
  workspaceId: string,
  databaseId: string | undefined,
  spec: NewColumn
): { databaseId: string; column: string } {
  const editor = editorFor(doc, workspaceId, databaseId);
  const name = spec.name.trim();
  assertNewColumnName(editor, name);
  if (!WRITABLE_COLUMN_TYPES.includes(spec.type)) {
    fail(`Column "${name}": type ${spec.type} is not supported.`);
  }
  if (editor.columns.length >= MAX_COLUMNS) {
    fail(`A database can have up to ${MAX_COLUMNS} columns.`);
  }
  const id = newId();
  doc.transact(() => {
    editor.columnsArray().push([newColumn(id, name, spec.type, spec.options)]);
    for (const view of editor.viewMaps()) {
      (view.get('columns') as Y.Array<unknown>).push([viewColumn(id, 200)]);
    }
  });
  return { databaseId: editor.id, column: name };
}

export type ColumnChanges = {
  renameTo?: string;
  addOptions?: string[];
  renameOptions?: Array<{ from: string; to: string }>;
  removeOptions?: string[];
  optionColors?: Array<{ option: string; color: TagColor }>;
  optionOrder?: string[];
};

/**
 * Cambia el nombre de una columna y sus opciones. Al quitar opciones también
 * se quitan de las filas que las tenían; devuelve cuántas filas cambiaron.
 */
export function updateDatabaseColumn(
  doc: Y.Doc,
  workspaceId: string,
  databaseId: string | undefined,
  columnName: string,
  changes: ColumnChanges
): { databaseId: string; column: string; rowsChanged: number } {
  const editor = editorFor(doc, workspaceId, databaseId);
  const column = editor.column(columnName);
  const touchesOptions =
    !!changes.addOptions?.length ||
    !!changes.renameOptions?.length ||
    !!changes.removeOptions?.length ||
    !!changes.optionColors?.length ||
    !!changes.optionOrder?.length;
  if (touchesOptions && !isOptionColumn(column)) {
    fail(`Column "${column.name}" (${column.type}) has no options.`);
  }
  const option = (label: string) =>
    column.options.find(o => normalize(o.value) === normalize(label)) ??
    fail(
      `Column "${column.name}" has no option "${label}". Options: ${column.options
        .map(o => o.value)
        .join(', ')}.`
    );

  let rowsChanged = 0;
  doc.transact(() => {
    if (changes.renameTo !== undefined) {
      const name = changes.renameTo.trim();
      if (normalize(name) !== normalize(column.name)) {
        assertNewColumnName(editor, name);
      } else if (!name) {
        fail('Column names cannot be empty.');
      }
      editor.columnMap(column).set('name', name);
      column.name = name;
    }

    for (const label of changes.addOptions ?? [])
      editor.optionId(column, label);

    for (const { from, to } of changes.renameOptions ?? []) {
      const target = option(from);
      const value = to.trim();
      if (!value) fail(`Column "${column.name}": an option cannot be empty.`);
      const clash = column.options.find(
        o => o !== target && normalize(o.value) === normalize(value)
      );
      if (clash) {
        fail(`Column "${column.name}" already has an option "${clash.value}".`);
      }
      optionMap(editor, column, target.id).set('value', value);
      target.value = value;
    }

    for (const { option: label, color } of changes.optionColors ?? []) {
      if (!TAG_COLOR_NAMES.includes(color)) {
        fail(`Unknown color ${color}. Colors: ${TAG_COLOR_NAMES.join(', ')}.`);
      }
      const target = option(label);
      const value = `var(--affine-tag-${color})`;
      optionMap(editor, column, target.id).set('color', value);
      target.color = value;
    }

    const removed = new Set(
      (changes.removeOptions ?? []).map(l => option(l).id)
    );
    if (removed.size) {
      const options = editor.optionsArray(column);
      for (let index = options.length - 1; index >= 0; index -= 1) {
        if (removed.has(String(options.get(index).get('id')))) {
          options.delete(index, 1);
        }
      }
      column.options = column.options.filter(o => !removed.has(o.id));
      rowsChanged = removeOptionsFromRows(editor, column, removed);
    }

    if (changes.optionOrder?.length) {
      const first = changes.optionOrder.map(label => option(label).id);
      const order = [...new Set([...first, ...column.options.map(o => o.id)])];
      const options = editor.optionsArray(column);
      const byId = new Map(
        options.toArray().map(map => [String(map.get('id')), map.toJSON()])
      );
      // Un Y.Map no se puede mover: se vuelven a crear en el orden pedido.
      options.delete(0, options.length);
      options.push(order.map(id => toYMap(byId.get(id) ?? {})));
      column.options = order.map(
        id => column.options.find(o => o.id === id) as Option
      );
    }
  });
  return { databaseId: editor.id, column: column.name, rowsChanged };
}

function optionMap(editor: DatabaseEditor, column: Column, id: string) {
  return (
    editor
      .optionsArray(column)
      .toArray()
      .find(map => map.get('id') === id) ?? fail('Option not found.')
  );
}

function removeOptionsFromRows(
  editor: DatabaseEditor,
  column: Column,
  removed: Set<string>
): number {
  let changed = 0;
  for (const [, cells] of editor.allRowCells()) {
    const cell = cells.get(column.id);
    const value = field(cell, 'value');
    if (column.type === 'select') {
      if (typeof value === 'string' && removed.has(value)) {
        cells.delete(column.id);
        changed += 1;
      }
      continue;
    }
    const ids = list(value).map(String);
    const kept = ids.filter(id => !removed.has(id));
    if (kept.length === ids.length) continue;
    changed += 1;
    if (!kept.length) {
      cells.delete(column.id);
      continue;
    }
    const array = new Y.Array<string>();
    array.push(kept);
    cells.set(column.id, cellMap(column.id, array));
  }
  return changed;
}

/**
 * Borra una columna con sus valores. No borra la de títulos ni la que agrupa
 * un tablero. Las vistas que filtraban u ordenaban por ella quedan sin filtro
 * ni orden; devuelve sus nombres.
 */
export function deleteDatabaseColumn(
  doc: Y.Doc,
  workspaceId: string,
  databaseId: string | undefined,
  columnName: string
): { databaseId: string; column: string; viewsReset: string[] } {
  const editor = editorFor(doc, workspaceId, databaseId);
  const column = editor.column(columnName);
  if (column.type === 'title') fail('The title column cannot be deleted.');
  const views = editor.viewMaps();
  const grouping = views.find(
    view => field(view.get('groupBy'), 'columnId') === column.id
  );
  if (grouping) {
    fail(
      `The view "${String(grouping.get('name'))}" groups by "${column.name}": change its group_by or delete the view first.`
    );
  }
  const viewsReset: string[] = [];
  doc.transact(() => {
    editor.columnsArray().delete(column.index, 1);
    for (const view of views) {
      const entries = view.get('columns') as Y.Array<Y.Map<unknown>>;
      for (let index = entries.length - 1; index >= 0; index -= 1) {
        if (entries.get(index).get('id') === column.id)
          entries.delete(index, 1);
      }
      const uses = (key: string) =>
        JSON.stringify(view.get(key) ?? null).includes(`"${column.id}"`);
      if (uses('filter') || uses('sort')) {
        view.set('filter', { type: 'group', op: 'and', conditions: [] });
        view.set('sort', null);
        viewsReset.push(String(view.get('name')));
      }
    }
    for (const [, cells] of editor.allRowCells()) cells.delete(column.id);
  });
  return { databaseId: editor.id, column: column.name, viewsReset };
}

function findView(editor: DatabaseEditor, name: string) {
  const views = editor.viewMaps();
  const key = normalize(name);
  const matches = views.filter(
    view => normalize(String(view.get('name'))) === key
  );
  if (matches.length > 1) {
    fail(`There are ${matches.length} views named "${name}"; use its view_id.`);
  }
  return (
    matches[0] ??
    views.find(view => view.get('id') === name) ??
    fail(
      `View "${name}" not found. Views: ${views
        .map(view => String(view.get('name')))
        .join(', ')}.`
    )
  );
}

function groupByColumn(editor: DatabaseEditor, name?: string) {
  const column = name
    ? editor.column(name)
    : editor.columns.find(c => c.type === 'select');
  if (!column || column.type !== 'select') {
    fail(
      'A board (kanban) groups its cards by a select column: pass one as group_by.'
    );
  }
  return column as Column;
}

const groupBySpec = (column: Column) => ({
  columnId: column.id,
  name: 'select',
  type: 'groupBy',
});

/** Agrega una vista (tabla o tablero) con todas las columnas. */
export function addDatabaseView(
  doc: Y.Doc,
  workspaceId: string,
  databaseId: string | undefined,
  spec: { name: string; mode: 'table' | 'kanban'; groupBy?: string }
): { databaseId: string; viewId: string } {
  const editor = editorFor(doc, workspaceId, databaseId);
  const name = spec.name.trim();
  if (!name) fail('The view needs a name.');
  if (
    editor
      .viewMaps()
      .some(view => normalize(String(view.get('name'))) === normalize(name))
  ) {
    fail(`There is already a view named "${name}".`);
  }
  const group =
    spec.mode === 'kanban' ? groupByColumn(editor, spec.groupBy) : undefined;
  const title = editor.columns.find(column => column.type === 'title');
  const entries = new Y.Array<unknown>();
  entries.push(
    editor.columns.map(column =>
      viewColumn(column.id, column.type === 'title' ? 320 : 200)
    )
  );
  const viewId = newId();
  doc.transact(() => {
    editor.viewsArray().push([
      toYMap({
        id: viewId,
        name,
        mode: spec.mode,
        columns: entries,
        filter: { type: 'group', op: 'and', conditions: [] },
        groupBy: group ? groupBySpec(group) : null,
        ...(spec.mode === 'kanban' ? { groupProperties: [] } : {}),
        sort: null,
        header: { titleColumn: title?.id, iconColumn: 'type' },
      }),
    ]);
  });
  return { databaseId: editor.id, viewId };
}

/** Cambia nombre, agrupación o columnas visibles de una vista. */
export function updateDatabaseView(
  doc: Y.Doc,
  workspaceId: string,
  databaseId: string | undefined,
  viewName: string,
  changes: {
    renameTo?: string;
    groupBy?: string;
    hideColumns?: string[];
    showColumns?: string[];
  }
): { databaseId: string; view: string } {
  const editor = editorFor(doc, workspaceId, databaseId);
  const view = findView(editor, viewName);
  doc.transact(() => {
    if (changes.renameTo !== undefined) {
      const name = changes.renameTo.trim();
      if (!name) fail('The view needs a name.');
      const clash = editor
        .viewMaps()
        .find(
          other =>
            other !== view &&
            normalize(String(other.get('name'))) === normalize(name)
        );
      if (clash) fail(`There is already a view named "${name}".`);
      view.set('name', name);
    }
    if (changes.groupBy !== undefined) {
      if (view.get('mode') !== 'kanban') {
        fail('Only a board (kanban) view groups its cards.');
      }
      view.set('groupBy', groupBySpec(groupByColumn(editor, changes.groupBy)));
    }
    const entries = view.get('columns') as Y.Array<Y.Map<unknown>>;
    const setHidden = (names: string[], hide: boolean) => {
      for (const name of names) {
        const column = editor.column(name);
        if (hide && column.type === 'title') {
          fail('The title column cannot be hidden.');
        }
        const entry = entries.toArray().find(e => e.get('id') === column.id);
        if (entry) entry.set('hide', hide);
        else entries.push([toYMap({ id: column.id, width: 200, hide })]);
      }
    };
    setHidden(changes.hideColumns ?? [], true);
    setHidden(changes.showColumns ?? [], false);
  });
  return { databaseId: editor.id, view: String(view.get('name')) };
}

/** Borra una vista; la última no se puede borrar. */
export function deleteDatabaseView(
  doc: Y.Doc,
  workspaceId: string,
  databaseId: string | undefined,
  viewName: string
): { databaseId: string; view: string } {
  const editor = editorFor(doc, workspaceId, databaseId);
  const view = findView(editor, viewName);
  const views = editor.viewsArray();
  if (views.length <= 1) fail('A database needs at least one view.');
  const index = views.toArray().indexOf(view);
  const name = String(view.get('name'));
  doc.transact(() => views.delete(index, 1));
  return { databaseId: editor.id, view: name };
}
