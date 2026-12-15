/**
 * Kamayuq (#34): etiquetas, colecciones e íconos de página que maneja la IA.
 *
 * Funciones puras sobre `Y.Doc`, con el mismo formato que usa la app:
 * - Etiquetas: en el documento raíz, `meta.properties.tags.options` (cada una
 *   con `id`, `value`, `color`, `createDate` y `updateDate`) y, en cada página
 *   de `meta.pages`, `tags` con los ids (`modules/tag/stores/tag.ts`).
 * - Colecciones: en el documento raíz, `setting.collections`, una lista de
 *   objetos con `id`, `name`, `rules` y `allowList` (las páginas agregadas a
 *   mano; `modules/collection/stores/collection.ts`).
 * - Íconos: en `db$<espacio>$explorerIcon`, la tabla `explorerIcon` del frontend
 *   (`modules/db/schema`): un registro `doc:<id>` con el ícono.
 */
import { randomInt } from 'node:crypto';

import { nanoid } from 'nanoid';
import * as Y from 'yjs';

export class OrganizeEditError extends Error {}

const fail = (message: string): never => {
  throw new OrganizeEditError(message);
};

const normalize = (name: string) => name.trim().toLowerCase();

const plain = (value: unknown): any =>
  value instanceof Y.AbstractType ? value.toJSON() : value;

function pagesOf(root: Y.Doc) {
  const pages = root.getMap('meta').get('pages');
  return pages instanceof Y.Array
    ? (pages.toArray() as unknown[]).filter(
        (page): page is Y.Map<unknown> => page instanceof Y.Map
      )
    : [];
}

function page(root: Y.Doc, docId: string) {
  return (
    pagesOf(root).find(entry => entry.get('id') === docId) ??
    fail(`Page ${docId} is not in the workspace.`)
  );
}

// ---------------------------------------------------------------- etiquetas

export const TAG_COLORS = [
  'red',
  'orange',
  'yellow',
  'green',
  'teal',
  'blue',
  'purple',
  'pink',
  'gray',
] as const;

export type TagColor = (typeof TAG_COLORS)[number];

const colorVar = (color: TagColor) => `var(--affine-tag-${color})`;

type TagOption = {
  id: string;
  value: string;
  color: string;
  createDate?: number;
  updateDate?: number;
};

/** La lista de etiquetas del espacio, creándola si no existe. */
function tagOptions(root: Y.Doc, create: true): Y.Array<Y.Map<unknown>>;
function tagOptions(
  root: Y.Doc,
  create?: false
): Y.Array<Y.Map<unknown>> | undefined;
function tagOptions(root: Y.Doc, create = false) {
  const meta = root.getMap('meta');
  let properties = meta.get('properties');
  if (!(properties instanceof Y.Map)) {
    if (!create) return undefined;
    properties = new Y.Map();
    meta.set('properties', properties);
  }
  const props = properties as Y.Map<unknown>;
  let tags = props.get('tags');
  if (!(tags instanceof Y.Map)) {
    if (!create) return undefined;
    tags = new Y.Map();
    props.set('tags', tags);
  }
  const tagsMap = tags as Y.Map<unknown>;
  let options = tagsMap.get('options');
  if (!(options instanceof Y.Array)) {
    if (!create) return undefined;
    options = new Y.Array();
    tagsMap.set('options', options);
  }
  return options as Y.Array<Y.Map<unknown>>;
}

function readTagOptions(root: Y.Doc): TagOption[] {
  return (tagOptions(root)?.toArray() ?? [])
    .map(plain)
    .filter(
      (tag): tag is TagOption =>
        !!tag && typeof tag.id === 'string' && typeof tag.value === 'string'
    );
}

function pageTags(entry: Y.Map<unknown>): string[] {
  const tags = plain(entry.get('tags'));
  return Array.isArray(tags)
    ? tags.filter((id): id is string => typeof id === 'string')
    : [];
}

export type TagInfo = {
  tag_id: string;
  name: string;
  color: string;
  doc_ids: string[];
};

export function readTags(root: Y.Doc): TagInfo[] {
  const pages = pagesOf(root);
  return readTagOptions(root).map(tag => ({
    tag_id: tag.id,
    name: tag.value,
    color: tag.color.replace(/^var\(--affine-tag-(\w+)\)$/, '$1'),
    doc_ids: pages
      .filter(entry => pageTags(entry).includes(tag.id))
      .map(entry => String(entry.get('id'))),
  }));
}

/**
 * Agrega y saca etiquetas de una página, por nombre (sin distinguir mayúsculas).
 * Las que no existen se crean, con el color pedido o uno al azar. Sacar una
 * etiqueta de la página no la borra del espacio.
 */
export function updateDocTags(
  root: Y.Doc,
  docId: string,
  add: string[],
  remove: string[],
  color?: TagColor
) {
  const entry = page(root, docId);
  // Sin repetir, y con la primera forma en que se escribió cada nombre.
  const names = (list: string[]) => {
    const unique = new Map<string, string>();
    for (const name of list.map(n => n.trim()).filter(Boolean)) {
      if (!unique.has(normalize(name))) unique.set(normalize(name), name);
    }
    return [...unique.values()];
  };
  const toAdd = names(add);
  const toRemove = names(remove);
  if (!toAdd.length && !toRemove.length) {
    fail('Say which tags to add or remove.');
  }

  const result = {
    added: [] as string[],
    removed: [] as string[],
    created: [] as string[],
  };
  root.transact(() => {
    const existing = readTagOptions(root);
    const byName = new Map(existing.map(tag => [normalize(tag.value), tag]));
    const current = pageTags(entry);
    const next = new Set(current);

    for (const name of toAdd) {
      let tag = byName.get(normalize(name));
      if (!tag) {
        const now = Date.now();
        tag = {
          id: nanoid(),
          value: name,
          color: colorVar(color ?? TAG_COLORS[randomInt(TAG_COLORS.length)]),
          createDate: now,
          updateDate: now,
        };
        const option = new Y.Map<unknown>();
        for (const [key, value] of Object.entries(tag)) option.set(key, value);
        tagOptions(root, true).push([option]);
        byName.set(normalize(name), tag);
        result.created.push(tag.value);
      }
      if (!next.has(tag.id)) {
        next.add(tag.id);
        result.added.push(tag.value);
      }
    }
    for (const name of toRemove) {
      const tag = byName.get(normalize(name));
      if (tag && next.delete(tag.id)) result.removed.push(tag.value);
    }

    if (next.size !== current.length || result.added.length) {
      const tags = new Y.Array<string>();
      tags.push([...next]);
      entry.set('tags', tags);
    }
  });
  return result;
}

// -------------------------------------------------------------- colecciones

type Collection = {
  id: string;
  name: string;
  rules: { filters: unknown[] };
  allowList: string[];
};

function collectionsArray(root: Y.Doc, create = false) {
  const setting = root.getMap('setting');
  let list = setting.get('collections');
  if (!(list instanceof Y.Array)) {
    if (!create) return undefined;
    list = new Y.Array();
    setting.set('collections', list);
  }
  return list as Y.Array<unknown>;
}

function readCollectionList(root: Y.Doc): Collection[] {
  return (collectionsArray(root)?.toArray() ?? [])
    .map(plain)
    .filter(
      (item): item is Record<string, unknown> =>
        !!item && typeof item.id === 'string'
    )
    .map(item => ({
      id: item.id as string,
      name: typeof item.name === 'string' ? item.name : '',
      rules:
        item.rules && typeof item.rules === 'object'
          ? (item.rules as Collection['rules'])
          : { filters: [] },
      allowList: Array.isArray(item.allowList)
        ? item.allowList.filter((id): id is string => typeof id === 'string')
        : [],
    }));
}

export type CollectionInfo = {
  collection_id: string;
  name: string;
  doc_ids: string[];
  /** Tiene reglas (filtros) que suman páginas además de las agregadas a mano. */
  has_rules: boolean;
};

export function readCollections(root: Y.Doc): CollectionInfo[] {
  return readCollectionList(root).map(collection => ({
    collection_id: collection.id,
    name: collection.name,
    doc_ids: collection.allowList,
    has_rules: (collection.rules.filters ?? []).length > 0,
  }));
}

function findCollection(root: Y.Doc, collectionId: string) {
  const list = collectionsArray(root);
  const items = list?.toArray().map(plain) ?? [];
  const index = items.findIndex(item => item?.id === collectionId);
  if (!list || index === -1) {
    return fail(
      `Collection ${collectionId} not found. Use collection_list to see the collections.`
    );
  }
  return { list, index, collection: readCollectionList(root)[index] };
}

/** Crea una colección con páginas agregadas a mano. */
export function createCollection(root: Y.Doc, name: string, docIds: string[]) {
  const trimmed = name.trim() || fail('The collection needs a name.');
  if (
    readCollectionList(root).some(c => normalize(c.name) === normalize(trimmed))
  ) {
    fail(
      `A collection named "${trimmed}" already exists. Use collection_update to add pages to it.`
    );
  }
  for (const id of docIds) page(root, id);
  const id = nanoid();
  root.transact(() => {
    (collectionsArray(root, true) ?? fail('No collections list.')).push([
      {
        id,
        name: trimmed,
        rules: { filters: [] },
        allowList: [...new Set(docIds)],
      },
    ]);
  });
  return { collection_id: id, name: trimmed, added: new Set(docIds).size };
}

/** Renombra una colección y agrega o saca páginas (las páginas no cambian). */
export function updateCollection(
  root: Y.Doc,
  collectionId: string,
  changes: { renameTo?: string; addDocIds?: string[]; removeDocIds?: string[] }
) {
  const { list, index, collection } = findCollection(root, collectionId);
  const renameTo = changes.renameTo?.trim();
  if (changes.renameTo !== undefined && !renameTo) {
    fail('The collection needs a name.');
  }
  for (const id of changes.addDocIds ?? []) page(root, id);

  const allow = new Set(collection.allowList);
  let added = 0;
  let removed = 0;
  for (const id of changes.addDocIds ?? []) {
    if (!allow.has(id)) {
      allow.add(id);
      added++;
    }
  }
  for (const id of changes.removeDocIds ?? []) {
    if (allow.delete(id)) removed++;
  }
  root.transact(() => {
    list.delete(index, 1);
    list.insert(index, [
      {
        id: collection.id,
        name: renameTo ?? collection.name,
        rules: collection.rules,
        allowList: [...allow],
      },
    ]);
  });
  return { name: renameTo ?? collection.name, added, removed };
}

/** Borra una colección; sus páginas no se tocan. */
export function deleteCollection(root: Y.Doc, collectionId: string) {
  const { list, index, collection } = findCollection(root, collectionId);
  root.transact(() => list.delete(index, 1));
  return { name: collection.name };
}

// ------------------------------------------------------------------ íconos

export const explorerIconDocId = (workspaceId: string) =>
  `db$${workspaceId}$explorerIcon`;

const DELETED = '$$DELETED';

/** El emoji de la página, o `null` si no tiene (o tiene otro tipo de ícono). */
export function readDocIcon(doc: Y.Doc, docId: string): string | null {
  const record = doc.share.has(`doc:${docId}`)
    ? doc.getMap(`doc:${docId}`)
    : null;
  if (!record || record.get(DELETED) === true) return null;
  const icon = plain(record.get('icon'));
  return icon?.type === 'emoji' && typeof icon.unicode === 'string'
    ? icon.unicode
    : null;
}

/** Pone un emoji como ícono de la página, o se lo saca con `null`. */
export function setDocIcon(doc: Y.Doc, docId: string, emoji: string | null) {
  const key = `doc:${docId}`;
  const unicode = emoji?.trim() ?? null;
  if (
    unicode !== null &&
    (!unicode || unicode.length > 16 || /[\p{L}\p{N}]{2,}/u.test(unicode))
  ) {
    fail('The icon must be a single emoji, for example "📘".');
  }
  const record = doc.getMap(key);
  doc.transact(() => {
    if (unicode === null) {
      record.delete('icon');
      record.set(DELETED, true);
      return;
    }
    record.set('id', key);
    record.set('icon', { type: 'emoji', unicode });
    record.delete(DELETED);
  });
}
