/**
 * Kamayuq (#34): carpetas de la barra lateral ("Organizar") que maneja la IA.
 *
 * Se guardan en el documento `db$<espacio>$folders` con el formato de la tabla
 * `folders` del frontend (`modules/db/schema`, `YjsTableAdapter`): cada registro
 * es un mapa de primer nivel con `id`, `parentId`, `type` (`folder`, `doc`, `tag`
 * o `collection`), `data` (el nombre de la carpeta o el id de lo enlazado) e
 * `index` (orden entre hermanos). Un registro borrado conserva solo el id y la
 * marca `$$DELETED`. Las páginas no cambian: una carpeta solo las enlaza.
 */
import { randomInt } from 'node:crypto';

import { generateKeyBetween } from 'fractional-indexing';
import { nanoid } from 'nanoid';
import * as Y from 'yjs';

export class FolderEditError extends Error {}

const fail = (message: string): never => {
  throw new FolderEditError(message);
};

const DELETED = '$$DELETED';
const FIELDS = ['parentId', 'type', 'data', 'index'];

export const foldersDocId = (workspaceId: string) =>
  `db$${workspaceId}$folders`;

type FolderRecord = {
  id: string;
  parentId: string | null;
  type: string;
  data: string;
  index: string;
};

function records(doc: Y.Doc): FolderRecord[] {
  const found: FolderRecord[] = [];
  for (const [key] of doc.share) {
    const map = doc.getMap(key);
    if (!map.size || map.get(DELETED) === true) continue;
    const id = map.get('id');
    if (typeof id !== 'string') continue;
    found.push({
      id,
      parentId: (map.get('parentId') as string | undefined) ?? null,
      type: String(map.get('type') ?? ''),
      data: String(map.get('data') ?? ''),
      index: String(map.get('index') ?? ''),
    });
  }
  return found;
}

const byIndex = (a: FolderRecord, b: FolderRecord) =>
  a.index < b.index ? -1 : a.index > b.index ? 1 : 0;

export type FolderInfo = {
  folder_id: string;
  name: string;
  parent_folder_id: string | null;
  doc_ids: string[];
};

/** Las carpetas, cada una con las páginas que tiene, en el orden de la barra. */
export function readFolders(doc: Y.Doc): FolderInfo[] {
  const all = records(doc).sort(byIndex);
  return all
    .filter(record => record.type === 'folder')
    .map(folder => ({
      folder_id: folder.id,
      name: folder.data,
      parent_folder_id: folder.parentId,
      doc_ids: all
        .filter(
          record => record.parentId === folder.id && record.type === 'doc'
        )
        .map(record => record.data),
    }));
}

/**
 * Clave de orden después de `last`, con el formato del frontend
 * (`generateFractionalIndexingKeyBetween`): clave + '0' + sufijo al azar.
 */
function indexAfter(last: string | null): string {
  const randomSize = 32;
  const base =
    last && last.length > randomSize + 1
      ? last.slice(0, last.length - randomSize - 1)
      : last;
  let key: string;
  try {
    key = generateKeyBetween(base, null);
  } catch {
    // Una clave que no salió de este formato: se ordena al final igual.
    key = generateKeyBetween(null, null) + 'z';
  }
  const chars = '123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const suffix = Array.from(
    { length: randomSize },
    () => chars[randomInt(chars.length)]
  ).join('');
  return `${key}0${suffix}`;
}

function lastIndex(doc: Y.Doc, parentId: string | null) {
  const siblings = records(doc)
    .filter(record => record.parentId === parentId)
    .sort(byIndex);
  return siblings.at(-1)?.index ?? null;
}

function insert(doc: Y.Doc, record: Omit<FolderRecord, 'id' | 'index'>) {
  const id = nanoid();
  const map = doc.getMap(id);
  map.set('id', id);
  if (record.parentId) map.set('parentId', record.parentId);
  map.set('type', record.type);
  map.set('data', record.data);
  map.set('index', indexAfter(lastIndex(doc, record.parentId)));
  map.delete(DELETED);
  return id;
}

function remove(doc: Y.Doc, id: string) {
  const map = doc.getMap(id);
  for (const field of FIELDS) map.delete(field);
  map.set(DELETED, true);
}

const normalize = (name: string) => name.trim().toLowerCase();

function folder(doc: Y.Doc, folderId: string): FolderRecord {
  const found = records(doc).find(
    record => record.id === folderId && record.type === 'folder'
  );
  return (
    found ??
    fail(`Folder ${folderId} not found. Use folder_list to see the folders.`)
  );
}

/** Crea una carpeta (dentro de otra si se indica) con páginas, al final. */
export function createFolder(
  doc: Y.Doc,
  name: string,
  parentId: string | null,
  docIds: string[] = []
): { folderId: string; added: number } {
  const value = name.trim();
  if (!value) fail('The folder needs a name.');
  if (parentId) folder(doc, parentId);
  const clash = records(doc).find(
    record =>
      record.type === 'folder' &&
      record.parentId === parentId &&
      normalize(record.data) === normalize(value)
  );
  if (clash) {
    fail(
      `There is already a folder "${clash.data}" here (folder_id ${clash.id}); add the pages to it with folder_update.`
    );
  }
  let folderId = '';
  let added = 0;
  doc.transact(() => {
    folderId = insert(doc, { parentId, type: 'folder', data: value });
    added = addDocs(doc, folderId, docIds);
  });
  return { folderId, added };
}

function addDocs(doc: Y.Doc, folderId: string, docIds: string[]) {
  const present = new Set(
    records(doc)
      .filter(record => record.parentId === folderId && record.type === 'doc')
      .map(record => record.data)
  );
  let added = 0;
  for (const docId of new Set(docIds)) {
    if (present.has(docId)) continue;
    insert(doc, { parentId: folderId, type: 'doc', data: docId });
    added += 1;
  }
  return added;
}

/** Renombra una carpeta y le agrega o saca páginas. */
export function updateFolder(
  doc: Y.Doc,
  folderId: string,
  changes: { renameTo?: string; addDocIds?: string[]; removeDocIds?: string[] }
): { folderId: string; added: number; removed: number } {
  const target = folder(doc, folderId);
  let added = 0;
  let removed = 0;
  doc.transact(() => {
    if (changes.renameTo !== undefined) {
      const value = changes.renameTo.trim();
      if (!value) fail('The folder needs a name.');
      doc.getMap(target.id).set('data', value);
    }
    added = addDocs(doc, target.id, changes.addDocIds ?? []);
    const toRemove = new Set(changes.removeDocIds ?? []);
    for (const record of records(doc)) {
      if (
        record.parentId === target.id &&
        record.type === 'doc' &&
        toRemove.has(record.data)
      ) {
        remove(doc, record.id);
        removed += 1;
      }
    }
  });
  return { folderId: target.id, added, removed };
}

/** Borra una carpeta con sus subcarpetas; las páginas quedan donde estaban. */
export function deleteFolder(
  doc: Y.Doc,
  folderId: string
): { name: string; folders: number; links: number } {
  const target = folder(doc, folderId);
  const all = records(doc);
  let folders = 0;
  let links = 0;
  doc.transact(() => {
    const stack = [target];
    while (stack.length) {
      const current = stack.pop() as FolderRecord;
      for (const child of all.filter(r => r.parentId === current.id)) {
        if (child.type === 'folder') stack.push(child);
        else {
          remove(doc, child.id);
          links += 1;
        }
      }
      remove(doc, current.id);
      folders += 1;
    }
  });
  return { name: target.data, folders, links };
}
