import { Logger } from '@nestjs/common';
import { z } from 'zod';

import { DocWriter } from '../../../core/doc';
import { PermissionAccess } from '../../../core/permission';
import { toolError } from './error';
import { defineTool } from './tool';
import type { CopilotChatOptions } from './types';

const logger = new Logger('DocWriteTool');

const stripLeadingH1 = (content: string) =>
  content.replace(/^[ \t]{0,3}#\s+[^\n]*#*\s*\n*/, '');

const sanitizeTitle = (title: string) => title.replace(/[\r\n]+/g, ' ').trim();

// Kamayuq (#34): la IA escribe directo en el espacio de trabajo, con los
// permisos de quien le pide el cambio. Si no tiene permiso sobre un documento,
// la herramienta responde como si no existiera (no revela que está ahí).

export type WriteContext = { user: string; workspace: string };

export function contextOf(
  options: CopilotChatOptions
): WriteContext | undefined {
  return options?.user && options.workspace
    ? { user: options.user, workspace: options.workspace }
    : undefined;
}

export async function canOnDoc(
  ac: PermissionAccess,
  context: WriteContext,
  docId: string,
  action: 'Doc.Read' | 'Doc.Update' | 'Doc.Trash' | 'Doc.Restore'
) {
  if (docId === context.workspace) return false;
  return await ac
    .user(context.user)
    .workspace(context.workspace)
    .doc(docId)
    .can(action);
}

export const notFound = (title: string, docId: string) =>
  toolError(title, `Doc with id ${docId} not found.`);

/** Solo se mencionan páginas que quien escribe puede ver. */
export const canMentionFor =
  (ac: PermissionAccess, context: WriteContext) => (pageId: string) =>
    canOnDoc(ac, context, pageId, 'Doc.Read');

export const buildDocCreateHandler = (
  ac: PermissionAccess,
  writer: DocWriter
) => {
  return async (
    options: CopilotChatOptions,
    title: string,
    content: string,
    parentDocId?: string
  ) => {
    const context = contextOf(options);
    if (!context) {
      return toolError(
        'Doc Create Failed',
        'Missing user or workspace context'
      );
    }

    await ac
      .user(context.user)
      .workspace(context.workspace)
      .assert('Workspace.CreateDoc');

    const sanitizedTitle = sanitizeTitle(title);
    if (!sanitizedTitle) {
      return toolError('Doc Create Failed', 'Title cannot be empty');
    }
    if (
      parentDocId &&
      !(await canOnDoc(ac, context, parentDocId, 'Doc.Update'))
    ) {
      return notFound('Doc Create Failed', parentDocId);
    }

    const strippedContent = stripLeadingH1(content);
    const result = await writer.createDoc(
      context.workspace,
      sanitizedTitle,
      strippedContent,
      context.user,
      canMentionFor(ac, context)
    );
    if (parentDocId) {
      await writer.linkDoc(
        context.workspace,
        parentDocId,
        result.docId,
        context.user
      );
    }

    return {
      success: true,
      docId: result.docId,
      parentDocId: parentDocId ?? null,
      message: `Document "${sanitizedTitle}" created successfully`,
      // Para que la respuesta del chat enlace la página nueva.
      source: {
        type: 'document' as const,
        workspace_id: context.workspace,
        doc_id: result.docId,
        title: sanitizedTitle,
        visibility: 'page' as const,
      },
    };
  };
};

export const buildDocUpdateHandler = (
  ac: PermissionAccess,
  writer: DocWriter
) => {
  return async (
    options: CopilotChatOptions,
    docId: string,
    content: string,
    mode: 'replace' | 'append' = 'replace'
  ) => {
    const context = contextOf(options);
    if (!context || !(await canOnDoc(ac, context, docId, 'Doc.Update'))) {
      return notFound('Doc Update Failed', docId);
    }

    if (mode === 'append') {
      await writer.appendDocMarkdown(
        context.workspace,
        docId,
        stripLeadingH1(content),
        context.user,
        canMentionFor(ac, context)
      );
    } else {
      // Kamayuq (#34): la reescritura completa no conserva lo que el markdown
      // no representa; en esas páginas, cambios puntuales o agregar al final.
      const blockers = await writer.getRewriteBlockers(
        context.workspace,
        docId
      );
      if (blockers.length) {
        return toolError(
          'Doc Update Failed',
          `This page has content a full rewrite would lose (${blockers.join(', ')}). Do not rewrite it: change text with doc_edit_text, add content with mode "append", and tell the person if what they asked needs a full rewrite.`
        );
      }
      await writer.updateDoc(
        context.workspace,
        docId,
        content,
        context.user,
        canMentionFor(ac, context)
      );
    }

    return {
      success: true,
      docId,
      message:
        mode === 'append'
          ? 'Content appended to the document'
          : 'Document updated successfully',
    };
  };
};

export const buildDocUpdateMetaHandler = (
  ac: PermissionAccess,
  writer: DocWriter
) => {
  return async (options: CopilotChatOptions, docId: string, title: string) => {
    const context = contextOf(options);
    if (!context || !(await canOnDoc(ac, context, docId, 'Doc.Update'))) {
      return notFound('Doc Meta Update Failed', docId);
    }

    const sanitizedTitle = sanitizeTitle(title);
    if (!sanitizedTitle) {
      return toolError('Doc Meta Update Failed', 'Title cannot be empty');
    }

    await writer.updateDocMeta(
      context.workspace,
      docId,
      { title: sanitizedTitle },
      context.user
    );

    return {
      success: true,
      docId,
      message: 'Document title updated successfully',
    };
  };
};

export const buildDocEditTextHandler = (
  ac: PermissionAccess,
  writer: DocWriter
) => {
  return async (
    options: CopilotChatOptions,
    docId: string,
    search: string,
    replacement: string
  ) => {
    const context = contextOf(options);
    if (!context || !(await canOnDoc(ac, context, docId, 'Doc.Update'))) {
      return notFound('Doc Edit Text Failed', docId);
    }
    if (!search) {
      return toolError('Doc Edit Text Failed', 'The text to find is empty.');
    }

    const result = await writer.replaceDocText(
      context.workspace,
      docId,
      search,
      replacement,
      context.user,
      canMentionFor(ac, context)
    );
    if (!result.ok) {
      const reasons = {
        not_found:
          'The text was not found. Read the document and copy the exact text.',
        ambiguous:
          'The text appears more than once. Include more surrounding text so it is unique.',
        crosses_reference:
          'The text overlaps a link to another page or an embedded object. Choose text outside it.',
      };
      return toolError('Doc Edit Text Failed', reasons[result.reason]);
    }
    return { success: true, docId, message: 'Text replaced' };
  };
};

export const buildDocMoveHandler = (
  ac: PermissionAccess,
  writer: DocWriter
) => {
  return async (
    options: CopilotChatOptions,
    docId: string,
    toParentDocId: string,
    fromParentDocId?: string
  ) => {
    const context = contextOf(options);
    if (!context || !(await canOnDoc(ac, context, docId, 'Doc.Read'))) {
      return notFound('Doc Move Failed', docId);
    }
    if (docId === toParentDocId) {
      return toolError(
        'Doc Move Failed',
        'A document cannot be moved under itself.'
      );
    }
    for (const parent of [toParentDocId, fromParentDocId]) {
      if (parent && !(await canOnDoc(ac, context, parent, 'Doc.Update'))) {
        return notFound('Doc Move Failed', parent);
      }
    }

    await writer.linkDoc(context.workspace, toParentDocId, docId, context.user);
    if (fromParentDocId && fromParentDocId !== toParentDocId) {
      await writer.unlinkDoc(
        context.workspace,
        fromParentDocId,
        docId,
        context.user
      );
    }
    return {
      success: true,
      docId,
      parentDocId: toParentDocId,
      message: 'Document moved',
    };
  };
};

export const buildDocTrashHandler = (
  ac: PermissionAccess,
  writer: DocWriter
) => {
  return async (
    options: CopilotChatOptions,
    docId: string,
    inTrash: boolean
  ) => {
    const title = inTrash ? 'Doc Trash Failed' : 'Doc Restore Failed';
    const context = contextOf(options);
    const action = inTrash ? 'Doc.Trash' : 'Doc.Restore';
    if (!context || !(await canOnDoc(ac, context, docId, action))) {
      return notFound(title, docId);
    }
    const page = await writer.getDocPage(context.workspace, docId);
    if (!page) return notFound(title, docId);
    if (page.trash === inTrash) {
      return {
        success: true,
        docId,
        message: inTrash
          ? 'The document was already in the trash'
          : 'The document was not in the trash',
      };
    }
    await writer.setDocTrash(context.workspace, docId, inTrash, context.user);
    return {
      success: true,
      docId,
      message: inTrash
        ? `Document "${page.title}" moved to the trash`
        : `Document "${page.title}" restored from the trash`,
    };
  };
};

const MENTIONS =
  'To mention another page (a link that opens it), write [Page title](doc:<doc_id>) with the doc_id from doc_search or doc_read; mentions read as [Title](/workspace/<id>/<doc_id>) can be copied as they are. Only existing pages can be mentioned.';

const docId = z
  .string()
  .describe('The ID of the document (from doc_search or the current document)');

export const createDocCreateTool = (
  createDoc: (
    title: string,
    content: string,
    parentDocId?: string
  ) => Promise<object>
) => {
  return defineTool({
    description: `Create a new document in the workspace with the given title and markdown content. Optionally nest it under a parent document. Returns the ID of the created document. ${MENTIONS} Databases and images are not supported yet.`,
    inputSchema: z.object({
      title: z.string().min(1).describe('The title of the new document'),
      content: z
        .string()
        .describe('The markdown content for the document body'),
      parent_doc_id: z
        .string()
        .optional()
        .describe(
          'Optional ID of the document to nest the new one under. Omit to create it at the top level.'
        ),
    }),
    execute: async ({ title, content, parent_doc_id }) => {
      try {
        return await createDoc(title, content, parent_doc_id);
      } catch (err: any) {
        logger.error(`Failed to create document: ${title}`, err);
        return toolError('Doc Create Failed', err.message);
      }
    },
  });
};

export const createDocUpdateTool = (
  updateDoc: (
    docId: string,
    content: string,
    mode?: 'replace' | 'append'
  ) => Promise<object>
) => {
  return defineTool({
    description: `Change the body of an existing document with markdown. mode "append" adds the markdown at the end without touching the rest. mode "replace" (default) rewrites the whole body: send the COMPLETE new body (the parts you keep plus your changes); use it only when the person asks to rewrite or restructure the whole page, never to change some words or a section (use doc_edit_text for that). replace is refused on pages with content markdown cannot keep (databases, embedded pages, mentions, comments, colors). ${MENTIONS} Does not change the title.`,
    inputSchema: z.object({
      doc_id: docId,
      content: z
        .string()
        .describe('The markdown content (do NOT include a title H1)'),
      mode: z
        .enum(['replace', 'append'])
        .optional()
        .describe('"replace" (default) or "append"'),
    }),
    execute: async ({ doc_id, content, mode }) => {
      try {
        return await updateDoc(doc_id, content, mode);
      } catch (err: any) {
        logger.error(`Failed to update document: ${doc_id}`, err);
        return toolError('Doc Update Failed', err.message);
      }
    },
  });
};

export const createDocUpdateMetaTool = (
  updateDocMeta: (docId: string, title: string) => Promise<object>
) => {
  return defineTool({
    description: 'Rename a document (change its title).',
    inputSchema: z.object({
      doc_id: docId,
      title: z.string().min(1).describe('The new document title'),
    }),
    execute: async ({ doc_id, title }) => {
      try {
        return await updateDocMeta(doc_id, title);
      } catch (err: any) {
        logger.error(`Failed to update document meta: ${doc_id}`, err);
        return toolError('Doc Meta Update Failed', err.message);
      }
    },
  });
};

export const createDocEditTextTool = (
  editText: (
    docId: string,
    search: string,
    replacement: string
  ) => Promise<object>
) => {
  return defineTool({
    description: `Replace a piece of text in a document, keeping everything else (and its formatting) as it is. The replacement takes the place of exactly the text found, nothing more: do not repeat in it words that are outside the text to find. The text to find must appear exactly once in the document: include enough surrounding words to make it unique. Copy it as doc_read shows it; mentions and links ([Title](...)) can be included as they are, other markdown marks (**, _, \`) cannot. Use an empty replacement to delete the text. The replacement is plain text, except mention links ([Page title](doc:<doc_id>)), which become mentions.`,
    inputSchema: z.object({
      doc_id: docId,
      search: z
        .string()
        .min(1)
        .describe('The exact text currently in the document'),
      replacement: z.string().describe('The new text (empty to delete)'),
    }),
    execute: async ({ doc_id, search, replacement }) => {
      try {
        return await editText(doc_id, search, replacement);
      } catch (err: any) {
        logger.error(`Failed to edit document text: ${doc_id}`, err);
        return toolError('Doc Edit Text Failed', err.message);
      }
    },
  });
};

export const createDocMoveTool = (
  moveDoc: (
    docId: string,
    toParentDocId: string,
    fromParentDocId?: string
  ) => Promise<object>
) => {
  return defineTool({
    description:
      'Nest a document under another document (it appears as a linked page card at the end of the parent). Pass from_parent_doc_id to also take it out of its current parent.',
    inputSchema: z.object({
      doc_id: docId,
      to_parent_doc_id: z
        .string()
        .describe('The ID of the document to nest it under'),
      from_parent_doc_id: z
        .string()
        .optional()
        .describe('Optional ID of the current parent to take it out of'),
    }),
    execute: async ({ doc_id, to_parent_doc_id, from_parent_doc_id }) => {
      try {
        return await moveDoc(doc_id, to_parent_doc_id, from_parent_doc_id);
      } catch (err: any) {
        logger.error(`Failed to move document: ${doc_id}`, err);
        return toolError('Doc Move Failed', err.message);
      }
    },
  });
};

export const createDocTrashTool = (
  trashDoc: (docId: string, inTrash: boolean) => Promise<object>
) => {
  return defineTool({
    description:
      'Move a document to the trash. It can be restored later with doc_restore.',
    inputSchema: z.object({ doc_id: docId }),
    execute: async ({ doc_id }) => {
      try {
        return await trashDoc(doc_id, true);
      } catch (err: any) {
        logger.error(`Failed to trash document: ${doc_id}`, err);
        return toolError('Doc Trash Failed', err.message);
      }
    },
  });
};

export const createDocRestoreTool = (
  trashDoc: (docId: string, inTrash: boolean) => Promise<object>
) => {
  return defineTool({
    description: 'Restore a document from the trash.',
    inputSchema: z.object({ doc_id: docId }),
    execute: async ({ doc_id }) => {
      try {
        return await trashDoc(doc_id, false);
      } catch (err: any) {
        logger.error(`Failed to restore document: ${doc_id}`, err);
        return toolError('Doc Restore Failed', err.message);
      }
    },
  });
};
