import type { Bookmarks } from 'webextension-polyfill';
import type { SyncType } from '~/entrypoints/types';
import { BOOKMARK_LOCKS_KEY } from './bookmarkLocks';

export type BookmarkSyncNode =
  | { title: string; url: string }
  | { title: string; children: BookmarkSyncNode[] };
export type BookmarkSyncBar = {
  kind: 'local' | 'account';
  ordinal: number;
  children: BookmarkSyncNode[];
};
export type BookmarkSyncSnapshot = { bars: BookmarkSyncBar[] };
type BrowserNode = Omit<Bookmarks.BookmarkTreeNode, 'children'> & {
  children?: BrowserNode[];
  folderType?: 'bookmarks-bar' | 'other' | 'mobile' | 'managed';
  syncing?: boolean;
};
export type BookmarkSyncBackup = {
  savedAt: string;
  snapshot: BookmarkSyncSnapshot;
  recoveryRequired?: boolean;
};
export const BOOKMARK_SYNC_BACKUP_KEY = 'local:bookmarkSyncBackup' as const;

function rootsFromTree(tree: BrowserNode[]) {
  const roots: BrowserNode[] = [];
  const visit = (nodes: BrowserNode[]) =>
    nodes.forEach(node => {
      if (node.folderType === 'bookmarks-bar') roots.push(node);
      else if (!node.unmodifiable) visit(node.children || []);
    });
  visit(tree);
  const ordinals = { local: 0, account: 0 };
  return roots.map(node => {
    const kind: BookmarkSyncBar['kind'] = node.syncing ? 'account' : 'local';
    return { node, kind, ordinal: ordinals[kind]++ };
  });
}

function serializeNodes(nodes: BrowserNode[]): BookmarkSyncNode[] {
  return nodes
    .filter(node => !node.unmodifiable && !node.folderType)
    .map(node =>
      node.url !== undefined
        ? { title: node.title, url: node.url }
        : { title: node.title, children: serializeNodes(node.children || []) },
    );
}

export async function captureBookmarkSnapshot(
  enabled: boolean,
): Promise<BookmarkSyncSnapshot | undefined> {
  if (!enabled || !(await browser.permissions.contains({ permissions: ['bookmarks'] })))
    return;
  const roots = rootsFromTree(await browser.bookmarks.getTree());
  if (!roots.length) throw new Error('sync.bookmarks.noBar');
  if (roots.every(root => root.node.unmodifiable))
    throw new Error('sync.bookmarks.noBar');
  return {
    bars: roots
      .filter(root => !root.node.unmodifiable)
      .map(root => ({
        kind: root.kind,
        ordinal: root.ordinal,
        children: serializeNodes(root.node.children || []),
      })),
  };
}

export function parseBookmarkSnapshot(content: string): BookmarkSyncSnapshot {
  const value: unknown = JSON.parse(content);
  const record = (item: unknown): item is Record<string, unknown> =>
    !!item && typeof item === 'object' && !Array.isArray(item);
  const nodes = (items: unknown): items is BookmarkSyncNode[] =>
    Array.isArray(items) &&
    items.every(
      item =>
        record(item) &&
        typeof item.title === 'string' &&
        (typeof item.url === 'string' && !('children' in item)
          ? (() => {
              try {
                return !!new URL(item.url).protocol;
              } catch {
                return false;
              }
            })()
          : !('url' in item) && nodes(item.children)),
    );
  if (
    !record(value) ||
    !Array.isArray(value.bars) ||
    !value.bars.every(
      bar =>
        record(bar) &&
        (bar.kind === 'local' || bar.kind === 'account') &&
        Number.isSafeInteger(bar.ordinal) &&
        Number(bar.ordinal) >= 0 &&
        nodes(bar.children),
    )
  )
    throw new Error('sync.bookmarks.invalid');
  const snapshot = value as BookmarkSyncSnapshot;
  if (
    new Set(snapshot.bars.map(bar => `${bar.kind}:${bar.ordinal}`)).size !==
    snapshot.bars.length
  )
    throw new Error('sync.bookmarks.invalid');
  // Rebuild the payload so browser-local IDs and unknown fields never become sync identity.
  const clean = (items: BookmarkSyncNode[]): BookmarkSyncNode[] =>
    items.map(item =>
      'url' in item
        ? { title: item.title, url: item.url }
        : { title: item.title, children: clean(item.children) },
    );
  return {
    bars: snapshot.bars.map(bar => ({
      kind: bar.kind,
      ordinal: bar.ordinal,
      children: clean(bar.children),
    })),
  };
}

function nodeKey(node: BookmarkSyncNode | BrowserNode) {
  return JSON.stringify([
    node.title,
    'url' in node && node.url !== undefined ? node.url : null,
  ]);
}

function protectedNode(node: BrowserNode): boolean {
  return !!node.unmodifiable || !!node.folderType || !!node.children?.some(protectedNode);
}

async function createTree(
  parentId: string,
  nodes: BookmarkSyncNode[],
  created: string[],
) {
  for (const node of nodes) {
    const result = await browser.bookmarks.create({
      parentId,
      title: node.title,
      ...('url' in node ? { url: node.url } : {}),
    });
    created.push(result.id);
    if ('children' in node) await createTree(result.id, node.children, created);
  }
}

async function mergeTree(
  parent: BrowserNode,
  incoming: BookmarkSyncNode[],
  created: string[],
) {
  const buckets = new Map<string, BrowserNode[]>();
  (parent.children || [])
    .filter(node => !protectedNode(node))
    .forEach(node => {
      const key = nodeKey(node);
      buckets.set(key, [...(buckets.get(key) || []), node]);
    });
  for (const node of incoming) {
    const existing = buckets.get(nodeKey(node))?.shift();
    if (!existing) await createTree(parent.id, [node], created);
    else if ('children' in node && existing.url === undefined)
      await mergeTree(existing, node.children, created);
  }
}

async function removeCreated(ids: string[]) {
  for (const id of [...ids].reverse()) {
    // A parent can already have been removed by a failed create/promotion cleanup.
    const existing = await browser.bookmarks.get(id).catch(() => []);
    if (!existing.length) continue;
    if (existing[0].url !== undefined) await browser.bookmarks.remove(id);
    else await browser.bookmarks.removeTree(id);
  }
}

let pending: Promise<unknown> = Promise.resolve();
async function serialized<T>(run: () => Promise<T>): Promise<T> {
  if (globalThis.navigator?.locks)
    return await navigator.locks.request('nicetab:bookmarks:sync', run);
  const next = pending.then(run);
  pending = next.catch(() => {});
  return next;
}

/** The browser has no transaction API: build and promote every replacement before deleting any old node. */
export function applyBookmarkSnapshot(snapshot: BookmarkSyncSnapshot, replace: boolean) {
  return serialized(async () => {
    if (!(await browser.permissions.contains({ permissions: ['bookmarks'] })))
      throw new Error('sync.bookmarks.permissionRequired');
    const roots = rootsFromTree(await browser.bookmarks.getTree());
    const targets = snapshot.bars.map(bar => {
      const root = roots.find(
        root => root.kind === bar.kind && root.ordinal === bar.ordinal,
      );
      if (!root || root.node.unmodifiable) throw new Error('sync.bookmarks.unmatchedBar');
      return { bar, root: root.node };
    });
    const savedLocks = (await browser.storage.local.get(BOOKMARK_LOCKS_KEY))[
      BOOKMARK_LOCKS_KEY
    ];
    const lockIds = new Set(Array.isArray(savedLocks) ? savedLocks : []);
    const containsLock = (node: BrowserNode): boolean =>
      lockIds.has(node.id) || !!node.children?.some(containsLock);
    // A local pull cannot honor folder locks and replace/merge that bar atomically.
    // Reject before creating a staging tree or replacing the recovery backup.
    if (targets.some(({ root }) => containsLock(root)))
      throw new Error('sync.bookmarks.lockedFolders');
    const original = await captureBookmarkSnapshot(true);
    if (!original) throw new Error('sync.bookmarks.permissionRequired');
    const previousBackup = await storage.getItem<BookmarkSyncBackup>(
      BOOKMARK_SYNC_BACKUP_KEY,
    );
    // A partial deletion may leave this as the only copy of an original bookmark.
    const preserveRecovery = !!previousBackup?.recoveryRequired;
    if (preserveRecovery && replace) throw new Error('sync.bookmarks.recoveryProtected');
    const backup: BookmarkSyncBackup = preserveRecovery
      ? previousBackup!
      : {
          savedAt: new Date().toISOString(),
          snapshot: original,
        };
    if (!preserveRecovery) await storage.setItem(BOOKMARK_SYNC_BACKUP_KEY, backup);
    const created: string[] = [];
    let deletingOriginals = false;
    try {
      if (!replace) {
        for (const { bar, root } of targets) await mergeTree(root, bar.children, created);
        return;
      }
      const staged: { root: BrowserNode; stagingId: string; childIds: string[] }[] = [];
      for (const { bar, root } of targets) {
        const staging = await browser.bookmarks.create({
          parentId: root.id,
          title: '__NiceTab_bookmark_sync_staging__',
        });
        created.push(staging.id);
        await createTree(staging.id, bar.children, created);
        staged.push({
          root,
          stagingId: staging.id,
          childIds: (await browser.bookmarks.getChildren(staging.id)).map(
            node => node.id,
          ),
        });
      }
      // Do not delete old nodes if any native move fails.
      for (const stage of staged)
        for (const id of stage.childIds)
          await browser.bookmarks.move(id, { parentId: stage.root.id });
      // Re-read policy state immediately before deletion. A protected subtree is retained intact.
      const latest = rootsFromTree(await browser.bookmarks.getTree());
      const removable = staged.flatMap(stage =>
        (stage.root.children || []).filter(node => {
          const current = latest
            .find(root => root.node.id === stage.root.id)
            ?.node.children?.find(child => child.id === node.id);
          return current && !protectedNode(current);
        }),
      );
      // Persist protection before the first destructive native call, including worker interruption.
      if (!preserveRecovery)
        await storage.setItem(BOOKMARK_SYNC_BACKUP_KEY, {
          ...backup,
          recoveryRequired: true,
        });
      deletingOriginals = true;
      for (const node of removable) {
        if (node.url !== undefined) await browser.bookmarks.remove(node.id);
        else await browser.bookmarks.removeTree(node.id);
      }
      for (const stage of staged) await browser.bookmarks.remove(stage.stagingId);
      if (!preserveRecovery) await storage.setItem(BOOKMARK_SYNC_BACKUP_KEY, backup);
    } catch (error) {
      // Before commit, only newly created nodes are removed; originals keep their IDs and positions.
      if (!deletingOriginals) await removeCreated(created).catch(() => {});
      throw error;
    }
  });
}

export async function importSyncedBookmarks(
  enabled: boolean,
  content: string | undefined,
  syncType: SyncType,
) {
  if (!content || !enabled || syncType.endsWith('push-force')) return;
  if (!(await captureBookmarkSnapshot(enabled))) return;
  await applyBookmarkSnapshot(
    parseBookmarkSnapshot(content),
    syncType.endsWith('pull-force'),
  );
}
