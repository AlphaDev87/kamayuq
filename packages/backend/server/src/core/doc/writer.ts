import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { nanoid } from 'nanoid';
import * as Y from 'yjs';

import { EventBus } from '../../base';
import {
  addDocToRootDoc,
  createDocWithMarkdown,
  updateDocProperties,
  updateDocTitle,
  updateDocWithMarkdown,
  updateRootDocMetaTitle,
} from '../../native';
import { PgWorkspaceDocStorageAdapter } from './adapters/workspace';
import { mentionedPagesIn, readDatabases } from './database';
import { foldersDocId, readFolders } from './folders';
import {
  convertPageLinks,
  linkedPageIds,
  missingPages,
  missingPagesMessage,
  searchPieces,
  splitMentions,
} from './mentions';
import { explorerIconDocId } from './organize';
import {
  appendDocContent,
  findRootDocPage,
  linkChildDoc,
  listRootDocPages,
  replaceUniqueText,
  rewriteBlockers,
  type RootDocPage,
  setPageTrash,
  unlinkChildDoc,
} from './yjs-edit';

export interface CreateDocResult {
  docId: string;
}

export interface UpdateDocResult {
  success: boolean;
}

/**
 * Kamayuq (#34): si quien escribe puede mencionar una página (verla). Sin esta
 * función, alcanza con que la página exista y no esté en la papelera.
 */
export type CanMention = (pageId: string) => Promise<boolean>;

declare global {
  interface Events {
    'doc.updates.pushed': {
      spaceType: 'workspace' | 'userspace';
      spaceId: string;
      docId: string;
      updates: Uint8Array[];
      timestamp: number;
      editor?: string;
    };
  }
}

@Injectable()
export class DocWriter {
  private readonly logger = new Logger(DocWriter.name);

  constructor(
    private readonly storage: PgWorkspaceDocStorageAdapter,
    private readonly event: EventBus
  ) {}

  /**
   * Creates a new document from markdown content.
   *
   * @param workspaceId - The workspace ID
   * @param title - The document title
   * @param markdown - The markdown content (body only)
   * @param editorId - Optional editor ID for tracking
   * @returns The created document ID
   */
  async createDoc(
    workspaceId: string,
    title: string,
    markdown: string,
    editorId?: string,
    canMention?: CanMention
  ): Promise<CreateDocResult> {
    // Fetch workspace root doc first - reject if not found
    // The root doc (docId = workspaceId) contains meta.pages array
    const rootDoc = await this.storage.getDoc(workspaceId, workspaceId);
    if (!rootDoc?.bin) {
      throw new NotFoundException(
        `Workspace ${workspaceId} not found or has no root document`
      );
    }

    const rootDocBin = Buffer.isBuffer(rootDoc.bin)
      ? rootDoc.bin
      : Buffer.from(
          rootDoc.bin.buffer,
          rootDoc.bin.byteOffset,
          rootDoc.bin.byteLength
        );

    const docId = nanoid();

    this.logger.debug(
      `Creating doc ${docId} in workspace ${workspaceId} from markdown`
    );

    // Convert markdown to y-octo binary using the provided title
    const binary = await this.withMentions(
      workspaceId,
      docId,
      createDocWithMarkdown(title, markdown, docId),
      canMention
    );

    // Prepare root doc update to register the new document
    const rootDocUpdate = addDocToRootDoc(rootDocBin, docId, title);

    // Push both updates together - root doc first, then the new doc
    const rootTimestamp = await this.storage.pushDocUpdates(
      workspaceId,
      workspaceId,
      [rootDocUpdate],
      editorId
    );
    this.emitDocUpdatesPushed({
      spaceId: workspaceId,
      docId: workspaceId,
      updates: [rootDocUpdate],
      timestamp: rootTimestamp,
      editor: editorId,
    });

    const docTimestamp = await this.storage.pushDocUpdates(
      workspaceId,
      docId,
      [binary],
      editorId
    );
    this.emitDocUpdatesPushed({
      spaceId: workspaceId,
      docId,
      updates: [binary],
      timestamp: docTimestamp,
      editor: editorId,
    });

    await this.updateDocProperties(
      workspaceId,
      docId,
      {
        createdBy: editorId,
        updatedBy: editorId,
      },
      editorId
    );

    this.logger.debug(
      `Created and registered doc ${docId} in workspace ${workspaceId}`
    );

    return { docId };
  }

  /**
   * Updates an existing document with new markdown content.
   *
   * Uses structural diffing to compute minimal changes between the existing
   * document and new markdown, then applies block-level replacements for
   * changed blocks. This preserves document history and enables proper CRDT
   * merging with concurrent edits.
   * Note: this does not update the document title.
   *
   * @param workspaceId - The workspace ID
   * @param docId - The document ID to update
   * @param markdown - The new markdown content
   * @param editorId - Optional editor ID for tracking
   */
  async updateDoc(
    workspaceId: string,
    docId: string,
    markdown: string,
    editorId?: string,
    canMention?: CanMention
  ): Promise<UpdateDocResult> {
    this.logger.debug(
      `Updating doc ${docId} in workspace ${workspaceId} from markdown`
    );

    // Fetch existing document
    const existingDoc = await this.storage.getDoc(workspaceId, docId);
    if (!existingDoc?.bin) {
      throw new NotFoundException(`Document ${docId} not found`);
    }

    // Compute delta update using structural diff
    // Use zero-copy buffer view when possible for native function
    const existingBinary = Buffer.isBuffer(existingDoc.bin)
      ? existingDoc.bin
      : Buffer.from(
          existingDoc.bin.buffer,
          existingDoc.bin.byteOffset,
          existingDoc.bin.byteLength
        );
    const delta = await this.withMentions(
      workspaceId,
      docId,
      updateDocWithMarkdown(existingBinary, markdown, docId),
      canMention,
      existingBinary
    );

    // Push only the delta changes
    const timestamp = await this.storage.pushDocUpdates(
      workspaceId,
      docId,
      [delta],
      editorId
    );
    this.emitDocUpdatesPushed({
      spaceId: workspaceId,
      docId,
      updates: [delta],
      timestamp,
      editor: editorId,
    });

    await this.updateDocProperties(
      workspaceId,
      docId,
      { updatedBy: editorId },
      editorId
    );

    return { success: true };
  }

  /**
   * Updates document metadata (currently title only).
   *
   * @param workspaceId - The workspace ID
   * @param docId - The document ID to update
   * @param meta - Metadata updates
   * @param editorId - Optional editor ID for tracking
   */
  async updateDocMeta(
    workspaceId: string,
    docId: string,
    meta: { title?: string },
    editorId?: string
  ): Promise<UpdateDocResult> {
    if (meta.title === undefined) {
      throw new Error('No metadata provided');
    }

    this.logger.debug(`Updating doc meta ${docId} in workspace ${workspaceId}`);

    const existingDoc = await this.storage.getDoc(workspaceId, docId);
    if (!existingDoc?.bin) {
      throw new NotFoundException(`Document ${docId} not found`);
    }

    const rootDoc = await this.storage.getDoc(workspaceId, workspaceId);
    if (!rootDoc?.bin) {
      throw new NotFoundException(
        `Workspace ${workspaceId} not found or has no root document`
      );
    }

    const existingBinary = Buffer.isBuffer(existingDoc.bin)
      ? existingDoc.bin
      : Buffer.from(
          existingDoc.bin.buffer,
          existingDoc.bin.byteOffset,
          existingDoc.bin.byteLength
        );
    const rootDocBin = Buffer.isBuffer(rootDoc.bin)
      ? rootDoc.bin
      : Buffer.from(
          rootDoc.bin.buffer,
          rootDoc.bin.byteOffset,
          rootDoc.bin.byteLength
        );

    const titleUpdate = updateDocTitle(existingBinary, meta.title, docId);
    const rootMetaUpdate = updateRootDocMetaTitle(
      rootDocBin,
      docId,
      meta.title
    );

    const rootTimestamp = await this.storage.pushDocUpdates(
      workspaceId,
      workspaceId,
      [rootMetaUpdate],
      editorId
    );
    this.emitDocUpdatesPushed({
      spaceId: workspaceId,
      docId: workspaceId,
      updates: [rootMetaUpdate],
      timestamp: rootTimestamp,
      editor: editorId,
    });

    const docTimestamp = await this.storage.pushDocUpdates(
      workspaceId,
      docId,
      [titleUpdate],
      editorId
    );
    this.emitDocUpdatesPushed({
      spaceId: workspaceId,
      docId,
      updates: [titleUpdate],
      timestamp: docTimestamp,
      editor: editorId,
    });

    await this.updateDocProperties(
      workspaceId,
      docId,
      { updatedBy: editorId },
      editorId
    );

    return { success: true };
  }

  // Kamayuq (#34): ediciones que usa la IA para escribir en el espacio de
  // trabajo. Cada una carga el documento, lo edita con `yjs-edit.ts` y publica
  // solo el cambio, como `updateDoc`.

  /** La página en el documento raíz (título y si está en la papelera). */
  async getDocPage(
    workspaceId: string,
    docId: string
  ): Promise<RootDocPage | undefined> {
    const root = await this.loadYDoc(workspaceId, workspaceId);
    return findRootDocPage(root, docId);
  }

  /**
   * Lo que una reescritura completa (`updateDoc`) no conservaría de la página;
   * vacío si se puede reescribir sin perder nada.
   */
  async getRewriteBlockers(workspaceId: string, docId: string) {
    return rewriteBlockers(await this.loadYDoc(workspaceId, docId));
  }

  /** Manda la página a la papelera (`true`) o la recupera (`false`). */
  async setDocTrash(
    workspaceId: string,
    docId: string,
    inTrash: boolean,
    editorId?: string
  ) {
    return await this.editYDoc(
      workspaceId,
      workspaceId,
      doc => setPageTrash(doc, docId, inTrash),
      editorId
    );
  }

  /** Pone `childId` como subpágina de `parentId` (tarjeta al final). */
  async linkDoc(
    workspaceId: string,
    parentId: string,
    childId: string,
    editorId?: string
  ) {
    return await this.editYDoc(
      workspaceId,
      parentId,
      doc => linkChildDoc(doc, childId),
      editorId
    );
  }

  /** Saca a `childId` de las subpáginas de `parentId`. */
  async unlinkDoc(
    workspaceId: string,
    parentId: string,
    childId: string,
    editorId?: string
  ) {
    return await this.editYDoc(
      workspaceId,
      parentId,
      doc => unlinkChildDoc(doc, childId),
      editorId
    );
  }

  /** Reemplaza un fragmento que aparece una sola vez en el documento. */
  async replaceDocText(
    workspaceId: string,
    docId: string,
    search: string,
    replacement: string,
    editorId?: string,
    canMention?: CanMention
  ) {
    const pieces = splitMentions(replacement, workspaceId);
    await this.assertMentionable(
      workspaceId,
      pieces.flatMap(piece =>
        typeof piece === 'string' ? [] : [piece.pageId]
      ),
      canMention
    );
    return await this.editYDoc(
      workspaceId,
      docId,
      doc => replaceUniqueText(doc, searchPieces(search, workspaceId), pieces),
      editorId
    );
  }

  /** Agrega Markdown al final del documento sin tocar lo que ya tiene. */
  async appendDocMarkdown(
    workspaceId: string,
    docId: string,
    markdown: string,
    editorId?: string,
    canMention?: CanMention
  ) {
    const source = new Y.Doc();
    Y.applyUpdate(source, createDocWithMarkdown('', markdown, nanoid()));
    await this.assertMentionable(
      workspaceId,
      linkedPageIds(source, workspaceId),
      canMention
    );
    convertPageLinks(source, workspaceId);
    return await this.editYDoc(
      workspaceId,
      docId,
      doc => appendDocContent(doc, source),
      editorId
    );
  }

  /** Las páginas del espacio de trabajo (título y si están en la papelera). */
  async listPages(workspaceId: string) {
    return listRootDocPages(await this.loadYDoc(workspaceId, workspaceId));
  }

  /** Las carpetas de la barra lateral; vacío si el espacio no tiene ninguna. */
  async readFolders(workspaceId: string) {
    const doc = await this.loadYDoc(
      workspaceId,
      foldersDocId(workspaceId),
      true
    );
    return readFolders(doc);
  }

  /** Edita las carpetas con las funciones de `folders.ts`. */
  async editFolders<T>(
    workspaceId: string,
    edit: (doc: Y.Doc) => T,
    editorId?: string
  ): Promise<T> {
    return await this.editYDoc(
      workspaceId,
      foldersDocId(workspaceId),
      edit,
      editorId,
      true
    );
  }

  /** El documento raíz del espacio (páginas, etiquetas y colecciones). */
  async readWorkspaceRoot(workspaceId: string) {
    return await this.loadYDoc(workspaceId, workspaceId);
  }

  /** Edita el documento raíz con las funciones de `organize.ts`. */
  async editWorkspaceRoot<T>(
    workspaceId: string,
    edit: (doc: Y.Doc) => T,
    editorId?: string
  ): Promise<T> {
    return await this.editYDoc(workspaceId, workspaceId, edit, editorId);
  }

  /** Edita los íconos de la barra lateral con las funciones de `organize.ts`. */
  async editExplorerIcons<T>(
    workspaceId: string,
    edit: (doc: Y.Doc) => T,
    editorId?: string
  ): Promise<T> {
    return await this.editYDoc(
      workspaceId,
      explorerIconDocId(workspaceId),
      edit,
      editorId,
      true
    );
  }

  /** Las bases de datos del documento, con sus filas. */
  async readDatabases(workspaceId: string, docId: string, maxRows?: number) {
    const doc = await this.loadYDoc(workspaceId, docId);
    const pages = listRootDocPages(
      await this.loadYDoc(workspaceId, workspaceId)
    );
    return readDatabases(
      doc,
      new Map(pages.map(page => [page.id, page.title])),
      maxRows
    );
  }

  /**
   * Edita las bases de datos de un documento con las funciones de
   * `database.ts`. `values` son los textos que se escriben: si mencionan
   * páginas, se validan antes. Si la edición falla no se publica nada.
   */
  async editDatabase<T>(
    workspaceId: string,
    docId: string,
    values: Array<string | null>,
    edit: (doc: Y.Doc) => T,
    editorId?: string,
    canMention?: CanMention
  ): Promise<T> {
    await this.assertMentionable(
      workspaceId,
      mentionedPagesIn(values, workspaceId),
      canMention
    );
    return await this.editYDoc(workspaceId, docId, edit, editorId);
  }

  /**
   * Falla, sin cambiar nada, si alguna página mencionada no existe, está en la
   * papelera o quien escribe no la puede ver.
   */
  private async assertMentionable(
    workspaceId: string,
    pageIds: string[],
    canMention?: CanMention
  ) {
    if (!pageIds.length) return;
    const pages = listRootDocPages(
      await this.loadYDoc(workspaceId, workspaceId)
    );
    const missing = missingPages(pageIds, pages, workspaceId);
    for (const pageId of pageIds) {
      if (missing.includes(pageId) || !canMention) continue;
      if (!(await canMention(pageId))) missing.push(pageId);
    }
    if (missing.length) throw new Error(missingPagesMessage(missing));
  }

  /**
   * Convierte en menciones los enlaces a páginas de una actualización armada
   * desde markdown. `base` es el documento al que se aplica (vacío al crear);
   * devuelve la actualización a publicar.
   */
  private async withMentions(
    workspaceId: string,
    docId: string,
    update: Uint8Array,
    canMention?: CanMention,
    base?: Uint8Array
  ): Promise<Uint8Array> {
    const doc = new Y.Doc({ guid: docId });
    if (base) Y.applyUpdate(doc, base);
    const before = Y.encodeStateVector(doc);
    Y.applyUpdate(doc, update);
    const pageIds = linkedPageIds(doc, workspaceId);
    if (!pageIds.length) return update;
    await this.assertMentionable(workspaceId, pageIds, canMention);
    convertPageLinks(doc, workspaceId);
    return Buffer.from(Y.encodeStateAsUpdate(doc, before));
  }

  private async loadYDoc(
    workspaceId: string,
    docId: string,
    allowMissing = false
  ) {
    const stored = await this.storage.getDoc(workspaceId, docId);
    if (!stored?.bin && !allowMissing) {
      throw new NotFoundException(`Document ${docId} not found`);
    }
    const doc = new Y.Doc({ guid: docId });
    if (stored?.bin) Y.applyUpdate(doc, stored.bin);
    return doc;
  }

  private async editYDoc<T>(
    workspaceId: string,
    docId: string,
    edit: (doc: Y.Doc) => T,
    editorId?: string,
    allowMissing = false
  ): Promise<T> {
    const doc = await this.loadYDoc(workspaceId, docId, allowMissing);
    const before = Y.encodeStateVector(doc);
    const result = edit(doc);
    const delta = Y.encodeStateAsUpdate(doc, before);
    // Una actualización vacía ocupa 2 bytes: no hubo cambios.
    if (delta.byteLength <= 2) return result;

    const timestamp = await this.storage.pushDocUpdates(
      workspaceId,
      docId,
      [delta],
      editorId
    );
    this.emitDocUpdatesPushed({
      spaceId: workspaceId,
      docId,
      updates: [delta],
      timestamp,
      editor: editorId,
    });
    if (docId !== workspaceId) {
      await this.updateDocProperties(
        workspaceId,
        docId,
        { updatedBy: editorId },
        editorId
      );
    }
    return result;
  }

  private emitDocUpdatesPushed(payload: {
    spaceId: string;
    docId: string;
    updates: Uint8Array[];
    timestamp: number;
    editor?: string;
  }) {
    this.event.emit('doc.updates.pushed', {
      spaceType: 'workspace',
      spaceId: payload.spaceId,
      docId: payload.docId,
      updates: payload.updates,
      timestamp: payload.timestamp,
      editor: payload.editor,
    });
  }

  private async updateDocProperties(
    workspaceId: string,
    docId: string,
    props: { createdBy?: string; updatedBy?: string },
    editorId?: string
  ) {
    if (!editorId) {
      return;
    }
    if (
      workspaceId === docId ||
      docId.startsWith('db$') ||
      docId.startsWith('userdata$')
    ) {
      return;
    }
    if (!props.createdBy && !props.updatedBy) {
      return;
    }

    const propertiesDocId = `db$${workspaceId}$docProperties`;
    const existingDoc = await this.storage.getDoc(workspaceId, propertiesDocId);
    const existingBinary = existingDoc?.bin
      ? Buffer.isBuffer(existingDoc.bin)
        ? existingDoc.bin
        : Buffer.from(
            existingDoc.bin.buffer,
            existingDoc.bin.byteOffset,
            existingDoc.bin.byteLength
          )
      : Buffer.alloc(0);

    const update = updateDocProperties(
      existingBinary,
      propertiesDocId,
      docId,
      props.createdBy,
      props.updatedBy
    );
    if (this.storage.isEmptyBin(update)) {
      return;
    }

    const timestamp = await this.storage.pushDocUpdates(
      workspaceId,
      propertiesDocId,
      [update],
      editorId
    );
    this.emitDocUpdatesPushed({
      spaceId: workspaceId,
      docId: propertiesDocId,
      updates: [update],
      timestamp,
      editor: editorId,
    });
  }
}
