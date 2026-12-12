import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import type { Tabs } from 'wxt/browser';
import type { GroupItem, TagItem } from '~/entrypoints/types';
import { initTabListWrite } from '~/entrypoints/background/tabListWrite';
import { tabListUtils } from '../storage';
import {
  getNativeGroupSource,
  initNativeGroupSourceListener,
  recordNativeGroupSource,
  saveTabToSourceGroup,
} from '../nativeGroupSource';
import { openNewGroup } from '../tabs';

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
const group = (id: string): GroupItem => ({
  groupId: id,
  groupName: 'A',
  createTime: '',
  tabList: [{ tabId: 'original-' + id, title: 'Original', url: 'https://a.test/' }],
});
const tag = (groups: GroupItem[]): TagItem => ({
  tagId: '0',
  tagName: 'Staging Area',
  static: true,
  createTime: '',
  groupList: groups,
});
async function saved() {
  return (await browser.storage.local.get('tabList')).tabList as TagItem[];
}
beforeEach(async () => {
  fakeBrowser.reset();
  Object.defineProperty(browser.tabs, 'group', { configurable: true, value: vi.fn() });
  Object.defineProperty(browser, 'tabGroups', {
    configurable: true,
    value: {
      update: vi.fn(),
      onRemoved: { addListener: vi.fn() },
    },
  });
  vi.spyOn(browser.runtime.onConnect, 'addListener').mockImplementation(() => {});
  vi.stubGlobal('navigator', { language: 'zh-CN' });
  tabListUtils.requestWrite = initTabListWrite(request =>
    tabListUtils.applyTabListWrite(request),
  );
  await browser.storage.local.set({
    tabList: [tag([group('a'), group('same-name')])],
    settings: {
      language: 'zh-CN',
      allowDuplicateTabs: false,
      closeTabsAfterSendTabs: true,
      openAdminTabAfterSendTabs: true,
      showSendTargetModal: true,
    },
  });
  vi.spyOn(browser.tabs, 'get').mockResolvedValue({ ...page });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(browser.tabs, 'group');
  Reflect.deleteProperty(browser, 'tabGroups');
  fakeBrowser.reset();
});

describe('保存页面回来源组', () => {
  it('只写准确来源，保留页面、Chrome 组及焦点，即使原设置要求关闭和跳转', async () => {
    await recordNativeGroupSource(42, 'a');
    const remove = vi.spyOn(browser.tabs, 'remove');
    const update = vi.spyOn(browser.tabs, 'update');
    const create = vi.spyOn(browser.tabs, 'create');
    const focus = vi.spyOn(browser.windows, 'update');
    const grouping = vi.spyOn(browser.tabs, 'group');
    expect(await saveTabToSourceGroup(page)).toBe(true);
    const groups = (await saved())[0].groupList;
    expect(groups[0].tabList.map(tab => tab.url)).toEqual([
      'https://b.test/',
      'https://a.test/',
    ]);
    expect(groups[1]).toEqual(group('same-name'));
    for (const action of [remove, update, create, focus, grouping])
      expect(action).not.toHaveBeenCalled();
    expect(page.groupId).toBe(42);
  });

  it.each([false, true])(
    '重复点击遵循允许重复设置 %s，保留原有页面',
    async duplicates => {
      await browser.storage.local.set({
        settings: { language: 'zh-CN', allowDuplicateTabs: duplicates },
      });
      await recordNativeGroupSource(42, 'a');
      await Promise.all([saveTabToSourceGroup(page), saveTabToSourceGroup(page)]);
      const tabs = (await saved())[0].groupList[0].tabList;
      expect(tabs.filter(tab => tab.url === page.url)).toHaveLength(duplicates ? 2 : 1);
      expect(tabs.filter(tab => tab.url === 'https://a.test/')).toHaveLength(1);
      expect(new Set(tabs.map(tab => tab.tabId)).size).toBe(tabs.length);
    },
  );

  it.each(['missing source', 'deleted group', 'duplicate id', 'ungrouped'])(
    '%s 时不猜测目标，不修改列表',
    async scenario => {
      if (scenario !== 'missing source') await recordNativeGroupSource(42, 'a');
      if (scenario === 'deleted group')
        await browser.storage.local.set({ tabList: [tag([group('same-name')])] });
      if (scenario === 'duplicate id')
        await browser.storage.local.set({ tabList: [tag([group('a'), group('a')])] });
      if (scenario === 'ungrouped')
        vi.mocked(browser.tabs.get).mockResolvedValue({ ...page, groupId: -1 });
      const before = await saved();
      expect(await saveTabToSourceGroup(page)).toBe(false);
      expect(await saved()).toEqual(before);
    },
  );

  it('点击前页面被移到另一个已关联组时，用实际当前组', async () => {
    await recordNativeGroupSource(42, 'a');
    await recordNativeGroupSource(43, 'same-name');
    vi.mocked(browser.tabs.get).mockResolvedValue({ ...page, groupId: 43 });
    await saveTabToSourceGroup(page);
    expect((await saved())[0].groupList.map(g => g.tabList.length)).toEqual([1, 2]);
  });

  it('来源组改名、移动分类后仍按 ID 找到，锁定组的旧条目不被重复项替换', async () => {
    await recordNativeGroupSource(42, 'a');
    const original = { ...group('a'), groupName: 'Renamed', isLocked: true };
    original.tabList.push({ tabId: 'existing-b', title: 'Keep', url: page.url });
    await browser.storage.local.set({
      tabList: [tag([]), { ...tag([original]), static: false, tagId: 'moved' }],
    });
    expect((await getNativeGroupSource(page))?.group.groupName).toBe('Renamed');
    await saveTabToSourceGroup(page);
    expect((await saved())[1].groupList[0]).toEqual(original);
  });

  it('来源在菜单显示后删除，写入时仍拒绝且不创建中转组', async () => {
    const before = [tag([group('same-name')])];
    await browser.storage.local.set({ tabList: before });
    expect(
      await tabListUtils.requestWrite({
        type: 'saveToSourceGroup',
        groupId: 'a',
        tab: { tabId: 'b', url: page.url },
      }),
    ).toEqual([]);
    expect(await saved()).toEqual(before);
  });

  it('Chrome 组删除时清理关系；清空会话存储后不能按同名自动找回', async () => {
    const register = vi.spyOn(browser.tabGroups.onRemoved, 'addListener');
    initNativeGroupSourceListener();
    await recordNativeGroupSource(42, 'a');
    expect(await getNativeGroupSource(page)).toBeDefined();
    await register.mock.calls[0][0](
      {
        id: 42,
        windowId: 1,
        collapsed: false,
        color: 'grey',
      },
      { isWindowClosing: false },
    );
    expect(await getNativeGroupSource(page)).toBeUndefined();
    await recordNativeGroupSource(42, 'a');
    await browser.storage.session.clear();
    expect(await getNativeGroupSource(page)).toBeUndefined();
  });

  it.each([false, true])(
    '从保存组创建 Chrome 组时记录来源，newWindow=%s',
    async newWindow => {
      vi.spyOn(browser.windows, 'getCurrent').mockResolvedValue({
        id: 1,
        focused: true,
        incognito: false,
        alwaysOnTop: false,
      });
      vi.spyOn(browser.windows, 'create').mockResolvedValue({
        id: 1,
        focused: true,
        incognito: false,
        alwaysOnTop: false,
      });
      vi.spyOn(browser.tabs, 'create').mockResolvedValue({ ...page });
      vi.spyOn(browser.tabs, 'query').mockResolvedValue([{ ...page }]);
      vi.spyOn(browser.tabs, 'group').mockResolvedValue(42);
      vi.spyOn(browser.tabGroups, 'update').mockResolvedValue({
        id: 42,
        title: 'A',
        color: 'grey',
        collapsed: false,
        windowId: 1,
      });
      await openNewGroup('A', ['https://a.test/'], { sourceGroupId: 'a', newWindow });
      expect((await getNativeGroupSource(page))?.group.groupId).toBe('a');
    },
  );
});
