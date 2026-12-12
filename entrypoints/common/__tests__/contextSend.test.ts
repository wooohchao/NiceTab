import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import type { Tabs } from 'wxt/browser';
import type { GroupItem, SettingsProps, TagItem } from '~/entrypoints/types';
import { initTabListWrite } from '~/entrypoints/background/tabListWrite';
import { tabListUtils } from '../storage';
import * as tabActions from '../tabs';
import {
  getContextSendTabs,
  sendContextTabs,
  type ContextSendScope,
} from '../contextSend';

let tabs: Tabs.Tab[];
const sourceId = 3;
const makeTab = (
  id: number,
  index: number,
  overrides: Partial<Tabs.Tab> = {},
): Tabs.Tab => ({
  id,
  index,
  windowId: 10,
  groupId: -1,
  title: `Page ${id}`,
  url: `https://page${id}.example/`,
  active: false,
  highlighted: false,
  pinned: false,
  incognito: false,
  ...overrides,
});
const makeGroup = (groupId: string): GroupItem => ({
  groupId,
  groupName: 'Same name',
  createTime: '',
  tabList: [
    { tabId: 'old-' + groupId, title: 'Original', url: 'https://original.example/' },
  ],
});
const makeTag = (tagId: string, groups: GroupItem[], isStatic = false): TagItem => ({
  tagId,
  tagName: tagId,
  createTime: '',
  groupList: groups,
  ...(isStatic ? { static: true } : {}),
});
const target = { targetTagId: 'saved', targetGroupId: 'target' };
async function stored() {
  return (await browser.storage.local.get('tabList')).tabList as TagItem[];
}
async function settings(extra: SettingsProps = {}) {
  await browser.storage.local.set({
    settings: {
      language: 'zh-CN',
      allowDuplicateTabs: false,
      allowDuplicateGroups: true,
      closeTabsAfterSendTabs: false,
      openAdminTabAfterSendTabs: false,
      actionAutoCloseFlags: [],
      allowSendPinnedTabs: false,
      excludeDomainsForSending: 'blocked.example',
      ...extra,
    },
  });
}

beforeEach(async () => {
  fakeBrowser.reset();
  vi.stubGlobal('navigator', { language: 'zh-CN' });
  Object.defineProperty(browser.tabs, 'group', { configurable: true, value: vi.fn() });
  Object.defineProperty(browser, 'tabGroups', {
    configurable: true,
    value: {
      get: vi.fn(async id => ({ id, title: `Chrome group ${id}` })),
    },
  });
  tabs = [
    makeTab(1, 0, { pinned: true }),
    makeTab(2, 1, { groupId: 42, highlighted: true }),
    makeTab(3, 2, { groupId: 42, highlighted: true }),
    makeTab(4, 3, { groupId: 9, active: true }),
    makeTab(5, 4, { url: 'https://blocked.example/path' }),
    makeTab(6, 5, { url: browser.runtime.getURL('/options.html') }),
    makeTab(7, 6, { groupId: 42 }),
    makeTab(90, 0, { windowId: 99, active: true, highlighted: true }),
    makeTab(91, 1, {
      windowId: 99,
      url: browser.runtime.getURL('/options.html#bookmarks'),
    }),
  ];
  vi.spyOn(browser.runtime.onConnect, 'addListener').mockImplementation(() => {});
  tabListUtils.requestWrite = initTabListWrite(request =>
    tabListUtils.applyTabListWrite(request),
  );
  vi.spyOn(browser.tabs, 'get').mockImplementation(async id => {
    const tab = tabs.find(tab => tab.id === id);
    if (!tab) throw new Error('No such tab');
    return { ...tab };
  });
  vi.spyOn(browser.tabs, 'query').mockImplementation(async query =>
    tabs
      .filter(tab => {
        if (query.windowId !== undefined && query.windowId !== tab.windowId) return false;
        if (query.currentWindow && tab.windowId !== 99) return false;
        if (query.active !== undefined && query.active !== tab.active) return false;
        if (query.highlighted !== undefined && query.highlighted !== tab.highlighted)
          return false;
        if (
          typeof query.url === 'string' &&
          !tab.url?.startsWith(query.url.replace(/\*$/, ''))
        )
          return false;
        return true;
      })
      .map(tab => ({ ...tab })),
  );
  vi.spyOn(tabActions, 'openAdminTab').mockResolvedValue();
  vi.spyOn(tabActions, 'cancelHighlightTabs').mockResolvedValue();
  vi.spyOn(browser.tabs, 'remove').mockResolvedValue();
  await browser.storage.local.set({
    tabList: [
      makeTag('0', [], true),
      makeTag('saved', [makeGroup('target'), makeGroup('same-name')]),
      makeTag('another', [makeGroup('target')]),
    ],
  });
  await settings();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(browser.tabs, 'group');
  Reflect.deleteProperty(browser, 'tabGroups');
  fakeBrowser.reset();
});

describe('右键范围以来源窗口和当前位置为准', () => {
  it.each([
    ['window', [1, 2, 3, 4, 5, 6, 7]],
    ['group', [2, 3, 7]],
    ['selected', [2, 3]],
    ['page', [3]],
    ['other', [1, 2, 4, 5, 6, 7]],
    ['left', [1, 2]],
    ['right', [4, 5, 6, 7]],
    ['allWindows', [1, 2, 3, 4, 5, 6, 7, 90, 91]],
  ] satisfies [ContextSendScope, number[]][])(
    '%s 重读来源，不用焦点窗或陈旧菜单数据',
    async (scope, ids) => {
      const stale = makeTab(sourceId, 99, { windowId: 99, groupId: 123 });
      expect((await getContextSendTabs(scope, stale)).map(tab => tab.id)).toEqual(ids);
    },
  );

  it('无组或只有一页高亮时对应范围不可用；来源已关闭不借用其他窗口', async () => {
    tabs = tabs.map(tab => ({ ...tab, highlighted: tab.id === sourceId, groupId: -1 }));
    expect(await getContextSendTabs('group', tabs[2])).toEqual([]);
    expect(await getContextSendTabs('selected', tabs[2])).toEqual([]);
    expect(await getContextSendTabs('window', makeTab(999, 0))).toEqual([]);
  });

  it('来源页移窗后按新窗口和新index执行', async () => {
    tabs[2] = { ...tabs[2], windowId: 99, index: 2 };
    expect(
      (await getContextSendTabs('left', makeTab(sourceId, 2))).map(tab => tab.id),
    ).toEqual([90, 91]);
  });
});

describe('先保存准确目标，再按既有设置处理浏览器标签', () => {
  it('仅向双ID指向的原组末尾追加，Chrome组和同名保存组都不干扰目标', async () => {
    expect(await sendContextTabs('group', tabs[2], target)).toBe(true);
    const saved = await stored();
    expect(saved[1].groupList[0].tabList.map(tab => tab.url)).toEqual([
      'https://original.example/',
      'https://page2.example/',
      'https://page3.example/',
      'https://page7.example/',
    ]);
    expect(saved[1].groupList[1]).toEqual(makeGroup('same-name'));
    expect(saved[2].groupList[0]).toEqual(makeGroup('target'));
    expect(saved[1].groupList).toHaveLength(2);
    expect(tabActions.openAdminTab).toHaveBeenCalledWith(
      expect.anything(),
      { tagId: 'saved', groupId: 'target' },
      10,
    );
    expect(browser.tabs.remove).not.toHaveBeenCalled();
  });

  it.each([
    'deleted group',
    'deleted category',
    'ambiguous group',
    'ambiguous category',
    'write failed',
  ])('%s 不回退中转站且不关闭或导航', async scenario => {
    await settings({ closeTabsAfterSendTabs: true, openAdminTabAfterSendTabs: true });
    const tags = await stored();
    if (scenario === 'deleted group') tags[1].groupList.shift();
    if (scenario === 'deleted category') tags.splice(1, 1);
    if (scenario === 'ambiguous group') tags[1].groupList.push(makeGroup('target'));
    if (scenario === 'ambiguous category')
      tags.push(makeTag('saved', [makeGroup('target')]));
    await browser.storage.local.set({ tabList: tags });
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    if (scenario === 'write failed')
      vi.spyOn(tabListUtils, 'requestWrite').mockRejectedValue(
        new Error('Disk write failed'),
      );
    expect(await sendContextTabs('page', tabs[2], target)).toBe(false);
    expect(await stored()).toEqual(tags);
    expect(browser.tabs.remove).not.toHaveBeenCalled();
    expect(tabActions.openAdminTab).not.toHaveBeenCalled();
    warning.mockRestore();
  });

  it('关闭开关只关闭成功保存且通过固定页、域名和管理页过滤的来源范围', async () => {
    await settings({ closeTabsAfterSendTabs: true });
    expect(await sendContextTabs('allWindows', tabs[2], target)).toBe(true);
    expect(browser.tabs.remove).toHaveBeenCalledWith([2, 3, 4, 7, 90]);
    expect((await stored())[1].groupList[0].tabList.map(tab => tab.url)).toEqual([
      'https://original.example/',
      'https://page2.example/',
      'https://page3.example/',
      'https://page4.example/',
      'https://page7.example/',
      'https://page90.example/',
    ]);
  });

  it('动作单独关闭标志保留，并严格只发送来源单页，不扩展高亮选区', async () => {
    await settings({ actionAutoCloseFlags: ['sendCurrentTab'] });
    expect(await sendContextTabs('page', tabs[2], target)).toBe(true);
    expect(browser.tabs.remove).toHaveBeenCalledWith([3]);
    expect((await stored())[1].groupList[0].tabList.map(tab => tab.url)).toEqual([
      'https://original.example/',
      'https://page3.example/',
    ]);
  });

  it('不关闭时仅在设置要求打开管理页时取消本次发送标签的高亮', async () => {
    await settings({ openAdminTabAfterSendTabs: true });
    expect(await sendContextTabs('page', tabs[2], target)).toBe(true);
    expect(browser.tabs.remove).not.toHaveBeenCalled();
    expect(tabActions.cancelHighlightTabs).toHaveBeenCalledWith([
      expect.objectContaining({ id: 3, windowId: 10 }),
    ]);
  });

  it('锁定目标保留已有重复条目和ID，新增页面按原去重规则追加', async () => {
    const tags = await stored();
    const group = tags[1].groupList[0];
    group.isLocked = true;
    group.tabList.push({
      tabId: 'existing-page3',
      url: 'https://page3.example/',
      title: 'Already saved',
    });
    await browser.storage.local.set({ tabList: tags });
    await Promise.all([
      sendContextTabs('group', tabs[2], target),
      sendContextTabs('group', tabs[2], target),
    ]);
    const result = (await stored())[1].groupList[0];
    expect(result.isLocked).toBe(true);
    expect(result.tabList.map(tab => tab.url)).toEqual([
      'https://original.example/',
      'https://page3.example/',
      'https://page2.example/',
      'https://page7.example/',
    ]);
    expect(result.tabList[1].tabId).toBe('existing-page3');
    expect(new Set(result.tabList.map(tab => tab.tabId)).size).toBe(
      result.tabList.length,
    );
  });

  it('实际打开管理页只操作来源窗口，保留新激活管理页的高亮', async () => {
    await settings({ openAdminTabAfterSendTabs: true });
    vi.mocked(tabActions.openAdminTab).mockRestore();
    vi.spyOn(browser.tabs, 'move').mockResolvedValue(tabs[5]);
    const update = vi
      .spyOn(browser.tabs, 'update')
      .mockImplementation(async id => tabs.find(tab => tab.id === id)!);
    tabs[5].highlighted = true;
    expect(await sendContextTabs('page', tabs[2], target)).toBe(true);
    expect(update).toHaveBeenCalledWith(
      6,
      expect.objectContaining({ highlighted: true }),
    );
    await vi.waitFor(() =>
      expect(update).toHaveBeenCalledWith(2, { highlighted: false, active: false }),
    );
    expect(update).not.toHaveBeenCalledWith(
      6,
      expect.objectContaining({ highlighted: false }),
    );
    expect(update).not.toHaveBeenCalledWith(90, expect.anything());
    expect(update).not.toHaveBeenCalledWith(91, expect.anything());
  });

  it('等待写入完成后才允许关闭和导航', async () => {
    await settings({ closeTabsAfterSendTabs: true });
    let release!: () => void;
    const gate = new Promise<void>(resolve => {
      release = resolve;
    });
    const original = tabListUtils.requestWrite.bind(tabListUtils);
    const write = vi
      .spyOn(tabListUtils, 'requestWrite')
      .mockImplementation(async request => {
        await gate;
        return original(request);
      });
    const pending = sendContextTabs('page', tabs[2], target);
    await vi.waitFor(() => expect(write).toHaveBeenCalled());
    expect(browser.tabs.remove).not.toHaveBeenCalled();
    expect(tabActions.openAdminTab).not.toHaveBeenCalled();
    release();
    expect(await pending).toBe(true);
    expect(browser.tabs.remove).toHaveBeenCalledWith([3]);
  });

  it('仅指定分类仍保留原生组，但分类删除后不会落入中转站', async () => {
    const category = { targetTagId: 'saved' };
    expect(await sendContextTabs('group', tabs[2], category)).toBe(true);
    expect(
      (await stored())[1].groupList.some(group => group.groupName === 'Chrome group 42'),
    ).toBe(true);
    const tags = (await stored()).filter(tag => tag.tagId !== 'saved');
    await browser.storage.local.set({ tabList: tags });
    vi.mocked(tabActions.openAdminTab).mockClear();
    expect(await sendContextTabs('group', tabs[2], category)).toBe(false);
    expect(await stored()).toEqual(tags);
    expect(browser.tabs.remove).not.toHaveBeenCalled();
    expect(tabActions.openAdminTab).not.toHaveBeenCalled();
  });

  it('无目标多组保存的后续存储失败时也不关闭任何来源页', async () => {
    await settings({ closeTabsAfterSendTabs: true, allowSendPinnedTabs: true });
    const original = browser.storage.local.set.bind(browser.storage.local);
    let commits = 0;
    vi.spyOn(browser.storage.local, 'set').mockImplementation(async items => {
      if ('tabList' in items && ++commits === 2) throw new Error('Second write failed');
      return original(items);
    });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await sendContextTabs('window', tabs[2])).toBe(false);
    expect(commits).toBe(2);
    expect(browser.tabs.remove).not.toHaveBeenCalled();
    expect(tabActions.openAdminTab).not.toHaveBeenCalled();
  });

  it('无目标时某个Chrome组读取失败不关闭任何来源页', async () => {
    await settings({ closeTabsAfterSendTabs: true });
    vi.mocked(browser.tabGroups.get).mockRejectedValue(new Error('Group was removed'));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const before = await stored();
    expect(await sendContextTabs('window', tabs[2])).toBe(false);
    expect(await stored()).toEqual(before);
    expect(browser.tabs.remove).not.toHaveBeenCalled();
  });

  it('允许重复设置开启时准确目标保留重复页面', async () => {
    await settings({ allowDuplicateTabs: true });
    await sendContextTabs('page', tabs[2], target);
    await sendContextTabs('page', tabs[2], target);
    expect(
      (await stored())[1].groupList[0].tabList.filter(
        tab => tab.url === 'https://page3.example/',
      ),
    ).toHaveLength(2);
  });

  it('无目标时保留原生Chrome组的保存习惯', async () => {
    await sendContextTabs('group', tabs[2]);
    const staging = (await stored())[0];
    expect(
      staging.groupList.map(group => ({
        name: group.groupName,
        urls: group.tabList.map(tab => tab.url),
      })),
    ).toEqual([
      {
        name: 'Chrome group 42',
        urls: [
          'https://page2.example/',
          'https://page3.example/',
          'https://page7.example/',
        ],
      },
    ]);
  });
});
