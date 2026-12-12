import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  bookmarkPath,
  buildBookmarkModel,
  canEditBookmark,
  canMoveBookmark,
  createBookmark,
  getBookmarkModel,
  isBookmarkLocked,
  setBookmarkFolderLocked,
  BOOKMARK_LOCKS_KEY,
  BOOKMARK_STARS_KEY,
  setBookmarkFolderStarred,
  descendantCount,
  moveBookmark,
  removeBookmark,
  reorderBookmark,
  reorderBookmarkFolder,
  searchBookmarks,
  subscribeBookmarks,
  updateBookmark,
  type BookmarkNode,
} from '../bookmarkUtils';

const { api } = vi.hoisted(() => {
  const event = () => ({ addListener: vi.fn(), removeListener: vi.fn() });
  return {
    api: {
      bookmarks: {
        getTree: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        move: vi.fn(),
        remove: vi.fn(),
        removeTree: vi.fn(),
        onCreated: event(),
        onChanged: event(),
        onMoved: event(),
        onRemoved: event(),
        onChildrenReordered: event(),
      },
      storage: {
        local: { get: vi.fn().mockResolvedValue({}), set: vi.fn() },
        onChanged: event(),
      },
    },
  };
});
vi.mock('wxt/browser', () => ({ browser: api }));

function tree(): BookmarkNode[] {
  return [
    {
      id: '0',
      title: '',
      children: [
        {
          id: 'bar-local',
          title: '同名书签栏',
          parentId: '0',
          folderType: 'bookmarks-bar',
          syncing: false,
          children: [
            {
              id: 'a',
              title: 'Alpha',
              url: 'https://a.example',
              parentId: 'bar-local',
              index: 0,
            },
            {
              id: 'b',
              title: 'Beta',
              url: 'https://b.example',
              parentId: 'bar-local',
              index: 1,
            },
            {
              id: 'folder',
              title: 'Folder',
              parentId: 'bar-local',
              index: 2,
              children: [
                {
                  id: 'sub',
                  title: 'Nested',
                  parentId: 'folder',
                  children: [
                    {
                      id: 'nested',
                      title: 'Nested bookmark',
                      url: 'https://nested.example',
                      parentId: 'sub',
                    },
                  ],
                },
              ],
            },
            {
              id: 'managed',
              title: 'Policy',
              parentId: 'bar-local',
              unmodifiable: 'managed',
              children: [
                {
                  id: 'managed-child',
                  title: 'Managed child',
                  parentId: 'managed',
                  url: 'https://managed.example',
                },
              ],
            },
          ],
        },
        {
          id: 'bar-account',
          title: '同名书签栏',
          parentId: '0',
          folderType: 'bookmarks-bar',
          syncing: true,
          children: [],
        },
        {
          id: 'other',
          title: '同名书签栏',
          parentId: '0',
          folderType: 'other',
          children: [
            {
              id: 'outside',
              parentId: 'other',
              title: 'Alpha outside',
              url: 'https://a.example/outside',
            },
          ],
        },
      ],
    },
  ];
}

beforeEach(() => {
  vi.clearAllMocks();
  api.bookmarks.move.mockReset();
  api.storage.local.get.mockResolvedValue({});
  api.bookmarks.getTree.mockImplementation(async () => tree());
});

describe('原生书签栏数据边界', () => {
  it('按folderType识别多个来源，搜索只包含书签栏，保留树内顺序', () => {
    const model = buildBookmarkModel(tree());
    expect(model.roots.map(root => root.id)).toEqual(['bar-local', 'bar-account']);
    expect([...model.nodes.keys()]).not.toContain('outside');
    expect(searchBookmarks(model, 'ALPHA').map(node => node.id)).toEqual(['a']);
    expect(searchBookmarks(model, 'nested.example').map(node => node.id)).toEqual([
      'nested',
    ]);
    expect(bookmarkPath(model, 'nested').map(node => node.id)).toEqual([
      'bar-local',
      'folder',
      'sub',
      'nested',
    ]);
  });

  it('不按同名标题或历史根ID猜测书签栏', () => {
    expect(
      buildBookmarkModel([{ id: '1', title: 'Bookmarks bar', children: [] }]).roots,
    ).toEqual([]);
  });

  it('只调用原生创建编辑API，书签和目录各保留数据类型，不写NiceTab存储', async () => {
    await createBookmark('folder', 'New', 'https://new.example');
    await createBookmark('folder', 'New folder');
    await updateBookmark('a', 'Renamed', 'https://changed.example');
    await updateBookmark('folder', 'Renamed folder');
    expect(api.bookmarks.create.mock.calls).toEqual([
      [{ parentId: 'folder', title: 'New', url: 'https://new.example' }],
      [{ parentId: 'folder', title: 'New folder' }],
    ]);
    expect(api.bookmarks.update.mock.calls).toEqual([
      ['a', { title: 'Renamed', url: 'https://changed.example' }],
      ['folder', { title: 'Renamed folder' }],
    ]);
    expect(api.storage.local.set).not.toHaveBeenCalled();
  });

  it('拒绝特殊根、managed及其未标注后代的修改', async () => {
    const model = buildBookmarkModel(tree());
    expect(canEditBookmark(model, model.roots[0])).toBe(false);
    await expect(updateBookmark('bar-local', 'renamed')).rejects.toThrow(
      'bookmarks.readOnly',
    );
    await expect(
      updateBookmark('managed-child', 'renamed', 'https://new.example'),
    ).rejects.toThrow('bookmarks.readOnly');
    await expect(createBookmark('managed', 'new folder')).rejects.toThrow(
      'bookmarks.readOnly',
    );
    await expect(removeBookmark('managed', 1)).rejects.toThrow('bookmarks.readOnly');
    expect(api.bookmarks.create).not.toHaveBeenCalled();
    expect(api.bookmarks.update).not.toHaveBeenCalled();
    expect(api.bookmarks.removeTree).not.toHaveBeenCalled();
  });

  it('拒绝循环移动、managed目标和书签栏以外目标', async () => {
    const model = buildBookmarkModel(tree());
    expect(canMoveBookmark(model, model.nodes.get('folder')!, 'sub')).toBe(false);
    for (const target of ['folder', 'sub', 'managed', 'other']) {
      await expect(moveBookmark('folder', target)).rejects.toThrow(
        'bookmarks.invalidMove',
      );
    }
    await expect(createBookmark('other', 'New')).rejects.toThrow('bookmarks.unavailable');
    await expect(updateBookmark('outside', 'New', 'https://a.example')).rejects.toThrow(
      'bookmarks.unavailable',
    );
    expect(api.bookmarks.move).not.toHaveBeenCalled();
  });

  it('移动按ID跨本地和账号书签栏，不按名称选择目标', async () => {
    await moveBookmark('a', 'bar-account');
    expect(api.bookmarks.move).toHaveBeenCalledWith('a', { parentId: 'bar-account' });
  });

  it('拖放传递原生兄弟索引，同组前移后移与跨组定位不会按可见书签序号写入', async () => {
    await moveBookmark('a', 'bar-local', 3);
    expect(api.bookmarks.move).toHaveBeenLastCalledWith('a', {
      parentId: 'bar-local',
      index: 3,
    });
    await moveBookmark('b', 'bar-local', 0);
    expect(api.bookmarks.move).toHaveBeenLastCalledWith('b', {
      parentId: 'bar-local',
      index: 0,
    });
    await moveBookmark('a', 'bar-account', 0);
    expect(api.bookmarks.move).toHaveBeenLastCalledWith('a', {
      parentId: 'bar-account',
      index: 0,
    });
  });

  it('文件夹排序按原生同级位置前插或后插，计入中间的普通书签', async () => {
    const data = tree();
    data[0].children![0].children!.unshift({
      id: 'first',
      title: 'First',
      parentId: 'bar-local',
      children: [],
    });
    api.bookmarks.getTree.mockResolvedValue(data);
    await reorderBookmarkFolder('first', 'folder', true);
    expect(api.bookmarks.move).toHaveBeenLastCalledWith('first', {
      parentId: 'bar-local',
      index: 4,
    });
    await reorderBookmarkFolder('folder', 'first', false);
    expect(api.bookmarks.move).toHaveBeenLastCalledWith('folder', {
      parentId: 'bar-local',
      index: 0,
    });
  });

  it('文件夹排序拒绝跨级、只读、锁定和含锁定子目录的来源', async () => {
    await expect(reorderBookmarkFolder('sub', 'folder', false)).rejects.toThrow(
      'bookmarks.invalidMove',
    );
    await expect(reorderBookmarkFolder('managed', 'folder', true)).rejects.toThrow(
      'bookmarks.readOnly',
    );
    api.storage.local.get.mockResolvedValue({ [BOOKMARK_LOCKS_KEY]: ['sub'] });
    await expect(reorderBookmarkFolder('folder', 'managed', true)).rejects.toThrow(
      'bookmarks.invalidMove',
    );
    api.storage.local.get.mockResolvedValue({ [BOOKMARK_LOCKS_KEY]: ['folder'] });
    await expect(reorderBookmarkFolder('folder', 'managed', true)).rejects.toThrow(
      'bookmarks.locked',
    );
    expect(api.bookmarks.move).not.toHaveBeenCalled();
  });

  it('指定落点也不能绕过目标锁定和策略只读权限', async () => {
    api.storage.local.get.mockResolvedValue({ [BOOKMARK_LOCKS_KEY]: ['folder'] });
    await expect(moveBookmark('a', 'folder', 0)).rejects.toThrow('bookmarks.invalidMove');
    await expect(moveBookmark('a', 'managed', 0)).rejects.toThrow(
      'bookmarks.invalidMove',
    );
    expect(api.bookmarks.move).not.toHaveBeenCalled();
  });

  it('上下移动得到正确完整顺序，支持移到末尾，边界不写入', async () => {
    const source = tree();
    api.bookmarks.getTree.mockImplementation(async () => source);
    const siblings = source[0].children![0].children!;
    api.bookmarks.move.mockImplementation(
      async (id: string, target: { index: number }) => {
        const oldIndex = siblings.findIndex(node => node.id === id);
        const [node] = siblings.splice(oldIndex, 1);
        const insertIndex = target.index > oldIndex ? target.index - 1 : target.index;
        siblings.splice(insertIndex, 0, node);
        return node;
      },
    );
    await reorderBookmark('a', -1);
    expect(api.bookmarks.move).not.toHaveBeenCalled();
    await reorderBookmark('b', 1);
    expect(siblings.map(node => node.id)).toEqual(['a', 'folder', 'b', 'managed']);
    await reorderBookmark('b', 1);
    expect(siblings.map(node => node.id)).toEqual(['a', 'folder', 'managed', 'b']);
    await reorderBookmark('b', 1);
    expect(api.bookmarks.move).toHaveBeenCalledTimes(2);
    await reorderBookmark('b', -1);
    expect(siblings.map(node => node.id)).toEqual(['a', 'folder', 'b', 'managed']);
  });

  it('分别删除书签和文件夹；内容数量变化要求重新确认', async () => {
    expect(descendantCount(buildBookmarkModel(tree()).nodes.get('folder')!)).toBe(2);
    await expect(removeBookmark('folder', 1)).rejects.toThrow('bookmarks.changed');
    expect(api.bookmarks.removeTree).not.toHaveBeenCalled();
    await removeBookmark('a', 0);
    await removeBookmark('folder', 2);
    expect(api.bookmarks.remove).toHaveBeenCalledWith('a');
    expect(api.bookmarks.removeTree).toHaveBeenCalledWith('folder');
  });

  it.each(['chrome://settings', 'file:///tmp/example.html', 'javascript:void(0)'])(
    '编辑现有%s书签名时保留网址协议',
    async url => {
      const source = tree();
      source[0].children![0].children![0].url = url;
      api.bookmarks.getTree.mockResolvedValue(source);
      await updateBookmark('a', 'Renamed only', url);
      expect(api.bookmarks.update).toHaveBeenCalledWith('a', {
        title: 'Renamed only',
        url,
      });
    },
  );

  it('输入无效网址不调用原生写入', async () => {
    await expect(createBookmark('folder', 'Bad', 'not a url')).rejects.toThrow(
      'bookmarks.invalidUrl',
    );
    await expect(updateBookmark('a', 'Bad', '')).rejects.toThrow('bookmarks.invalidUrl');
    expect(api.bookmarks.create).not.toHaveBeenCalled();
    expect(api.bookmarks.update).not.toHaveBeenCalled();
  });

  it('订阅全部外部变化并完整清理', () => {
    const changed = vi.fn();
    const stop = subscribeBookmarks(changed);
    const events = [
      api.bookmarks.onCreated,
      api.bookmarks.onChanged,
      api.bookmarks.onMoved,
      api.bookmarks.onRemoved,
      api.bookmarks.onChildrenReordered,
    ];
    for (const event of events) {
      expect(event.addListener).toHaveBeenCalledWith(changed);
      event.addListener.mock.calls[0][0]();
    }
    expect(changed).toHaveBeenCalledTimes(5);
    stop();
    for (const event of events)
      expect(event.removeListener).toHaveBeenCalledWith(changed);
  });
});

describe('本机书签文件夹锁', () => {
  it('锁定来自稳定folder ID且传递到后代，不影响同名其他书签栏', async () => {
    api.storage.local.get.mockResolvedValue({ [BOOKMARK_LOCKS_KEY]: ['folder'] });
    const model = await getBookmarkModel();
    expect(model.readOnly.has('nested')).toBe(false);
    expect(isBookmarkLocked(model, 'nested')).toBe(true);
    expect(isBookmarkLocked(model, 'bar-account')).toBe(false);
    await expect(createBookmark('sub', 'Blocked', 'https://new.example')).rejects.toThrow(
      'bookmarks.locked',
    );
    await expect(
      updateBookmark('nested', 'Blocked', 'https://new.example'),
    ).rejects.toThrow('bookmarks.locked');
    await expect(moveBookmark('nested', 'bar-account')).rejects.toThrow(
      'bookmarks.locked',
    );
    await expect(reorderBookmark('folder', 1)).rejects.toThrow('bookmarks.locked');
    await expect(removeBookmark('folder', 2)).rejects.toThrow('bookmarks.locked');
    expect(api.bookmarks.create).not.toHaveBeenCalled();
    expect(api.bookmarks.update).not.toHaveBeenCalled();
    expect(api.bookmarks.move).not.toHaveBeenCalled();
    expect(api.bookmarks.removeTree).not.toHaveBeenCalled();
  });

  it('不能通过移动到锁定目录或删除其未锁祖先绕开保护', async () => {
    api.storage.local.get.mockResolvedValue({ [BOOKMARK_LOCKS_KEY]: ['sub'] });
    await expect(moveBookmark('a', 'sub')).rejects.toThrow('bookmarks.invalidMove');
    await expect(moveBookmark('folder', 'bar-account')).rejects.toThrow(
      'bookmarks.invalidMove',
    );
    await expect(removeBookmark('folder', 2)).rejects.toThrow('bookmarks.locked');
    expect(api.bookmarks.move).not.toHaveBeenCalled();
    expect(api.bookmarks.removeTree).not.toHaveBeenCalled();
  });

  it('仅修改本机锁状态，可解自身锁但不能解上级锁或管理策略', async () => {
    await setBookmarkFolderLocked('folder', true);
    expect(api.storage.local.set).toHaveBeenLastCalledWith({
      [BOOKMARK_LOCKS_KEY]: ['folder'],
    });
    api.storage.local.get.mockResolvedValue({ [BOOKMARK_LOCKS_KEY]: ['folder'] });
    await setBookmarkFolderLocked('folder', false);
    expect(api.storage.local.set).toHaveBeenLastCalledWith({ [BOOKMARK_LOCKS_KEY]: [] });
    await expect(setBookmarkFolderLocked('sub', false)).rejects.toThrow(
      'bookmarks.inheritedLock',
    );
    await expect(setBookmarkFolderLocked('managed', false)).rejects.toThrow(
      'bookmarks.inheritedLock',
    );
    expect(api.bookmarks.update).not.toHaveBeenCalled();
  });

  it('书签星标独立保存在扩展内，重新加载和取消均不改原生顺序', async () => {
    const saved = { [BOOKMARK_LOCKS_KEY]: ['folder'], [BOOKMARK_STARS_KEY]: ['sub'] };
    api.storage.local.get.mockResolvedValue(saved);
    await setBookmarkFolderStarred('folder', true);
    expect(api.storage.local.set).toHaveBeenLastCalledWith({
      [BOOKMARK_STARS_KEY]: ['sub', 'folder'],
    });
    api.storage.local.get.mockResolvedValue({
      ...saved,
      ...api.storage.local.set.mock.lastCall![0],
    });
    const model = await getBookmarkModel();
    expect(model.starred.has('folder')).toBe(true);
    expect(model.ownLocks.has('folder')).toBe(true);
    await setBookmarkFolderStarred('folder', false);
    expect(api.storage.local.set).toHaveBeenLastCalledWith({
      [BOOKMARK_STARS_KEY]: ['sub'],
    });
    expect(api.bookmarks.move).not.toHaveBeenCalled();
    expect(api.bookmarks.update).not.toHaveBeenCalled();
  });

  it('本机锁或星标变更会刷新，其他存储变化不会误刷新书签树', () => {
    const changed = vi.fn();
    const unsubscribe = subscribeBookmarks(changed);
    const callback = api.storage.onChanged.addListener.mock.calls[0][0];
    callback({ unrelated: {} }, 'local');
    expect(changed).not.toHaveBeenCalled();
    callback({ [BOOKMARK_LOCKS_KEY]: { newValue: ['folder'] } }, 'local');
    expect(changed).toHaveBeenCalledTimes(1);
    callback({ [BOOKMARK_STARS_KEY]: { newValue: ['folder'] } }, 'local');
    expect(changed).toHaveBeenCalledTimes(2);
    unsubscribe();
    expect(api.storage.onChanged.removeListener).toHaveBeenCalledWith(callback);
  });
});
