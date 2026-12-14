/**
 * Kamayuq (#34): ediciones de documentos que no trae `affine_doc_loader`.
 *
 * Son funciones puras sobre un `Y.Doc`; `DocWriter` las aplica a los documentos
 * guardados y publica el cambio. La lógica viene de `affine-mcp-server`, que es
 * lo que usa Chasqui en producción, para que el resultado sea el mismo que ve el
 * editor (los bloques se guardan como en los documentos creados desde la app:
 * `sys:parent` en null y la jerarquía en `sys:children`).
 */
import { nanoid } from 'nanoid';
import * as Y from 'yjs';

import { mentionInsert, type TextPiece } from './mentions';

type Blocks = Y.Map<Y.Map<unknown>>;

function blocksOf(doc: Y.Doc): Blocks {
  return doc.getMap('blocks') as Blocks;
}

function pagesOf(rootDoc: Y.Doc): Y.Array<Y.Map<unknown>> | undefined {
  const pages = rootDoc.getMap('meta').get('pages');
  return pages instanceof Y.Array ? pages : undefined;
}

export type RootDocPage = {
  id: string;
  title: string;
  trash: boolean;
};

function pageInfo(page: Y.Map<unknown>): RootDocPage {
  return {
    id: String(page.get('id')),
    title:
      typeof page.get('title') === 'string' ? String(page.get('title')) : '',
    trash: page.get('trash') === true || page.get('inTrash') === true,
  };
}

function findPageEntry(rootDoc: Y.Doc, docId: string) {
  return pagesOf(rootDoc)
    ?.toArray()
    .find(page => page instanceof Y.Map && page.get('id') === docId);
}

/** Todas las páginas del documento raíz del espacio de trabajo. */
export function listRootDocPages(rootDoc: Y.Doc): RootDocPage[] {
  return (pagesOf(rootDoc)?.toArray() ?? [])
    .filter((page): page is Y.Map<unknown> => page instanceof Y.Map)
    .map(pageInfo);
}

/** La página del documento raíz del espacio de trabajo, o `undefined`. */
export function findRootDocPage(
  rootDoc: Y.Doc,
  docId: string
): RootDocPage | undefined {
  const page = findPageEntry(rootDoc, docId);
  return page ? pageInfo(page) : undefined;
}

/**
 * Manda una página a la papelera o la saca. Devuelve `false` si ya estaba así.
 * La papelera guarda `trash` y `trashDate`, como la app.
 */
export function setPageTrash(
  rootDoc: Y.Doc,
  docId: string,
  inTrash: boolean
): boolean {
  const page = findPageEntry(rootDoc, docId);
  if (!page) throw new Error(`Document ${docId} is not in the workspace`);
  const current = pageInfo(page).trash;
  if (current === inTrash && !page.has('inTrash')) return false;
  rootDoc.transact(() => {
    page.delete('inTrash');
    page.set('trash', inTrash);
    if (inTrash) page.set('trashDate', Date.now());
    else page.delete('trashDate');
  });
  return true;
}

function findBlockByFlavour(blocks: Blocks, flavour: string) {
  for (const [, block] of blocks) {
    if (block instanceof Y.Map && block.get('sys:flavour') === flavour) {
      return block;
    }
  }
  return undefined;
}

/** Último bloque nota de la página: ahí va el contenido que se agrega al final. */
function lastNote(blocks: Blocks) {
  const page = findBlockByFlavour(blocks, 'affine:page');
  const children = page?.get('sys:children');
  if (children instanceof Y.Array) {
    for (let index = children.length - 1; index >= 0; index -= 1) {
      const block = blocks.get(String(children.get(index)));
      if (block?.get('sys:flavour') === 'affine:note') return block;
    }
  }
  return findBlockByFlavour(blocks, 'affine:note');
}

/** Id de los bloques que enlazan (embebida) la página `childId`. */
function linkedDocBlockIds(blocks: Blocks, childId: string) {
  const ids: string[] = [];
  for (const [id, block] of blocks) {
    if (
      block instanceof Y.Map &&
      block.get('sys:flavour') === 'affine:embed-linked-doc' &&
      block.get('prop:pageId') === childId
    ) {
      ids.push(String(id));
    }
  }
  return ids;
}

/**
 * Pone la página `childId` dentro de este documento: agrega al final una tarjeta
 * de página enlazada, que es como la app muestra las subpáginas. Devuelve
 * `false` si ya estaba.
 */
export function linkChildDoc(doc: Y.Doc, childId: string): boolean {
  const blocks = blocksOf(doc);
  if (linkedDocBlockIds(blocks, childId).length) return false;
  const note = lastNote(blocks);
  const children = note?.get('sys:children');
  if (!note || !(children instanceof Y.Array)) {
    throw new Error('The parent document has no content area');
  }
  doc.transact(() => {
    const blockId = nanoid();
    const block = new Y.Map<unknown>();
    blocks.set(blockId, block);
    block.set('sys:id', blockId);
    block.set('sys:flavour', 'affine:embed-linked-doc');
    block.set('sys:version', 1);
    block.set('sys:parent', null);
    block.set('sys:children', new Y.Array<string>());
    block.set('prop:index', 'a0');
    block.set('prop:xywh', '[0,0,0,0]');
    block.set('prop:lockedBySelf', false);
    block.set('prop:rotate', 0);
    block.set('prop:style', 'horizontal');
    block.set('prop:caption', null);
    block.set('prop:pageId', childId);
    block.set('prop:footnoteIdentifier', null);
    children.push([blockId]);
  });
  return true;
}

/** Saca de este documento las tarjetas que enlazan `childId`. Devuelve cuántas. */
export function unlinkChildDoc(doc: Y.Doc, childId: string): number {
  const blocks = blocksOf(doc);
  const ids = new Set(linkedDocBlockIds(blocks, childId));
  if (!ids.size) return 0;
  doc.transact(() => {
    for (const [, block] of blocks) {
      const children = block instanceof Y.Map && block.get('sys:children');
      if (!(children instanceof Y.Array)) continue;
      for (let index = children.length - 1; index >= 0; index -= 1) {
        if (ids.has(String(children.get(index)))) children.delete(index, 1);
      }
    }
    for (const id of ids) blocks.delete(id);
  });
  return ids.size;
}

export type ReplaceTextResult =
  | { ok: true }
  | { ok: false; reason: 'not_found' | 'ambiguous' | 'crosses_reference' };

type Run = { insert: string | object; attributes?: Record<string, unknown> };

/** Texto plano de un bloque, con los objetos embebidos como un solo carácter. */
function plainText(runs: Run[]) {
  return runs
    .map(run => (typeof run.insert === 'string' ? run.insert : '￼'))
    .join('');
}

function countOccurrences(text: string, search: string) {
  let count = 0;
  for (
    let index = text.indexOf(search);
    index >= 0;
    index = text.indexOf(search, index + 1)
  ) {
    count += 1;
  }
  return count;
}

/**
 * Reemplaza un fragmento de texto que aparece una sola vez en todo el
 * documento. El texto nuevo toma el formato del inicio del fragmento. No toca
 * menciones de páginas ni objetos embebidos. El reemplazo puede traer menciones
 * nuevas (ver `splitMentions`).
 */
export function replaceUniqueText(
  doc: Y.Doc,
  search: string,
  replacement: string | TextPiece[]
): ReplaceTextResult {
  const blocks = blocksOf(doc);
  const matches: Y.Text[] = [];
  let total = 0;
  for (const [, block] of blocks) {
    const text = block instanceof Y.Map ? block.get('prop:text') : undefined;
    if (!(text instanceof Y.Text)) continue;
    const count = countOccurrences(plainText(text.toDelta() as Run[]), search);
    if (count) {
      total += count;
      matches.push(text);
    }
  }
  if (total === 0) return { ok: false, reason: 'not_found' };
  if (total > 1) return { ok: false, reason: 'ambiguous' };

  const text = matches[0];
  const runs = text.toDelta() as Run[];
  const start = plainText(runs).indexOf(search);
  const end = start + search.length;
  let attributes: Record<string, unknown> | undefined;
  let offset = 0;
  for (const run of runs) {
    const length = typeof run.insert === 'string' ? run.insert.length : 1;
    const next = offset + length;
    if (next > start && offset < end) {
      if (typeof run.insert !== 'string' || run.attributes?.reference) {
        return { ok: false, reason: 'crosses_reference' };
      }
      if (offset <= start) attributes = run.attributes;
    }
    offset = next;
  }
  const pieces = typeof replacement === 'string' ? [replacement] : replacement;
  doc.transact(() => {
    text.delete(start, search.length);
    let at = start;
    for (const piece of pieces) {
      if (typeof piece === 'string') {
        if (!piece) continue;
        text.insert(at, piece, attributes ?? {});
        at += piece.length;
      } else {
        const mention = mentionInsert(piece.pageId);
        text.insert(at, mention.insert, mention.attributes);
        at += mention.insert.length;
      }
    }
  });
  return { ok: true };
}

function cloneValue(value: unknown): unknown {
  if (value instanceof Y.Text) {
    const text = new Y.Text();
    text.applyDelta(value.toDelta());
    return text;
  }
  if (value instanceof Y.Array) {
    const array = new Y.Array<unknown>();
    array.push(value.toArray().map(cloneValue));
    return array;
  }
  if (value instanceof Y.Map) {
    const map = new Y.Map<unknown>();
    for (const [key, item] of value) map.set(key, cloneValue(item));
    return map;
  }
  return value;
}

/**
 * Agrega al final de `doc` el contenido de `source` (un documento armado desde
 * Markdown con `createDocWithMarkdown`). Copia los bloques de su nota; no toca
 * lo que ya tiene el documento. Devuelve cuántos bloques de primer nivel agregó.
 */
export function appendDocContent(doc: Y.Doc, source: Y.Doc): number {
  const blocks = blocksOf(doc);
  const sourceBlocks = blocksOf(source);
  const note = lastNote(blocks);
  const children = note?.get('sys:children');
  if (!note || !(children instanceof Y.Array)) {
    throw new Error('The document has no content area');
  }
  const sourceNote = lastNote(sourceBlocks);
  const sourceChildren = sourceNote?.get('sys:children');
  if (!(sourceChildren instanceof Y.Array)) return 0;

  // Cada bloque copiado recibe un id nuevo: los del documento armado desde
  // Markdown podrían repetirse con los que ya existen.
  const copy = (id: string): string | undefined => {
    const block = sourceBlocks.get(id);
    if (!(block instanceof Y.Map)) return undefined;
    const newId = nanoid();
    const clone = new Y.Map<unknown>();
    for (const [key, value] of block) {
      if (key === 'sys:id') clone.set(key, newId);
      else if (key === 'sys:children' && value instanceof Y.Array) {
        const nested = new Y.Array<string>();
        nested.push(
          value
            .toArray()
            .map(child => copy(String(child)))
            .filter((child): child is string => !!child)
        );
        clone.set(key, nested);
      } else clone.set(key, cloneValue(value));
    }
    blocks.set(newId, clone);
    return newId;
  };
  let topLevel: string[] = [];
  doc.transact(() => {
    topLevel = sourceChildren
      .toArray()
      .map(child => copy(String(child)))
      .filter((child): child is string => !!child);
    children.push(topLevel);
  });
  return topLevel.length;
}

/**
 * Bloques que la reescritura completa (`update_doc` de `affine_doc_loader`)
 * sabe leer y volver a escribir desde markdown.
 */
const REWRITABLE_FLAVOURS = new Set([
  'affine:paragraph',
  'affine:list',
  'affine:code',
  'affine:divider',
  'affine:image',
  'affine:table',
  'affine:bookmark',
  'affine:embed-youtube',
  'affine:embed-iframe',
  'affine:callout',
]);

/** Formato de texto que el markdown conserva. */
const MARKDOWN_ATTRIBUTES = new Set([
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'link',
]);

/**
 * Lo que tiene la página que una reescritura completa no conservaría: bloques
 * que no se pueden escribir en markdown (bases de datos, páginas embebidas,
 * adjuntos…) y formato de texto que el markdown pierde (menciones, colores,
 * comentarios…). Solo mira la primera nota, que es la que reescribe
 * `update_doc`. Lista vacía: se puede reescribir sin perder nada.
 */
export function rewriteBlockers(doc: Y.Doc): string[] {
  const blocks = blocksOf(doc);
  const page = findBlockByFlavour(blocks, 'affine:page');
  const pageChildren = page?.get('sys:children');
  let note: Y.Map<unknown> | undefined;
  if (pageChildren instanceof Y.Array) {
    for (const id of pageChildren.toArray()) {
      const block = blocks.get(String(id));
      if (block?.get('sys:flavour') === 'affine:note') {
        note = block;
        break;
      }
    }
  }
  if (!note) return [];

  const blockers = new Set<string>();
  const visit = (block: Y.Map<unknown>) => {
    const children = block.get('sys:children');
    if (!(children instanceof Y.Array)) return;
    for (const id of children.toArray()) {
      const child = blocks.get(String(id));
      if (!child) continue;
      const flavour = String(child.get('sys:flavour') ?? '');
      if (!REWRITABLE_FLAVOURS.has(flavour)) {
        blockers.add(flavour.replace(/^affine:/, ''));
      }
      const text = child.get('prop:text');
      if (text instanceof Y.Text) {
        for (const run of text.toDelta() as Run[]) {
          if (typeof run.insert !== 'string') blockers.add('inline embed');
          for (const key of Object.keys(run.attributes ?? {})) {
            if (!MARKDOWN_ATTRIBUTES.has(key)) {
              blockers.add(key.startsWith('comment') ? 'comment' : key);
            }
          }
        }
      }
      visit(child);
    }
  };
  visit(note);
  return [...blockers].sort();
}
