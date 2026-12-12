import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import type { Tabs } from 'wxt/browser';
import type { TagItem } from '~/entrypoints/types';
import { initTabListWrite } from '~/entrypoints/background/tabListWrite';
import contextMenusRegister, {
  getMenus,
  getNativeMenus,
  strategyHandler,
  handleContextMenusUpdate,
} from '../contextMenus';
import { recordNativeGroupSource, SAVE_TO_SOURCE_GROUP } from '../nativeGroupSource';
import { tabListUtils } from '../storage';
import tabUtils from '../tabs';

const page: Tabs.Tab = {
  id: 30,
  windowId: 1,
  index: 1,
  groupId: 42,
  url: 'https://b.test/',
  title: 'B',
  active: true,
  highlighted: true,
  pinned: false,
  incognito: false,
};
beforeEach(async () => {
  fakeBrowser.reset();
  vi.spyOn(browser.runtime, 'lastError', 'get').mockReturnValue(undefined);
  vi.spyOn(browser.runtime.onConnect, 'addListener').mockImplementation(() => {});
  vi.stubGlobal('navigator', { language: 'zh-CN' });
  tabListUtils.requestWrite = initTabListWrite(request =>
    tabListUtils.applyTabListWrite(request),
  );
  await browser.storage.local.set({
    settings: {
      language: 'zh-CN',
      showSendTargetModal: true,
      contextMenuConfig: [{ menuId: 'action:sendCurrentTab', display: true }],
    },
    tabList: [
      {
        tagId: '0',
        tagName: 'Staging Area',
        static: true,
        createTime: '',
        groupList: [
          {
            groupId: 'a',
            groupName: 'A',
            createTime: '',
            tabList: [{ tabId: 'old', url: 'https://a.test/' }],
          },
        ],
      },
    ],
  });
  vi.spyOn(browser.commands, 'getAll').mockResolvedValue([]);
  vi.spyOn(browser.tabs, 'get').mockResolvedValue(page);
  vi.spyOn(browser.windows, 'getCurrent').mockResolvedValue({
    id: 1,
    focused: true,
    incognito: false,
    alwaysOnTop: false,
  });
  vi.spyOn(browser.tabs, 'query').mockImplementation(async query =>
    query.url ? [] : [page],
  );
});
afterEach(() => {
  handleContextMenusUpdate.cancel();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  fakeBrowser.reset();
});

it('旧版菜单配置仍显示新菜单，标题包含准确来源名称，原发送菜单保留', async () => {
  await recordNativeGroupSource(42, 'a');
  const menus = await getMenus();
  expect(menus.map(menu => [menu.id, menu.title, menu.enabled])).toEqual([
    [SAVE_TO_SOURCE_GROUP, '保存到 woootab：A', true],
    ['action:sendCurrentTab', '发送当前标签页', true],
  ]);
});

it('无来源与来源删除时显示禁用菜单，不按名称补找', async () => {
  expect((await getMenus())[0]).toMatchObject({
    id: SAVE_TO_SOURCE_GROUP,
    title: '保存到 woootab（无可用原分组）',
    enabled: false,
  });
  await recordNativeGroupSource(42, 'deleted-id');
  expect((await getMenus())[0].enabled).toBe(false);
});

it('保存菜单绕过选择弹窗及发送/关闭流程', async () => {
  await recordNativeGroupSource(42, 'a');
  const modal = vi.spyOn(tabUtils, 'sendTabMessage');
  const send = vi.spyOn(tabUtils, 'sendCurrentTab');
  const notify = vi.spyOn(tabUtils, 'executeContentScript');
  await strategyHandler(SAVE_TO_SOURCE_GROUP, page);
  expect(modal).not.toHaveBeenCalled();
  expect(send).not.toHaveBeenCalled();
  expect(notify).not.toHaveBeenCalled();
  const { tabList } = await browser.storage.local.get('tabList');
  expect((tabList as TagItem[])[0].groupList[0].tabList.map(tab => tab.url)).toEqual([
    'https://b.test/',
    'https://a.test/',
  ]);
});

it('点击新菜单不主动聚焦窗口，原发送菜单仍调用原入口', async () => {
  await recordNativeGroupSource(42, 'a');
  const focus = vi.spyOn(browser.windows, 'update');
  const register = vi
    .spyOn(browser.contextMenus.onClicked, 'addListener')
    .mockImplementation(() => {});
  vi.spyOn(browser.contextMenus, 'removeAll').mockResolvedValue(undefined);
  vi.spyOn(browser.contextMenus, 'create').mockImplementation((properties, callback) => {
    callback?.();
    return properties.id!;
  });
  vi.spyOn(browser.windows.onFocusChanged, 'addListener').mockImplementation(() => {});
  for (const event of [
    'onActivated',
    'onAttached',
    'onCreated',
    'onDetached',
    'onMoved',
    'onRemoved',
    'onReplaced',
    'onUpdated',
    'onHighlighted',
  ] as const)
    vi.spyOn(browser.tabs[event], 'addListener').mockImplementation(() => {});
  await contextMenusRegister();
  expect(register.mock.invocationCallOrder[0]).toBeLessThan(
    vi.mocked(browser.contextMenus.create).mock.invocationCallOrder[0],
  );
  await register.mock.calls[0][0](
    { menuItemId: SAVE_TO_SOURCE_GROUP, editable: false, modifiers: [] },
    page,
  );
  expect(focus).not.toHaveBeenCalled();
  expect(browser.contextMenus.create).toHaveBeenCalledWith(
    expect.objectContaining({ id: 'context:recent' }),
    expect.any(Function),
  );
  const modal = vi.spyOn(tabUtils, 'sendTabMessage').mockResolvedValue(undefined);
  const send = vi.spyOn(tabUtils, 'sendCurrentTab').mockResolvedValue(undefined);
  await strategyHandler('action:sendCurrentTab', page);
  expect(send).not.toHaveBeenCalled();
  // 原发送行为仍按设置打开目标选择弹窗。
  expect(modal).toHaveBeenCalledWith(
    expect.objectContaining({ msgType: 'action:open-send-target-modal' }),
    expect.any(Function),
  );
});

it('网页和工具栏分组均为可点击项，保留直接发送的八种范围和禁用状态', async () => {
  const menus = await getNativeMenus(page);
  const scopes = [
    'window',
    'group',
    'selected',
    'page',
    'other',
    'left',
    'right',
    'allWindows',
  ];
  for (const scope of scopes) {
    const item = menus.find(menu => menu.id === `contextSend:${scope}`)!;
    expect(item.parentId).toBeUndefined();
    expect(item.contexts).not.toContain('action');
  }
  expect(menus.find(menu => menu.id === 'contextSend:selected')?.enabled).toBe(false);
  expect(menus.find(menu => menu.id === 'contextSend:page')?.enabled).toBe(true);
  const group = menus.find(menu => menu.parentId === 'context:recent')!;
  expect(group.title).toBe('A…');
  for (const prefix of ['', 'toolbar:']) {
    expect(menus.find(menu => menu.id === prefix + group.id)?.parentId).toBe(
      prefix + 'context:recent',
    );
    expect(menus.some(menu => menu.parentId === prefix + group.id)).toBe(false);
  }
  expect(
    menus
      .filter(menu => menu.contexts?.includes('action') && !menu.parentId)
      .map(menu => menu.id),
  ).toEqual(['toolbar:root']);
});

it('相邻分组绑定不同目标，无需跨行悬停', async () => {
  const { tabList } = await browser.storage.local.get('tabList');
  const tags = tabList as TagItem[];
  const groups = tags[0].groupList;
  groups.push({ ...groups[0], groupId: 'b', groupName: 'B' });
  await browser.storage.local.set({ tabList: tags });
  const menus = await getNativeMenus(page);
  const rows = menus.filter(menu => menu.parentId === 'context:recent');
  expect(rows.map(menu => menu.title)).toEqual(['A…', 'B…']);
  expect(new Set(rows.map(row => row.id)).size).toBe(2);
});

it('关闭网页菜单设置只移除网页项，保留工具栏菜单', async () => {
  const { settingsUtils } = await import('../storage');
  await settingsUtils.setSettings({
    ...(await settingsUtils.getSettings()),
    showPageContextMenus: false,
  });
  expect(
    (await getNativeMenus(page)).every(menu => menu.contexts?.includes('action')),
  ).toBe(true);
});

it('原生注册按父子顺序完成且没有重复ID', async () => {
  const menus = await getNativeMenus(page);
  const seen = new Set<string>();
  for (const menu of menus) {
    if (menu.parentId) expect(seen.has(String(menu.parentId))).toBe(true);
    expect(seen.has(menu.id)).toBe(false);
    seen.add(menu.id);
  }
});

it('隐藏旧发送配置同时隐藏相应网页及目标范围，默认其他范围仍直接可达', async () => {
  const { settingsUtils } = await import('../storage');
  await settingsUtils.setSettings({
    ...(await settingsUtils.getSettings()),
    contextMenuConfig: [{ menuId: 'action:sendCurrentTab', display: false }],
  });
  const menus = await getNativeMenus(page);
  expect(
    menus.some(
      menu =>
        menu.id.startsWith('contextSend:page') ||
        menu.id.startsWith('contextSend:selected'),
    ),
  ).toBe(false);
  expect(menus.find(menu => menu.id === 'contextSend:window')?.parentId).toBeUndefined();
});

it('全屏时点击网页或工具栏分组只在来源网页弹出选择框，不创建窗口或直接写入', async () => {
  const { settingsUtils } = await import('../storage');
  await settingsUtils.setSettings({
    ...(await settingsUtils.getSettings()),
    closeTabsAfterSendTabs: false,
    openAdminTabAfterSendTabs: false,
    actionAutoCloseFlags: [],
  });
  const id = 'contextSend:page:' + encodeURIComponent(JSON.stringify(['0', 'a']));
  vi.resetModules();
  const restarted = await import('../contextMenus');
  const { tabListUtils: restartedList } = await import('../storage');
  restartedList.requestWrite = initTabListWrite(request =>
    restartedList.applyTabListWrite(request),
  );
  const click = vi
    .spyOn(browser.contextMenus.onClicked, 'addListener')
    .mockImplementation(() => {});
  vi.spyOn(browser.contextMenus, 'removeAll').mockResolvedValue(undefined);
  vi.spyOn(browser.contextMenus, 'create').mockImplementation((properties, callback) => {
    callback?.();
    return properties.id!;
  });
  const focus = vi.spyOn(browser.windows, 'update');
  for (const event of [
    'onActivated',
    'onAttached',
    'onCreated',
    'onDetached',
    'onMoved',
    'onRemoved',
    'onReplaced',
    'onUpdated',
    'onHighlighted',
  ] as const)
    vi.spyOn(browser.tabs[event], 'addListener').mockImplementation(() => {});
  await restarted.default();
  const owner = { ...(await browser.windows.getCurrent()), state: 'fullscreen' as const };
  vi.spyOn(browser.windows, 'get').mockResolvedValue(owner);
  const open = vi.spyOn(browser.windows, 'create').mockResolvedValue(owner);
  const newTab = vi.spyOn(browser.tabs, 'create');
  vi.spyOn(browser.scripting, 'executeScript').mockResolvedValue([]);
  const show = vi.spyOn(browser.tabs, 'sendMessage').mockResolvedValue(true);
  const write = vi.spyOn(restartedList, 'requestWrite');
  const menus = await restarted.getNativeMenus(page);
  for (const prefix of ['', 'toolbar:']) {
    const parent = prefix + 'context:recent';
    const group = menus.find(menu => menu.parentId === parent)!;
    const select = (menuItemId: string, parentMenuItemId: string) =>
      click.mock.calls[0][0](
        { menuItemId, parentMenuItemId, editable: false, modifiers: [] },
        page,
      );
    show.mockClear();
    if (!prefix) show.mockRejectedValueOnce(new Error('No receiver'));
    await select(group.id, parent);
    await select(prefix + id, parent);
    await select(prefix + id, group.id);
    await select(prefix + 'contextSend:page', parent);
    expect(write).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    expect(newTab).not.toHaveBeenCalled();
    expect(show).toHaveBeenCalledTimes(prefix ? 1 : 2);
    expect(browser.scripting.executeScript).toHaveBeenCalledTimes(1);
    expect(browser.scripting.executeScript).toHaveBeenCalledWith({
      target: { tabId: page.id, frameIds: [0] },
      files: ['recent-group-actions.js'],
    });
    expect(show).toHaveBeenCalledWith(
      page.id,
      expect.objectContaining({
        type: 'woootab:recent-group:open',
        target: { targetTagId: '0', targetGroupId: 'a' },
        groupName: 'A',
        actions: expect.arrayContaining([{ scope: 'page', count: 1 }]),
      }),
      { frameId: 0 },
    );
  }
  expect(focus).not.toHaveBeenCalled();
  await recordNativeGroupSource(42, 'a');
  await click.mock.calls[0][0](
    { menuItemId: 'toolbar:' + SAVE_TO_SOURCE_GROUP, editable: false, modifiers: [] },
    page,
  );
  expect(focus).not.toHaveBeenCalled();
  restarted.handleContextMenusUpdate.cancel();
});

it('无关标签更新不删除或重建最近分组菜单', async () => {
  vi.resetModules();
  const current = await import('../contextMenus');
  vi.spyOn(browser.contextMenus.onClicked, 'addListener').mockImplementation(() => {});
  const create = vi
    .spyOn(browser.contextMenus, 'create')
    .mockImplementation((properties, callback) => {
      callback?.();
      return properties.id!;
    });
  const removeAll = vi
    .spyOn(browser.contextMenus, 'removeAll')
    .mockResolvedValue(undefined);
  const update = vi.spyOn(browser.contextMenus, 'update').mockResolvedValue(undefined);
  for (const event of [
    'onActivated',
    'onAttached',
    'onCreated',
    'onDetached',
    'onMoved',
    'onRemoved',
    'onReplaced',
    'onHighlighted',
  ] as const)
    vi.spyOn(browser.tabs[event], 'addListener').mockImplementation(() => {});
  const listener = vi
    .spyOn(browser.tabs.onUpdated, 'addListener')
    .mockImplementation(() => {});
  await current.default();
  const created = create.mock.calls.length;
  removeAll.mockClear();
  vi.useFakeTimers();
  try {
    listener.mock.calls[0][0](
      999,
      { status: 'loading' },
      { ...page, id: 999, active: false },
    );
    await vi.runAllTimersAsync();
    expect(removeAll).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledTimes(created);
    expect(update).not.toHaveBeenCalled();
  } finally {
    current.handleContextMenusUpdate.cancel();
    vi.useRealTimers();
  }
});

it('页内确认后才写入指定分组，并更新最近分组', async () => {
  const { sendRecentScope } = await import('../nativeContextMenus');
  const { tabListUtils: list, settingsUtils } = await import('../storage');
  list.requestWrite = initTabListWrite(request => list.applyTabListWrite(request));
  await settingsUtils.setSettings({
    ...(await settingsUtils.getSettings()),
    closeTabsAfterSendTabs: false,
    openAdminTabAfterSendTabs: false,
    actionAutoCloseFlags: [],
  });
  const target = { targetTagId: '0', targetGroupId: 'a' };
  expect(await sendRecentScope(undefined, target, 'page')).toBe(false);
  expect(await sendRecentScope(page, target, 'selected')).toBe(false);
  expect(
    await sendRecentScope(page, { ...target, targetGroupId: 'deleted' }, 'page'),
  ).toBe(false);
  expect((await list.getTagList())[0].groupList[0].tabList).toHaveLength(1);
  expect(await sendRecentScope(page, target, 'page')).toBe(true);
  const { contextMenuRecentGroups, tabList } = await browser.storage.local.get([
    'contextMenuRecentGroups',
    'tabList',
  ]);
  expect(contextMenuRecentGroups).toEqual([target]);
  expect((tabList as TagItem[])[0].groupList[0].tabList.map(t => t.url)).toEqual([
    'https://a.test/',
    page.url,
  ]);
});
