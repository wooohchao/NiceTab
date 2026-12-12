import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import {
  applyBookmarkSnapshot,
  captureBookmarkSnapshot,
  importSyncedBookmarks,
  parseBookmarkSnapshot,
  BOOKMARK_SYNC_BACKUP_KEY,
  type BookmarkSyncNode,
  type BookmarkSyncSnapshot,
} from '../bookmarkSync';

const memory = vi.hoisted(() => new Map<string, unknown>());
vi.mock('wxt/storage', () => ({
  storage: {
    getItem: vi.fn(async (key: string) => memory.get(key)),
    setItem: vi.fn(async (key: string, value: unknown) => {
      memory.set(key, structuredClone(value));
    }),
  },
}));

type Node = {
  id: string;
  title: string;
  url?: string;
  children?: Node[];
  parentId?: string;
  folderType?: string;
  syncing?: boolean;
  unmodifiable?: string;
};
const link = (title: string, url = `https://${title || 'empty'}.test/`) => ({
  title,
  url,
});
let tree: Node[];
let nextId: number;
function find(id: string, nodes = tree): Node | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const child = find(id, node.children || []);
    if (child) return child;
  }
}
function children() {
  return find('bar')!.children!;
}
function snapshot(nodes: BookmarkSyncNode[]): BookmarkSyncSnapshot {
  return { bars: [{ kind: 'local', ordinal: 0, children: nodes }] };
}
beforeEach(() => {
  fakeBrowser.reset();
  memory.clear();
  nextId = 10;
  tree = [
    {
      id: '0',
      title: '',
      children: [
        {
          id: 'bar',
          title: 'Bookmarks',
          folderType: 'bookmarks-bar',
          syncing: false,
          children: [{ id: 'old', parentId: 'bar', ...link('old') }],
        },
      ],
    },
  ];
  vi.spyOn(fakeBrowser.permissions, 'contains').mockResolvedValue(true);
  vi.spyOn(fakeBrowser.bookmarks, 'getTree').mockImplementation(
    async () => structuredClone(tree) as any,
  );
  vi.spyOn(fakeBrowser.bookmarks, 'get').mockImplementation(async id => {
    const node = find(String(id));
    if (!node) throw Error('missing');
    return [structuredClone(node)] as any;
  });
  vi.spyOn(fakeBrowser.bookmarks, 'getChildren').mockImplementation(
    async id => structuredClone(find(id)?.children || []) as any,
  );
  vi.spyOn(fakeBrowser.bookmarks, 'create').mockImplementation(async details => {
    const parent = find(details.parentId!);
    if (!parent) throw Error('missing parent');
    const node: Node = {
      id: String(nextId++),
      parentId: parent.id,
      title: details.title || '',
      ...(details.url !== undefined ? { url: details.url } : { children: [] }),
    };
    parent.children!.push(node);
    return structuredClone(node) as any;
  });
  vi.spyOn(fakeBrowser.bookmarks, 'move').mockImplementation(async (id, destination) => {
    const node = find(id)!;
    const parent = find(node.parentId!)!;
    parent.children = parent.children!.filter(child => child.id !== id);
    const target = find(destination.parentId!)!;
    node.parentId = target.id;
    target.children!.push(node);
    return structuredClone(node) as any;
  });
  const remove = async (id: string) => {
    const node = find(id);
    if (!node) throw Error('missing');
    const parent = find(node.parentId!)!;
    parent.children = parent.children!.filter(child => child.id !== id);
  };
  vi.spyOn(fakeBrowser.bookmarks, 'remove').mockImplementation(remove);
  vi.spyOn(fakeBrowser.bookmarks, 'removeTree').mockImplementation(remove);
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('native bookmark sync', () => {
  it('does not touch bookmarks when disabled or permission is missing', async () => {
    expect(await captureBookmarkSnapshot(false)).toBeUndefined();
    vi.mocked(fakeBrowser.permissions.contains).mockResolvedValue(false);
    expect(await captureBookmarkSnapshot(true)).toBeUndefined();
    await importSyncedBookmarks(true, JSON.stringify(snapshot([])), 'manual-pull-force');
    expect(fakeBrowser.bookmarks.getTree).not.toHaveBeenCalled();
    expect(fakeBrowser.bookmarks.create).not.toHaveBeenCalled();
  });
  it('missing legacy remote file skips without replacing local data or backup', async () => {
    await importSyncedBookmarks(true, undefined, 'manual-pull-force');
    expect(children().map(n => n.id)).toEqual(['old']);
    expect(memory.size).toBe(0);
  });
  it('captures empty titles, exact spaces, URLs and duplicate folders in order without local IDs', async () => {
    children().push(
      { id: 'empty', title: '', url: 'javascript:alert(1)' },
      { id: 'f1', title: ' same ', children: [] },
      { id: 'f2', title: ' same ', children: [] },
    );
    const value = await captureBookmarkSnapshot(true);
    expect(value).toEqual(
      snapshot([
        link('old'),
        { title: '', url: 'javascript:alert(1)' },
        { title: ' same ', children: [] },
        { title: ' same ', children: [] },
      ]),
    );
    expect(JSON.stringify(value)).not.toContain('"id"');
  });
  it('matches multiple local/account bars by kind and occurrence, never by title', async () => {
    tree[0].children!.push(
      {
        id: 'account',
        title: 'Bookmarks',
        folderType: 'bookmarks-bar',
        syncing: true,
        children: [],
      },
      {
        id: 'local2',
        title: 'Bookmarks',
        folderType: 'bookmarks-bar',
        syncing: false,
        children: [],
      },
    );
    await applyBookmarkSnapshot(
      {
        bars: [
          { kind: 'account', ordinal: 0, children: [link('account')] },
          { kind: 'local', ordinal: 1, children: [link('local2')] },
        ],
      },
      false,
    );
    expect(children().map(n => n.id)).toEqual(['old']);
    expect(find('account')!.children!.map(n => n.title)).toEqual(['account']);
    expect(find('local2')!.children!.map(n => n.title)).toEqual(['local2']);
  });
  it('unmatched root or malformed payload stops before any native writes', async () => {
    await expect(
      applyBookmarkSnapshot(
        { bars: [{ kind: 'account', ordinal: 0, children: [] }] },
        true,
      ),
    ).rejects.toThrow('unmatchedBar');
    expect(() =>
      parseBookmarkSnapshot(
        '{"bars":[{"kind":"local","ordinal":0,"children":[{"title":"bad","url":"not a url"}]}]}',
      ),
    ).toThrow('invalid');
    expect(() =>
      parseBookmarkSnapshot(
        JSON.stringify({ bars: [...snapshot([]).bars, ...snapshot([]).bars] }),
      ),
    ).toThrow('invalid');
    expect(fakeBrowser.bookmarks.create).not.toHaveBeenCalled();
    expect(fakeBrowser.bookmarks.removeTree).not.toHaveBeenCalled();
  });
  it('merge preserves local order and duplicate multiplicity; same-name folders pair by occurrence', async () => {
    children().push(
      {
        id: 'f1',
        parentId: 'bar',
        title: 'same',
        children: [{ id: 'a', parentId: 'f1', ...link('a') }],
      },
      {
        id: 'f2',
        parentId: 'bar',
        title: 'same',
        children: [{ id: 'b', parentId: 'f2', ...link('b') }],
      },
    );
    const remote: BookmarkSyncNode[] = [
      link('old'),
      link('old'),
      { title: 'same', children: [link('x')] },
      { title: 'same', children: [link('y')] },
    ];
    await applyBookmarkSnapshot(snapshot(remote), false);
    expect(children().map(n => n.title)).toEqual(['old', 'same', 'same', 'old']);
    expect(find('f1')!.children!.map(n => n.title)).toEqual(['a', 'x']);
    expect(find('f2')!.children!.map(n => n.title)).toEqual(['b', 'y']);
    expect(fakeBrowser.bookmarks.remove).not.toHaveBeenCalled();
  });
  it('overwrite writes a durable backup and promotes complete tree before removing originals', async () => {
    await applyBookmarkSnapshot(
      snapshot([
        { title: 'folder', children: [{ title: '', url: 'file:///tmp/test' }] },
        link('last'),
      ]),
      true,
    );
    expect(memory.get(BOOKMARK_SYNC_BACKUP_KEY)).toMatchObject({
      snapshot: snapshot([link('old')]),
    });
    expect(children().map(n => n.title)).toEqual(['folder', 'last']);
    expect(children()[0].children!.map(n => [n.title, n.url])).toEqual([
      ['', 'file:///tmp/test'],
    ]);
    expect(
      vi.mocked(fakeBrowser.bookmarks.move).mock.invocationCallOrder.at(-1)!,
    ).toBeLessThan(vi.mocked(fakeBrowser.bookmarks.remove).mock.invocationCallOrder[0]);
  });
  it.each(['create', 'move'] as const)(
    '%s failure retains original IDs and positions and removes staging data',
    async api => {
      vi.mocked(fakeBrowser.bookmarks[api]).mockRejectedValueOnce(
        Error('native failure'),
      );
      await expect(applyBookmarkSnapshot(snapshot([link('new')]), true)).rejects.toThrow(
        'native failure',
      );
      expect(children()).toEqual([{ id: 'old', parentId: 'bar', ...link('old') }]);
      expect(memory.get(BOOKMARK_SYNC_BACKUP_KEY)).toMatchObject({
        snapshot: snapshot([link('old')]),
      });
    },
  );
  it('backup storage failure prevents all writes', async () => {
    vi.mocked(storage.setItem).mockRejectedValueOnce(Error('disk full'));
    await expect(applyBookmarkSnapshot(snapshot([link('new')]), true)).rejects.toThrow(
      'disk full',
    );
    expect(children().map(n => n.id)).toEqual(['old']);
    expect(fakeBrowser.bookmarks.create).not.toHaveBeenCalled();
  });
  it('managed subtree and special roots are retained intact', async () => {
    const protectedFolder: Node = {
      id: 'protected',
      parentId: 'bar',
      title: 'policy',
      children: [
        {
          id: 'managed',
          title: 'managed',
          url: 'https://managed.test/',
          unmodifiable: 'managed',
        },
      ],
    };
    children().push(protectedFolder);
    await applyBookmarkSnapshot(snapshot([link('new')]), true);
    expect(children()).toEqual([
      protectedFolder,
      expect.objectContaining({ title: 'new' }),
    ]);
    expect(fakeBrowser.bookmarks.remove).not.toHaveBeenCalledWith('bar');
    expect(fakeBrowser.bookmarks.removeTree).not.toHaveBeenCalledWith('protected');
  });
  it('final deletion failure retains the full new tree and original backup for recovery', async () => {
    vi.mocked(fakeBrowser.bookmarks.remove).mockRejectedValueOnce(Error('delete failed'));
    await expect(applyBookmarkSnapshot(snapshot([link('new')]), true)).rejects.toThrow(
      'delete failed',
    );
    expect(children().some(n => n.title === 'old')).toBe(true);
    expect(children().some(n => n.title === 'new')).toBe(true);
    expect(memory.get(BOOKMARK_SYNC_BACKUP_KEY)).toMatchObject({
      snapshot: snapshot([link('old')]),
    });
  });
  it('partial deletion then another sync preserves the only recovery copy until explicitly released', async () => {
    children().push({ id: 'second', parentId: 'bar', ...link('second') });
    const originalRemove = vi
      .mocked(fakeBrowser.bookmarks.remove)
      .getMockImplementation()!;
    vi.mocked(fakeBrowser.bookmarks.remove).mockImplementation(async id => {
      if (id === 'second') throw Error('second delete failed');
      await originalRemove(id);
    });
    await expect(applyBookmarkSnapshot(snapshot([link('new')]), true)).rejects.toThrow(
      'second delete failed',
    );
    expect(children().some(n => n.id === 'old')).toBe(false);
    const recovery = memory.get(BOOKMARK_SYNC_BACKUP_KEY);
    expect(recovery).toMatchObject({
      recoveryRequired: true,
      snapshot: snapshot([link('old'), link('second')]),
    });
    vi.mocked(fakeBrowser.bookmarks.remove).mockImplementation(originalRemove);
    await applyBookmarkSnapshot(snapshot([link('new'), link('next')]), false);
    expect(memory.get(BOOKMARK_SYNC_BACKUP_KEY)).toEqual(recovery);
    await expect(applyBookmarkSnapshot(snapshot([link('later')]), true)).rejects.toThrow(
      'recoveryProtected',
    );
    expect(memory.get(BOOKMARK_SYNC_BACKUP_KEY)).toEqual(recovery);
  });
});

it.each([false, true])(
  '本机文件夹锁阻止拉取写入（replace=%s），不改原生树或恢复备份',
  async replace => {
    children().push({
      id: 'locked-folder',
      parentId: 'bar',
      title: 'Protected',
      children: [],
    });
    await fakeBrowser.storage.local.set({ bookmarkFolderLocks: ['locked-folder'] });
    const before = structuredClone(tree);
    await expect(
      applyBookmarkSnapshot(snapshot([link('incoming')]), replace),
    ).rejects.toThrow('sync.bookmarks.lockedFolders');
    expect(tree).toEqual(before);
    expect(fakeBrowser.bookmarks.create).not.toHaveBeenCalled();
    expect(fakeBrowser.bookmarks.remove).not.toHaveBeenCalled();
    expect(fakeBrowser.bookmarks.removeTree).not.toHaveBeenCalled();
    expect(memory.has(BOOKMARK_SYNC_BACKUP_KEY)).toBe(false);
  },
);
