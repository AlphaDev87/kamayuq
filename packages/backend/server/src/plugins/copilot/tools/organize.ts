import { Logger } from '@nestjs/common';
import { z } from 'zod';

import { DocWriter } from '../../../core/doc';
import {
  createFolder,
  deleteFolder,
  FolderEditError,
  updateFolder,
} from '../../../core/doc/folders';
import { PermissionAccess } from '../../../core/permission';
import { Models } from '../../../models';
import { canOnDoc, contextOf, type WriteContext } from './doc-write';
import { toolError } from './error';
import { defineTool } from './tool';
import type { CopilotChatOptions } from './types';

// Kamayuq (#34): carpetas de la barra lateral y páginas editadas hace poco.
// Las carpetas son del espacio de trabajo: verlas pide `Workspace.Organize.Read`
// y cambiarlas, poder escribir en el espacio (`Workspace.Sync`). Solo se
// muestran y se agregan páginas que la persona puede ver.

const logger = new Logger('OrganizeTool');

const workspaceCan = (
  ac: PermissionAccess,
  context: WriteContext,
  action: 'Workspace.Organize.Read' | 'Workspace.Sync'
) => ac.user(context.user).workspace(context.workspace).can(action);

async function readablePages(
  ac: PermissionAccess,
  writer: DocWriter,
  context: WriteContext
) {
  const pages = await writer.listPages(context.workspace);
  const visible = new Map<string, { title: string; trash: boolean }>();
  for (const page of pages) {
    if (await canOnDoc(ac, context, page.id, 'Doc.Read')) {
      visible.set(page.id, page);
    }
  }
  return visible;
}

export const buildOrganizeHandlers = (
  ac: PermissionAccess,
  writer: DocWriter,
  models: Models
) => {
  const denied = (title: string) =>
    toolError(title, 'You cannot organize this workspace.');

  /** Corre una edición de carpetas; los errores esperados vuelven a la IA. */
  const editFolders = async <T extends object>(
    title: string,
    context: WriteContext,
    docIds: string[],
    edit: Parameters<DocWriter['editFolders']>[1]
  ) => {
    if (!(await workspaceCan(ac, context, 'Workspace.Sync'))) {
      return denied(title);
    }
    if (docIds.length) {
      const pages = await readablePages(ac, writer, context);
      const missing = docIds.filter(id => {
        const page = pages.get(id);
        return !page || page.trash;
      });
      if (missing.length) {
        return toolError(
          title,
          `These pages do not exist, are in the trash or cannot be seen: ${missing.join(', ')}. Nothing was changed.`
        );
      }
    }
    try {
      return {
        success: true,
        ...((await writer.editFolders(
          context.workspace,
          edit,
          context.user
        )) as T),
      };
    } catch (err) {
      if (err instanceof FolderEditError) {
        return toolError(title, `${err.message} Nothing was changed.`);
      }
      throw err;
    }
  };

  return {
    list: async (options: CopilotChatOptions) => {
      const context = contextOf(options);
      if (
        !context ||
        !(await workspaceCan(ac, context, 'Workspace.Organize.Read'))
      ) {
        return denied('Folder List Failed');
      }
      const [folders, pages] = await Promise.all([
        writer.readFolders(context.workspace),
        readablePages(ac, writer, context),
      ]);
      return {
        folders: folders.map(({ doc_ids, ...folder }) => ({
          ...folder,
          pages: doc_ids
            .filter(id => pages.get(id) && !pages.get(id)?.trash)
            .map(id => ({ doc_id: id, title: pages.get(id)?.title ?? '' })),
        })),
      };
    },

    create: async (
      options: CopilotChatOptions,
      name: string,
      parentFolderId: string | null,
      docIds: string[]
    ) => {
      const context = contextOf(options);
      if (!context) return denied('Folder Create Failed');
      return await editFolders('Folder Create Failed', context, docIds, doc =>
        createFolder(doc, name, parentFolderId, docIds)
      );
    },

    update: async (
      options: CopilotChatOptions,
      folderId: string,
      changes: Parameters<typeof updateFolder>[2]
    ) => {
      const context = contextOf(options);
      if (!context) return denied('Folder Update Failed');
      return await editFolders(
        'Folder Update Failed',
        context,
        changes.addDocIds ?? [],
        doc => updateFolder(doc, folderId, changes)
      );
    },

    remove: async (options: CopilotChatOptions, folderId: string) => {
      const context = contextOf(options);
      if (!context) return denied('Folder Delete Failed');
      return await editFolders('Folder Delete Failed', context, [], doc =>
        deleteFolder(doc, folderId)
      );
    },

    /** Páginas editadas en los últimos días, de la más reciente a la más vieja. */
    recent: async (options: CopilotChatOptions, days = 7, limit = 20) => {
      const context = contextOf(options);
      if (!context) return toolError('Recent Docs Failed', 'No workspace.');
      const since = Date.now() - days * 24 * 60 * 60 * 1000;
      const [timestamps, pages] = await Promise.all([
        models.doc.findTimestampsByWorkspaceId(context.workspace, since),
        writer.listPages(context.workspace),
      ]);
      const titles = new Map(pages.map(page => [page.id, page]));
      const recent: Array<{
        doc_id: string;
        title: string;
        updated_at: string;
      }> = [];
      const sorted = Object.entries(timestamps)
        .filter(([id]) => {
          const page = titles.get(id);
          return page && !page.trash;
        })
        .sort((a, b) => b[1] - a[1]);
      for (const [id, at] of sorted) {
        if (recent.length >= limit) break;
        if (!(await canOnDoc(ac, context, id, 'Doc.Read'))) continue;
        recent.push({
          doc_id: id,
          title: titles.get(id)?.title ?? '',
          updated_at: new Date(at).toISOString(),
        });
      }
      return { days, pages: recent };
    },
  };
};

type Handlers = ReturnType<typeof buildOrganizeHandlers>;
type Bound<F> = F extends (options: any, ...args: infer A) => infer R
  ? (...args: A) => R
  : never;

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

const folderId = z
  .string()
  .describe('The folder_id (from folder_list or folder_create)');
const docIds = z
  .array(z.string())
  .describe('Page doc_ids (from doc_search, doc_list_recent or doc_read)');

export const createFolderListTool = (list: Bound<Handlers['list']>) =>
  defineTool({
    description:
      'List the folders of the sidebar ("Organize"), with their parent folder and the pages in each one.',
    inputSchema: z.object({}),
    execute: guard('Folder List Failed', () => list()),
  });

export const createFolderCreateTool = (create: Bound<Handlers['create']>) =>
  defineTool({
    description:
      'Create a folder in the sidebar ("Organize"), at the top level or inside another folder, optionally with pages in it. A folder only groups pages: they are not moved and do not change. Use it when the person asks for a folder or to group pages; do not create a page to hold them.',
    inputSchema: z.object({
      name: z.string().describe('The folder name'),
      parent_folder_id: z
        .string()
        .optional()
        .describe('Omit to create it at the top level'),
      doc_ids: docIds.optional(),
    }),
    execute: guard('Folder Create Failed', input =>
      create(input.name, input.parent_folder_id ?? null, input.doc_ids ?? [])
    ),
  });

export const createFolderUpdateTool = (update: Bound<Handlers['update']>) =>
  defineTool({
    description:
      'Rename a sidebar folder, or add pages to it and take pages out of it (the pages themselves do not change).',
    inputSchema: z.object({
      folder_id: folderId,
      rename_to: z.string().optional(),
      add_doc_ids: docIds.optional(),
      remove_doc_ids: docIds.optional(),
    }),
    execute: guard('Folder Update Failed', input =>
      update(input.folder_id, {
        renameTo: input.rename_to,
        addDocIds: input.add_doc_ids,
        removeDocIds: input.remove_doc_ids,
      })
    ),
  });

export const createFolderDeleteTool = (remove: Bound<Handlers['remove']>) =>
  defineTool({
    description:
      'Delete a sidebar folder and its subfolders. The pages that were in them are not deleted.',
    inputSchema: z.object({ folder_id: folderId }),
    execute: guard('Folder Delete Failed', input => remove(input.folder_id)),
  });

export const createDocListRecentTool = (recent: Bound<Handlers['recent']>) =>
  defineTool({
    description:
      'List the pages edited most recently in the workspace (by anyone), newest first. Use it to find "the pages we were working on" or "the latest pages".',
    inputSchema: z.object({
      days: z
        .number()
        .int()
        .min(1)
        .max(90)
        .optional()
        .describe('How many days back (default 7)'),
      limit: z.number().int().min(1).max(50).optional(),
    }),
    execute: guard('Recent Docs Failed', input =>
      recent(input.days, input.limit)
    ),
  });
