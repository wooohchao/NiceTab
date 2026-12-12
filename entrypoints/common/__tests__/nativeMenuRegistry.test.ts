import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import type { NativeMenu } from '../nativeContextMenus';
import { createNativeMenuRegistry } from '../nativeMenuRegistry';

const tree = (groups = ['A', 'B']): NativeMenu[] => [
  { id: 'recent', title: 'Recent', contexts: ['page'] },
  ...groups.flatMap<NativeMenu>(id => [
    { id, title: id, parentId: 'recent', contexts: ['page'] },
    { id: id + ':page', title: 'Send page', parentId: id, contexts: ['page'] },
  ]),
  { id: 'help', title: 'Help', contexts: ['page'] },
];

beforeEach(() => {
  fakeBrowser.reset();
  vi.spyOn(browser.runtime, 'lastError', 'get').mockReturnValue(undefined);
  vi.spyOn(browser.contextMenus, 'removeAll').mockResolvedValue(undefined);
  vi.spyOn(browser.contextMenus, 'remove').mockResolvedValue(undefined);
  vi.spyOn(browser.contextMenus, 'update').mockResolvedValue(undefined);
  vi.spyOn(browser.contextMenus, 'create').mockImplementation((properties, callback) => {
    callback?.();
    return properties.id!;
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  fakeBrowser.reset();
});

it('相同菜单不触碰浏览器，改名和禁用仅就地更新，恢复默认启用态', async () => {
  const apply = createNativeMenuRegistry();
  await apply(tree());
  vi.clearAllMocks();
  await apply(tree());
  expect(browser.contextMenus.removeAll).not.toHaveBeenCalled();
  expect(browser.contextMenus.create).not.toHaveBeenCalled();
  expect(browser.contextMenus.update).not.toHaveBeenCalled();
  const changed = tree().map(menu =>
    menu.id === 'A' ? { ...menu, title: 'Renamed', enabled: false } : menu,
  );
  await apply(changed);
  expect(browser.contextMenus.update).toHaveBeenCalledTimes(1);
  expect(browser.contextMenus.update).toHaveBeenCalledWith(
    'A',
    expect.objectContaining({ title: 'Renamed', enabled: false }),
  );
  await apply(tree());
  expect(browser.contextMenus.update).toHaveBeenLastCalledWith(
    'A',
    expect.objectContaining({ title: 'A', enabled: true }),
  );
  expect(browser.contextMenus.remove).not.toHaveBeenCalled();
});

it('最近组顺序改变只替换受影响分支，父菜单及其他顶层菜单保持身份', async () => {
  const apply = createNativeMenuRegistry();
  await apply(tree());
  vi.clearAllMocks();
  await apply(tree(['B', 'A', 'C']));
  expect(vi.mocked(browser.contextMenus.remove).mock.calls).toEqual([['A'], ['B']]);
  expect(
    vi.mocked(browser.contextMenus.create).mock.calls.map(([menu]) => menu.id),
  ).toEqual(['B', 'B:page', 'A', 'A:page', 'C', 'C:page']);
  expect(browser.contextMenus.removeAll).not.toHaveBeenCalled();
  vi.clearAllMocks();
  await apply(tree(['B', 'A']));
  expect(vi.mocked(browser.contextMenus.remove).mock.calls).toEqual([['C']]);
  expect(browser.contextMenus.create).not.toHaveBeenCalled();
  expect(browser.contextMenus.update).not.toHaveBeenCalled();
});

it('create回调报错不缓存为成功，下次刷新能重建完整树', async () => {
  const apply = createNativeMenuRegistry();
  let error: { message: string } | undefined = { message: 'create rejected' };
  vi.spyOn(browser.runtime, 'lastError', 'get').mockImplementation(() => error);
  await expect(apply(tree())).rejects.toThrow('create rejected');
  error = undefined;
  vi.clearAllMocks();
  await apply(tree());
  expect(browser.contextMenus.removeAll).toHaveBeenCalledTimes(1);
  expect(
    vi.mocked(browser.contextMenus.create).mock.calls.map(([menu]) => menu.id),
  ).toEqual(tree().map(menu => menu.id));
});

it('后台实例重启后复用会话菜单，不删除仍在展开的菜单', async () => {
  await createNativeMenuRegistry()(tree());
  const cached = await browser.storage.session.get('nativeMenuRegistry');
  // Chrome 会话存储返回的对象属性顺序可与传入顺序不同。
  await browser.storage.session.set({
    nativeMenuRegistry: (cached.nativeMenuRegistry as NativeMenu[]).map(menu =>
      Object.fromEntries(Object.entries(menu).sort()),
    ),
  });
  vi.clearAllMocks();
  await createNativeMenuRegistry()(tree());
  expect(browser.contextMenus.removeAll).not.toHaveBeenCalled();
  expect(browser.contextMenus.remove).not.toHaveBeenCalled();
  expect(browser.contextMenus.create).not.toHaveBeenCalled();
  expect(browser.contextMenus.update).not.toHaveBeenCalled();
});

it('后台实例重启后仍能就地更新改名，不重新注册全部菜单', async () => {
  await createNativeMenuRegistry()(tree());
  vi.clearAllMocks();
  await createNativeMenuRegistry()(
    tree().map(menu => (menu.id === 'A' ? { ...menu, title: 'New title' } : menu)),
  );
  expect(browser.contextMenus.update).toHaveBeenCalledWith(
    'A',
    expect.objectContaining({ title: 'New title' }),
  );
  expect(browser.contextMenus.removeAll).not.toHaveBeenCalled();
  expect(browser.contextMenus.create).not.toHaveBeenCalled();
});

it('部分注册失败清除会话定义，重启实例可以重建而非相信旧缓存', async () => {
  await createNativeMenuRegistry()(tree());
  vi.spyOn(browser.contextMenus, 'update').mockRejectedValueOnce(
    new Error('update rejected'),
  );
  await expect(
    createNativeMenuRegistry()(
      tree().map(menu => (menu.id === 'A' ? { ...menu, title: 'New title' } : menu)),
    ),
  ).rejects.toThrow('update rejected');
  vi.clearAllMocks();
  await createNativeMenuRegistry()(tree());
  expect(browser.contextMenus.removeAll).toHaveBeenCalledTimes(1);
  expect(browser.contextMenus.create).toHaveBeenCalledTimes(tree().length);
});

it('启用状态变化只传变化属性，不重新挂载最近分组及其子菜单', async () => {
  const apply = createNativeMenuRegistry();
  await apply(tree());
  vi.clearAllMocks();
  await apply(
    tree().map(menu => (menu.id === 'A:page' ? { ...menu, enabled: false } : menu)),
  );
  expect(browser.contextMenus.update).toHaveBeenCalledTimes(1);
  expect(browser.contextMenus.update).toHaveBeenCalledWith('A:page', { enabled: false });
  await apply(tree());
  expect(browser.contextMenus.update).toHaveBeenLastCalledWith('A:page', {
    enabled: true,
  });
  expect(browser.contextMenus.remove).not.toHaveBeenCalled();
  expect(browser.contextMenus.create).not.toHaveBeenCalled();
});
