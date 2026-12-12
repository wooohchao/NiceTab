// @vitest-environment happy-dom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import useBookmarks from '../useBookmarks';

const { api, event } = vi.hoisted(() => {
  const event = () => {
    const callbacks = new Set<() => void>();
    return {
      addListener: vi.fn((callback: () => void) => callbacks.add(callback)),
      removeListener: vi.fn((callback: () => void) => callbacks.delete(callback)),
      trigger: () => callbacks.forEach(callback => callback()),
    };
  };
  return {
    event,
    api: {
      permissions: {
        contains: vi.fn(),
        request: vi.fn(),
        onAdded: event(),
        onRemoved: event(),
      },
      storage: { local: { get: vi.fn().mockResolvedValue({}) }, onChanged: event() },
      bookmarks: {
        getTree: vi.fn(),
        onCreated: event(),
        onChanged: event(),
        onMoved: event(),
        onRemoved: event(),
        onChildrenReordered: event(),
      },
    },
  };
});
vi.mock('wxt/browser', () => ({ browser: api }));

const tree = [
  {
    id: '0',
    title: '',
    children: [
      { id: 'bar', title: 'Bookmarks bar', folderType: 'bookmarks-bar', children: [] },
    ],
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  api.permissions.contains.mockResolvedValue(false);
  api.permissions.request.mockResolvedValue(false);
  api.bookmarks.getTree.mockResolvedValue(tree);
});
afterEach(cleanup);

it('未授权不读取书签；拒绝后可重试且request在点击调用栈立即发生', async () => {
  const { result } = renderHook(useBookmarks);
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(api.bookmarks.getTree).not.toHaveBeenCalled();
  let pending: Promise<void>;
  act(() => {
    pending = result.current.enable();
    expect(api.permissions.request).toHaveBeenCalledWith({ permissions: ['bookmarks'] });
  });
  await act(async () => {
    await pending;
  });
  expect(result.current.authorized).toBe(false);
  expect(result.current.error).toBe('bookmarks.permissionDenied');
  api.permissions.request.mockImplementation(async () => {
    api.permissions.contains.mockResolvedValue(true);
    return true;
  });
  await act(async () => {
    await result.current.enable();
  });
  expect(result.current.authorized).toBe(true);
  expect(result.current.model?.roots.map(root => root.id)).toEqual(['bar']);
  expect(result.current.error).toBe('');
});

it('已授权直接加载，外部创建改名移动删除及排序会刷新并卸载监听器', async () => {
  api.permissions.contains.mockResolvedValue(true);
  const { result, unmount } = renderHook(useBookmarks);
  await waitFor(() => expect(result.current.model?.roots).toHaveLength(1));
  const events = [
    api.bookmarks.onCreated,
    api.bookmarks.onChanged,
    api.bookmarks.onMoved,
    api.bookmarks.onRemoved,
    api.bookmarks.onChildrenReordered,
  ];
  for (const changed of events) {
    const count = api.bookmarks.getTree.mock.calls.length;
    await act(async () => changed.trigger());
    expect(api.bookmarks.getTree.mock.calls.length).toBe(count + 1);
  }
  expect(api.permissions.request).not.toHaveBeenCalled();
  unmount();
  for (const changed of events)
    expect(changed.removeListener).toHaveBeenCalledWith(
      changed.addListener.mock.calls[0][0],
    );
  expect(api.permissions.onRemoved.removeListener).toHaveBeenCalled();
});

it('权限撤销后清空书签并取消监听，保留重新启用入口', async () => {
  api.permissions.contains.mockResolvedValue(true);
  const { result } = renderHook(useBookmarks);
  await waitFor(() => expect(result.current.authorized).toBe(true));
  api.permissions.contains.mockResolvedValue(false);
  await act(async () => api.permissions.onRemoved.trigger());
  expect(result.current.authorized).toBe(false);
  expect(result.current.model).toBeNull();
  expect(api.bookmarks.onCreated.removeListener).toHaveBeenCalled();
});

it('原生读取失败显示错误且可刷新恢复', async () => {
  api.permissions.contains.mockResolvedValue(true);
  api.bookmarks.getTree.mockRejectedValueOnce(new Error('native failure'));
  const { result } = renderHook(useBookmarks);
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.error).toBe('native failure');
  await act(async () => {
    await result.current.reload();
  });
  expect(result.current.error).toBe('');
  expect(result.current.model?.roots).toHaveLength(1);
});
