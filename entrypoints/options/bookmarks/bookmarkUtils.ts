import type { Bookmarks, Events } from 'webextension-polyfill';
import { BOOKMARK_LOCKS_KEY } from '~/entrypoints/common/storage/bookmarkLocks';
export { BOOKMARK_LOCKS_KEY } from '~/entrypoints/common/storage/bookmarkLocks';

export const BOOKMARK_STARS_KEY = 'bookmarkFolderStars';

// Chrome 134+ fields are not yet present in the installed polyfill types.
export type BookmarkNode = Omit<Bookmarks.BookmarkTreeNode, 'children'> & {
  children?: BookmarkNode[];
  folderType?: 'bookmarks-bar' | 'other' | 'mobile' | 'managed';
  syncing?: boolean;
};

export interface BookmarkModel {
  roots: BookmarkNode[];
  nodes: Map<string, BookmarkNode>;
  readOnly: Set<string>;
  ownLocks: Set<string>;
  starred: Set<string>;
}

export function buildBookmarkModel(
  tree: BookmarkNode[],
  lockIds: string[] = [],
  starIds: string[] = [],
): BookmarkModel {
  const roots: BookmarkNode[] = [];
  const findRoots = (nodes: BookmarkNode[]) => {
    for (const node of nodes) {
      if (node.folderType === 'bookmarks-bar') roots.push(node);
      else findRoots(node.children || []);
    }
  };
  findRoots(tree);
  const model: BookmarkModel = {
    roots,
    nodes: new Map(),
    readOnly: new Set(),
    ownLocks: new Set(lockIds),
    starred: new Set(starIds),
  };
  const visit = (node: BookmarkNode, managed: boolean) => {
    const protectedByPolicy = managed || !!node.unmodifiable;
    model.nodes.set(node.id, node);
    if (protectedByPolicy) model.readOnly.add(node.id);
    node.children?.forEach(child => visit(child, protectedByPolicy));
  };
  roots.forEach(root => visit(root, false));
  return model;
}

export async function getBookmarkModel() {
  const [tree, saved] = await Promise.all([
    browser.bookmarks.getTree(),
    browser.storage.local.get([BOOKMARK_LOCKS_KEY, BOOKMARK_STARS_KEY]),
  ]);
  const folderIds = (ids: unknown) =>
    Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
  return buildBookmarkModel(
    tree,
    folderIds(saved[BOOKMARK_LOCKS_KEY]),
    folderIds(saved[BOOKMARK_STARS_KEY]),
  );
}

export function bookmarkPath(model: BookmarkModel, id: string): BookmarkNode[] {
  const path: BookmarkNode[] = [];
  let node = model.nodes.get(id);
  while (node) {
    path.unshift(node);
    node = node.parentId ? model.nodes.get(node.parentId) : undefined;
  }
  return path;
}

export function isBookmarkLocked(model: BookmarkModel, id: string) {
  return bookmarkPath(model, id).some(node => model.ownLocks?.has(node.id));
}

export function hasLockedBookmarkDescendant(model: BookmarkModel, id: string) {
  return [...model.nodes.values()].some(
    node =>
      model.ownLocks?.has(node.id) &&
      bookmarkPath(model, node.id).some(parent => parent.id === id),
  );
}

export async function setBookmarkFolderLocked(id: string, locked: boolean) {
  const model = await getBookmarkModel();
  const node = requireNode(model, id);
  if (
    node.url ||
    model.readOnly.has(id) ||
    bookmarkPath(model, id)
      .slice(0, -1)
      .some(parent => model.ownLocks.has(parent.id))
  )
    throw new Error('bookmarks.inheritedLock');
  if (locked) model.ownLocks.add(id);
  else model.ownLocks.delete(id);
  await browser.storage.local.set({ [BOOKMARK_LOCKS_KEY]: [...model.ownLocks] });
}

// 星标仅保存在本地扩展中，不修改原生书签，也不受文件夹锁定影响。
export async function setBookmarkFolderStarred(id: string, starred: boolean) {
  const model = await getBookmarkModel();
  if (requireNode(model, id).url) throw new Error('bookmarks.unavailable');
  if (starred) model.starred.add(id);
  else model.starred.delete(id);
  await browser.storage.local.set({ [BOOKMARK_STARS_KEY]: [...model.starred] });
}

export function canEditBookmark(model: BookmarkModel, node: BookmarkNode) {
  return (
    !node.folderType &&
    !model.roots.some(root => root.id === node.id) &&
    !model.readOnly.has(node.id) &&
    !isBookmarkLocked(model, node.id)
  );
}

export function canMoveBookmark(
  model: BookmarkModel,
  node: BookmarkNode,
  targetId: string,
) {
  const target = model.nodes.get(targetId);
  return (
    canEditBookmark(model, node) &&
    !!target &&
    !target.url &&
    !model.readOnly.has(target.id) &&
    !isBookmarkLocked(model, target.id) &&
    !hasLockedBookmarkDescendant(model, node.id) &&
    !bookmarkPath(model, targetId).some(parent => parent.id === node.id)
  );
}

export function searchBookmarks(model: BookmarkModel, query: string) {
  const text = query.trim().toLocaleLowerCase();
  return [...model.nodes.values()].filter(
    node =>
      !model.roots.some(root => root.id === node.id) &&
      (node.title.toLocaleLowerCase().includes(text) ||
        node.url?.toLocaleLowerCase().includes(text)),
  );
}

export function descendantCount(node: BookmarkNode): number {
  return (node.children || []).reduce(
    (count, child) => count + 1 + descendantCount(child),
    0,
  );
}

function requireNode(model: BookmarkModel, id: string) {
  const node = model.nodes.get(id);
  if (!node) throw new Error('bookmarks.unavailable');
  return node;
}

function requireEditable(model: BookmarkModel, id: string) {
  const node = requireNode(model, id);
  if (isBookmarkLocked(model, node.id)) throw new Error('bookmarks.locked');
  if (!canEditBookmark(model, node)) throw new Error('bookmarks.readOnly');
  return node;
}

export function validBookmarkUrl(url: string) {
  try {
    return !!new URL(url).protocol;
  } catch {
    return false;
  }
}

export async function createBookmark(parentId: string, title: string, url?: string) {
  const model = await getBookmarkModel();
  const parent = requireNode(model, parentId);
  if (isBookmarkLocked(model, parentId)) throw new Error('bookmarks.locked');
  if (parent.url || model.readOnly.has(parentId)) throw new Error('bookmarks.readOnly');
  if (url !== undefined && !validBookmarkUrl(url))
    throw new Error('bookmarks.invalidUrl');
  return browser.bookmarks.create({
    parentId,
    title,
    ...(url === undefined ? {} : { url }),
  });
}

export async function updateBookmark(id: string, title: string, url?: string) {
  const node = requireEditable(await getBookmarkModel(), id);
  if (node.url !== undefined && (!url || !validBookmarkUrl(url)))
    throw new Error('bookmarks.invalidUrl');
  return browser.bookmarks.update(id, {
    title,
    ...(node.url === undefined ? {} : { url }),
  });
}

/** Move to a native parent and optional pre-removal sibling index, as used by Chrome. */
export async function moveBookmark(id: string, parentId: string, index?: number) {
  const model = await getBookmarkModel();
  const node = requireEditable(model, id);
  if (!canMoveBookmark(model, node, parentId)) throw new Error('bookmarks.invalidMove');
  return browser.bookmarks.move(id, {
    parentId,
    ...(index === undefined ? {} : { index }),
  });
}

/** 按同级文件夹的最新位置排序，保留夹在文件夹之间的原生书签。 */
export async function reorderBookmarkFolder(
  id: string,
  targetId: string,
  after: boolean,
) {
  const model = await getBookmarkModel();
  const source = requireEditable(model, id);
  const target = requireNode(model, targetId);
  const parentId = source.parentId;
  if (
    !parentId ||
    parentId !== target.parentId ||
    source.url ||
    target.url ||
    id === targetId ||
    !canMoveBookmark(model, source, parentId)
  )
    throw new Error('bookmarks.invalidMove');
  const siblings = requireNode(model, parentId).children!;
  const index = siblings.indexOf(target) + Number(after);
  return browser.bookmarks.move(id, { parentId, index });
}

export async function reorderBookmark(id: string, direction: -1 | 1) {
  const model = await getBookmarkModel();
  const node = requireEditable(model, id);
  if (hasLockedBookmarkDescendant(model, id)) throw new Error('bookmarks.locked');
  const siblings = requireNode(model, node.parentId!).children || [];
  const current = siblings.findIndex(item => item.id === id);
  const index = current + direction;
  if (index < 0 || index >= siblings.length) return;
  // Chrome inserts before the current index. Moving forward must also skip
  // the source item, which is removed before insertion.
  return browser.bookmarks.move(id, {
    parentId: node.parentId,
    index: direction === 1 ? index + 1 : index,
  });
}

export async function removeBookmark(id: string, confirmedDescendants: number) {
  const model = await getBookmarkModel();
  const node = requireEditable(model, id);
  const descendants = [...model.nodes.values()].filter(child =>
    bookmarkPath(model, child.id).some(parent => parent.id === id),
  );
  if (hasLockedBookmarkDescendant(model, id)) throw new Error('bookmarks.locked');
  if (descendants.some(child => model.readOnly.has(child.id)))
    throw new Error('bookmarks.readOnly');
  // If a folder changed while confirmation was open, ask the user to review it again.
  if (descendantCount(node) !== confirmedDescendants)
    throw new Error('bookmarks.changed');
  return node.url === undefined
    ? browser.bookmarks.removeTree(id)
    : browser.bookmarks.remove(id);
}

export function subscribeBookmarks(onChange: () => void) {
  const events = [
    browser.bookmarks.onCreated,
    browser.bookmarks.onChanged,
    browser.bookmarks.onMoved,
    browser.bookmarks.onRemoved,
    (
      browser.bookmarks as Bookmarks.Static & {
        onChildrenReordered: Events.Event<() => void>;
      }
    ).onChildrenReordered,
  ];
  const folderStateChanged = (changes: Record<string, unknown>, area: string) => {
    if (
      area === 'local' &&
      (BOOKMARK_LOCKS_KEY in changes || BOOKMARK_STARS_KEY in changes)
    )
      onChange();
  };
  events.forEach(event => event.addListener(onChange));
  browser.storage.onChanged.addListener(folderStateChanged);
  return () => {
    events.forEach(event => event.removeListener(onChange));
    browser.storage.onChanged.removeListener(folderStateChanged);
  };
}
