import { Logger } from '@nestjs/common';
import type * as Y from 'yjs';
import { z } from 'zod';

import { DocWriter } from '../../../core/doc';
import {
  addDatabaseColumn,
  addDatabaseRows,
  addDatabaseView,
  type CellInput,
  type ColumnChanges,
  createDatabase,
  DatabaseEditError,
  deleteDatabaseColumn,
  deleteDatabaseRows,
  deleteDatabaseView,
  MAX_ROWS_PER_CALL,
  type NewColumn,
  TAG_COLOR_NAMES,
  updateDatabaseColumn,
  updateDatabaseRows,
  updateDatabaseView,
  WRITABLE_COLUMN_TYPES,
} from '../../../core/doc/database';
import { PermissionAccess } from '../../../core/permission';
import {
  canMentionFor,
  canOnDoc,
  contextOf,
  notFound,
  type WriteContext,
} from './doc-write';
import { toolError } from './error';
import { defineTool } from './tool';
import type { CopilotChatOptions } from './types';

// Kamayuq (#34): la IA lee y escribe bases de datos (tablas y tableros) con los
// permisos de quien le pide el cambio. Cada llamada se aplica entera o no se
// aplica: si una fila tiene un error, no se guarda ninguna.

const logger = new Logger('DatabaseTool');

type Edit = {
  title: string;
  docId: string;
  values: Array<string | null>;
  run: (context: WriteContext) => (doc: Y.Doc) => object;
};

const cellValues = (rows: CellInput[][]) =>
  rows.flatMap(cells => cells.map(cell => cell.value));

async function edit(
  ac: PermissionAccess,
  writer: DocWriter,
  options: CopilotChatOptions,
  { title, docId, values, run }: Edit
) {
  const context = contextOf(options);
  if (!context || !(await canOnDoc(ac, context, docId, 'Doc.Update'))) {
    return notFound(title, docId);
  }
  try {
    const result = await writer.editDatabase(
      context.workspace,
      docId,
      values,
      run(context),
      context.user,
      canMentionFor(ac, context)
    );
    return { success: true, docId, ...result };
  } catch (err) {
    if (err instanceof DatabaseEditError) {
      return toolError(title, `${err.message} Nothing was changed.`);
    }
    throw err;
  }
}

export const buildDatabaseHandlers = (
  ac: PermissionAccess,
  writer: DocWriter
) => ({
  read: async (options: CopilotChatOptions, docId: string, maxRows = 500) => {
    const context = contextOf(options);
    if (!context || !(await canOnDoc(ac, context, docId, 'Doc.Read'))) {
      return notFound('Database Read Failed', docId);
    }
    const databases = await writer.readDatabases(
      context.workspace,
      docId,
      maxRows
    );
    return databases.length
      ? { doc_id: docId, databases }
      : toolError('Database Read Failed', 'This document has no databases.');
  },

  create: (
    options: CopilotChatOptions,
    docId: string,
    spec: Parameters<typeof createDatabase>[2]
  ) =>
    edit(ac, writer, options, {
      title: 'Database Create Failed',
      docId,
      values: [spec.title, ...cellValues(spec.rows ?? [])],
      run: context => doc =>
        createDatabase(doc, context.workspace, spec, context.user),
    }),

  addRows: (
    options: CopilotChatOptions,
    docId: string,
    databaseId: string | undefined,
    rows: CellInput[][]
  ) =>
    edit(ac, writer, options, {
      title: 'Database Rows Add Failed',
      docId,
      values: cellValues(rows),
      run: context => doc =>
        addDatabaseRows(doc, context.workspace, databaseId, rows, context.user),
    }),

  updateRows: (
    options: CopilotChatOptions,
    docId: string,
    databaseId: string | undefined,
    rows: Array<{ rowId: string; cells: CellInput[] }>
  ) =>
    edit(ac, writer, options, {
      title: 'Database Rows Update Failed',
      docId,
      values: cellValues(rows.map(row => row.cells)),
      run: context => doc =>
        updateDatabaseRows(doc, context.workspace, databaseId, rows),
    }),

  deleteRows: (
    options: CopilotChatOptions,
    docId: string,
    databaseId: string | undefined,
    rowIds: string[]
  ) =>
    edit(ac, writer, options, {
      title: 'Database Rows Delete Failed',
      docId,
      values: [],
      run: context => doc =>
        deleteDatabaseRows(doc, context.workspace, databaseId, rowIds),
    }),

  addColumn: (
    options: CopilotChatOptions,
    docId: string,
    databaseId: string | undefined,
    spec: NewColumn
  ) =>
    edit(ac, writer, options, {
      title: 'Database Column Add Failed',
      docId,
      values: [],
      run: context => doc =>
        addDatabaseColumn(doc, context.workspace, databaseId, spec),
    }),

  updateColumn: (
    options: CopilotChatOptions,
    docId: string,
    databaseId: string | undefined,
    column: string,
    changes: ColumnChanges
  ) =>
    edit(ac, writer, options, {
      title: 'Database Column Update Failed',
      docId,
      values: [],
      run: context => doc =>
        updateDatabaseColumn(
          doc,
          context.workspace,
          databaseId,
          column,
          changes
        ),
    }),

  deleteColumn: (
    options: CopilotChatOptions,
    docId: string,
    databaseId: string | undefined,
    column: string
  ) =>
    edit(ac, writer, options, {
      title: 'Database Column Delete Failed',
      docId,
      values: [],
      run: context => doc =>
        deleteDatabaseColumn(doc, context.workspace, databaseId, column),
    }),

  addView: (
    options: CopilotChatOptions,
    docId: string,
    databaseId: string | undefined,
    spec: Parameters<typeof addDatabaseView>[3]
  ) =>
    edit(ac, writer, options, {
      title: 'Database View Add Failed',
      docId,
      values: [],
      run: context => doc =>
        addDatabaseView(doc, context.workspace, databaseId, spec),
    }),

  updateView: (
    options: CopilotChatOptions,
    docId: string,
    databaseId: string | undefined,
    view: string,
    changes: Parameters<typeof updateDatabaseView>[4]
  ) =>
    edit(ac, writer, options, {
      title: 'Database View Update Failed',
      docId,
      values: [],
      run: context => doc =>
        updateDatabaseView(doc, context.workspace, databaseId, view, changes),
    }),

  deleteView: (
    options: CopilotChatOptions,
    docId: string,
    databaseId: string | undefined,
    view: string
  ) =>
    edit(ac, writer, options, {
      title: 'Database View Delete Failed',
      docId,
      values: [],
      run: context => doc =>
        deleteDatabaseView(doc, context.workspace, databaseId, view),
    }),
});

type Handlers = ReturnType<typeof buildDatabaseHandlers>;
type Bound<F> = F extends (options: any, ...args: infer A) => infer R
  ? (...args: A) => R
  : never;

const docId = z
  .string()
  .describe('The ID of the document that has (or will have) the database');
const databaseId = z
  .string()
  .optional()
  .describe(
    'The database_id from db_read. Omit it when the document has only one database.'
  );
const cells = z
  .array(
    z.object({
      column: z.string().describe('The column name'),
      value: z
        .string()
        .describe(
          'The value as text. select: the option; multi-select: options separated by commas; checkbox: true or false; date: YYYY-MM-DD, or YYYY-MM-DDTHH:mm with a UTC offset (-03:00) to include the time, and start/end for a range; text and title cells can mention pages with [Page title](doc:<doc_id>). An empty value clears the cell.'
        ),
    })
  )
  .describe('The cells to write; columns not listed are left as they are');

const COLUMN_HELP = `Column types: ${WRITABLE_COLUMN_TYPES.join(', ')}. New select options are created when a value does not match an existing one (case is ignored).`;

/** Corre una herramienta y convierte los errores inesperados en un error. */
const guard =
  <A extends unknown[]>(title: string, run: (...args: A) => Promise<object>) =>
  async (...args: A) => {
    try {
      return await run(...args);
    } catch (err: any) {
      logger.error(`${title}: ${err?.message}`, err);
      return toolError(title, err?.message ?? 'Unexpected error');
    }
  };

export const createDatabaseReadTool = (read: Bound<Handlers['read']>) =>
  defineTool({
    description:
      'Read the databases (tables and boards) of a document: their database_id, columns (with select options), views and rows (row_id and the value of each column). Read before changing a database.',
    inputSchema: z.object({
      doc_id: docId,
      max_rows: z
        .number()
        .int()
        .min(1)
        .max(2000)
        .optional()
        .describe('Rows to return per database (default 500)'),
    }),
    execute: guard('Database Read Failed', ({ doc_id, max_rows }) =>
      read(doc_id, max_rows)
    ),
  });

export const createDatabaseCreateTool = (create: Bound<Handlers['create']>) =>
  defineTool({
    description: `Add a new database (a table, or a board grouped by a select column) at the end of a document, optionally with its first rows. Every database has a title column, the name of each row. ${COLUMN_HELP}`,
    inputSchema: z.object({
      doc_id: docId,
      title: z.string().describe('The database name'),
      title_column: z
        .string()
        .optional()
        .describe(
          'Name of the title column, in the language of the person (default "Title")'
        ),
      columns: z
        .array(
          z.object({
            name: z.string(),
            type: z.enum(WRITABLE_COLUMN_TYPES),
            options: z
              .array(z.string())
              .optional()
              .describe('Options of a select or multi-select column'),
          })
        )
        .describe('The other columns, in order'),
      view: z
        .enum(['table', 'kanban'])
        .optional()
        .describe('"table" (default) or "kanban" (a board)'),
      group_by: z
        .string()
        .optional()
        .describe('For a board: the select column that groups the cards'),
      rows: z
        .array(z.object({ cells }))
        .max(MAX_ROWS_PER_CALL)
        .optional()
        .describe('Rows to add right away'),
    }),
    execute: guard('Database Create Failed', input =>
      create(input.doc_id, {
        title: input.title,
        titleColumn: input.title_column,
        columns: input.columns,
        view: input.view,
        groupBy: input.group_by,
        rows: input.rows?.map(row => row.cells),
      })
    ),
  });

export const createDatabaseRowsAddTool = (
  addRows: Bound<Handlers['addRows']>
) =>
  defineTool({
    description: `Add rows to a database. All rows are added together: if one has an error, none is. Up to ${MAX_ROWS_PER_CALL} rows per call. ${COLUMN_HELP}`,
    inputSchema: z.object({
      doc_id: docId,
      database_id: databaseId,
      rows: z.array(z.object({ cells })).min(1).max(MAX_ROWS_PER_CALL),
    }),
    execute: guard('Database Rows Add Failed', input =>
      addRows(
        input.doc_id,
        input.database_id,
        input.rows.map(row => row.cells)
      )
    ),
  });

export const createDatabaseRowsUpdateTool = (
  updateRows: Bound<Handlers['updateRows']>
) =>
  defineTool({
    description: `Change cells of existing rows (row_id from db_read). Only the listed cells change. All rows are changed together: if one has an error, none is. ${COLUMN_HELP}`,
    inputSchema: z.object({
      doc_id: docId,
      database_id: databaseId,
      rows: z
        .array(z.object({ row_id: z.string(), cells }))
        .min(1)
        .max(MAX_ROWS_PER_CALL),
    }),
    execute: guard('Database Rows Update Failed', input =>
      updateRows(
        input.doc_id,
        input.database_id,
        input.rows.map(row => ({ rowId: row.row_id, cells: row.cells }))
      )
    ),
  });

export const createDatabaseRowsDeleteTool = (
  deleteRows: Bound<Handlers['deleteRows']>
) =>
  defineTool({
    description:
      'Delete rows of a database (row_id from db_read). All of them are deleted together, or none if an id is wrong.',
    inputSchema: z.object({
      doc_id: docId,
      database_id: databaseId,
      row_ids: z.array(z.string()).min(1).max(MAX_ROWS_PER_CALL),
    }),
    execute: guard('Database Rows Delete Failed', input =>
      deleteRows(input.doc_id, input.database_id, input.row_ids)
    ),
  });

const columnName = z.string().describe('The column name (from db_read)');
const viewName = z.string().describe('The view name or view_id (from db_read)');

export const createDatabaseColumnAddTool = (
  addColumn: Bound<Handlers['addColumn']>
) =>
  defineTool({
    description: `Add a column at the end of a database; it is shown in every view. ${COLUMN_HELP}`,
    inputSchema: z.object({
      doc_id: docId,
      database_id: databaseId,
      name: z.string(),
      type: z.enum(WRITABLE_COLUMN_TYPES),
      options: z
        .array(z.string())
        .optional()
        .describe('Options of a select or multi-select column'),
    }),
    execute: guard('Database Column Add Failed', input =>
      addColumn(input.doc_id, input.database_id, {
        name: input.name,
        type: input.type,
        options: input.options,
      })
    ),
  });

export const createDatabaseColumnUpdateTool = (
  updateColumn: Bound<Handlers['updateColumn']>
) =>
  defineTool({
    description:
      'Rename a column or change the options of a select or multi-select column: add, rename (the rows keep them), remove (they are taken out of the rows that had them; the result says how many rows changed), recolor or reorder. Everything is applied together, or nothing if something is wrong. The column type cannot be changed.',
    inputSchema: z.object({
      doc_id: docId,
      database_id: databaseId,
      column: columnName,
      rename_to: z.string().optional().describe('New column name'),
      add_options: z.array(z.string()).optional(),
      rename_options: z
        .array(z.object({ from: z.string(), to: z.string() }))
        .optional(),
      remove_options: z.array(z.string()).optional(),
      option_colors: z
        .array(z.object({ option: z.string(), color: z.enum(TAG_COLOR_NAMES) }))
        .optional(),
      option_order: z
        .array(z.string())
        .optional()
        .describe(
          'Options in the new order; options not listed keep their order after them'
        ),
    }),
    execute: guard('Database Column Update Failed', input =>
      updateColumn(input.doc_id, input.database_id, input.column, {
        renameTo: input.rename_to,
        addOptions: input.add_options,
        renameOptions: input.rename_options,
        removeOptions: input.remove_options,
        optionColors: input.option_colors,
        optionOrder: input.option_order,
      })
    ),
  });

export const createDatabaseColumnDeleteTool = (
  deleteColumn: Bound<Handlers['deleteColumn']>
) =>
  defineTool({
    description:
      'Delete a column and all its values. The title column cannot be deleted, nor a column a board groups by. Views that filtered or sorted by it lose their filter and sort (the result lists them): tell the person.',
    inputSchema: z.object({
      doc_id: docId,
      database_id: databaseId,
      column: columnName,
    }),
    execute: guard('Database Column Delete Failed', input =>
      deleteColumn(input.doc_id, input.database_id, input.column)
    ),
  });

export const createDatabaseViewAddTool = (
  addView: Bound<Handlers['addView']>
) =>
  defineTool({
    description:
      'Add a view to a database: a table, or a board (kanban) that groups the rows by a select column. The new view shows every column.',
    inputSchema: z.object({
      doc_id: docId,
      database_id: databaseId,
      name: z.string().describe('The view name'),
      mode: z.enum(['table', 'kanban']),
      group_by: z
        .string()
        .optional()
        .describe(
          'For a board: the select column that groups the cards (default: the first select column)'
        ),
    }),
    execute: guard('Database View Add Failed', input =>
      addView(input.doc_id, input.database_id, {
        name: input.name,
        mode: input.mode,
        groupBy: input.group_by,
      })
    ),
  });

export const createDatabaseViewUpdateTool = (
  updateView: Bound<Handlers['updateView']>
) =>
  defineTool({
    description:
      'Change a view of a database: rename it, change the select column a board groups by, or hide and show columns in it.',
    inputSchema: z.object({
      doc_id: docId,
      database_id: databaseId,
      view: viewName,
      rename_to: z.string().optional(),
      group_by: z.string().optional().describe('Boards only'),
      hide_columns: z.array(z.string()).optional(),
      show_columns: z.array(z.string()).optional(),
    }),
    execute: guard('Database View Update Failed', input =>
      updateView(input.doc_id, input.database_id, input.view, {
        renameTo: input.rename_to,
        groupBy: input.group_by,
        hideColumns: input.hide_columns,
        showColumns: input.show_columns,
      })
    ),
  });

export const createDatabaseViewDeleteTool = (
  deleteView: Bound<Handlers['deleteView']>
) =>
  defineTool({
    description:
      'Delete a view of a database (its rows stay). The last view cannot be deleted.',
    inputSchema: z.object({
      doc_id: docId,
      database_id: databaseId,
      view: viewName,
    }),
    execute: guard('Database View Delete Failed', input =>
      deleteView(input.doc_id, input.database_id, input.view)
    ),
  });
