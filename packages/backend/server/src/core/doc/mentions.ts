/**
 * Kamayuq (#34): menciones de páginas escritas por la IA.
 *
 * La IA escribe markdown, y el markdown solo tiene enlaces: una mención es un
 * enlace a una página del espacio de trabajo, `[Título](doc:<id>)` o la misma
 * forma en que la lee, `[Título](/workspace/<espacio>/<id>)`. Antes de guardar,
 * esos enlaces se vuelven menciones como las que crea el editor con `@`: un
 * espacio con el atributo `reference`.
 */
import * as Y from 'yjs';

import type { RootDocPage } from './yjs-edit';

type Run = { insert: string | object; attributes?: Record<string, unknown> };

const ID = '[A-Za-z0-9_-]+';
const SHORT_LINK = new RegExp(`^doc:(${ID})$`);
const PATH_LINK = new RegExp(
  `(?:^|//[^/]+)/workspace/([^/?#]+)/(${ID})/?(?:[?#].*)?$`
);

/** La página a la que apunta un enlace, si es una mención de este espacio. */
export function mentionTarget(
  href: string,
  workspaceId: string
): string | undefined {
  const value = href.trim();
  const short = SHORT_LINK.exec(value);
  if (short) return short[1];
  const path = PATH_LINK.exec(value);
  if (!path) return undefined;
  let space = path[1];
  try {
    space = decodeURIComponent(space);
  } catch {
    return undefined;
  }
  return space === workspaceId ? path[2] : undefined;
}

function textsOf(doc: Y.Doc): Y.Text[] {
  const texts: Y.Text[] = [];
  for (const [, block] of doc.getMap('blocks')) {
    const text = block instanceof Y.Map ? block.get('prop:text') : undefined;
    if (text instanceof Y.Text) texts.push(text);
  }
  return texts;
}

type LinkRange = { start: number; length: number; pageId: string };

function pageLinks(text: Y.Text, workspaceId: string): LinkRange[] {
  const ranges: LinkRange[] = [];
  let offset = 0;
  for (const run of text.toDelta() as Run[]) {
    const length = typeof run.insert === 'string' ? run.insert.length : 1;
    const link = run.attributes?.link;
    const pageId =
      typeof link === 'string' && !run.attributes?.reference
        ? mentionTarget(link, workspaceId)
        : undefined;
    if (pageId) {
      const last = ranges.at(-1);
      // Dos tramos seguidos del mismo enlace (por ejemplo, con y sin negrita)
      // son una sola mención.
      if (
        last &&
        last.pageId === pageId &&
        last.start + last.length === offset
      ) {
        last.length += length;
      } else {
        ranges.push({ start: offset, length, pageId });
      }
    }
    offset += length;
  }
  return ranges;
}

/** Las páginas mencionadas con enlaces en el documento, sin repetir. */
export function linkedPageIds(doc: Y.Doc, workspaceId: string): string[] {
  const ids = new Set<string>();
  for (const text of textsOf(doc)) {
    for (const range of pageLinks(text, workspaceId)) ids.add(range.pageId);
  }
  return [...ids];
}

/** El texto de una mención como la guarda el editor. */
export const mentionInsert = (pageId: string) =>
  ({
    insert: ' ',
    attributes: { reference: { type: 'LinkedPage', pageId } },
  }) as const;

/** Convierte en menciones los enlaces a páginas. Devuelve cuántas creó. */
export function convertPageLinks(doc: Y.Doc, workspaceId: string): number {
  let count = 0;
  doc.transact(() => {
    for (const text of textsOf(doc)) {
      const ranges = pageLinks(text, workspaceId);
      // De atrás para adelante, así los índices anteriores siguen valiendo.
      for (const range of ranges.reverse()) {
        const mention = mentionInsert(range.pageId);
        text.delete(range.start, range.length);
        text.insert(range.start, mention.insert, mention.attributes);
        count += 1;
      }
    }
  });
  return count;
}

/** Texto, o una mención (`label` es el texto del enlace del que salió). */
export type TextPiece = string | { pageId: string; label?: string };

const MARKDOWN_LINK = /\[((?:\\.|[^\]\\\n])*)\]\(([^)\s]+)\)/g;

/**
 * Parte un texto en tramos de texto y menciones. Los enlaces que no son a
 * páginas de este espacio quedan como texto, igual que antes.
 */
export function splitMentions(text: string, workspaceId: string): TextPiece[] {
  const pieces: TextPiece[] = [];
  let last = 0;
  for (const match of text.matchAll(MARKDOWN_LINK)) {
    const pageId = mentionTarget(match[2], workspaceId);
    if (!pageId) continue;
    if (match.index > last) pieces.push(text.slice(last, match.index));
    pieces.push({ pageId });
    last = match.index + match[0].length;
  }
  if (last < text.length) pieces.push(text.slice(last));
  return pieces;
}

const unescape = (label: string) => label.replace(/\\(.)/g, '$1');

/**
 * El texto a buscar en un documento, escrito como la IA lo lee: las menciones
 * son enlaces a páginas y los demás enlaces valen por su texto.
 */
export function searchPieces(text: string, workspaceId: string): TextPiece[] {
  const pieces: TextPiece[] = [];
  let pending = '';
  let last = 0;
  for (const match of text.matchAll(MARKDOWN_LINK)) {
    pending += text.slice(last, match.index);
    last = match.index + match[0].length;
    const pageId = mentionTarget(match[2], workspaceId);
    if (!pageId) {
      pending += unescape(match[1]);
      continue;
    }
    if (pending) pieces.push(pending);
    pending = '';
    pieces.push({ pageId, label: unescape(match[1]) });
  }
  pending += text.slice(last);
  if (pending) pieces.push(pending);
  return pieces;
}

/** Las páginas que no se pueden mencionar: no existen o están en la papelera. */
export function missingPages(
  pageIds: string[],
  pages: RootDocPage[],
  workspaceId: string
): string[] {
  const live = new Set(pages.filter(page => !page.trash).map(page => page.id));
  return pageIds.filter(id => id === workspaceId || !live.has(id));
}

/** El mensaje para la IA cuando menciona páginas que no existen. */
export function missingPagesMessage(pageIds: string[]) {
  return `These page links point to pages that do not exist or are in the trash: ${pageIds.join(', ')}. Nothing was changed. Find the page with doc_search and link it with its doc_id, or write its name without a link.`;
}

const escapeTitle = (title: string) => title.replace(/([[\]\\])/g, '\\$1');

/**
 * Pone el título de la página en las menciones del markdown leído: el editor
 * no lo guarda, y sin él la IA ve `[ ](/workspace/…)`.
 */
export function nameMentions(
  markdown: string,
  workspaceId: string,
  pages: RootDocPage[]
): string {
  const titles = new Map(pages.map(page => [page.id, page.title]));
  return markdown.replace(MARKDOWN_LINK, (whole, label: string, href) => {
    const pageId = mentionTarget(href, workspaceId);
    if (!pageId || label.trim()) return whole;
    const title = titles.get(pageId) || 'Untitled';
    return `[${escapeTitle(title)}](${href})`;
  });
}
