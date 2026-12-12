import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import {
  getRecentMenuGroups,
  rememberMenuGroup,
  toggleMenuDomain,
  getMenuDomainState,
} from '../contextMenuTargets';
import { settingsUtils, tabListUtils } from '../storage';
import { initTabListWrite } from '~/entrypoints/background/tabListWrite';
import type { TagItem } from '~/entrypoints/types';
import { isDomainAllowed } from '../utils';

beforeEach(async () => {
  fakeBrowser.reset();
  vi.spyOn(browser.runtime.onConnect, 'addListener').mockImplementation(() => {});
  tabListUtils.requestWrite = initTabListWrite(request =>
    tabListUtils.applyTabListWrite(request),
  );
  vi.stubGlobal('navigator', { language: 'zh-CN' });
  await browser.storage.local.set({
    settings: { language: 'zh-CN' },
    tabList: [
      {
        tagId: '0',
        static: true,
        tagName: 'Staging Area',
        groupList: [{ groupId: 'one', groupName: 'Same', tabList: [] }],
      },
      {
        tagId: 'work',
        tagName: 'Work',
        groupList: [
          { groupId: 'two', groupName: 'Same', tabList: [] },
          { groupId: 'third', groupName: 'Third', tabList: [] },
        ],
      },
    ],
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fakeBrowser.reset();
});

it('无历史沿保存组顺序且包括中转站；成功目标按ID排前，同名隔离', async () => {
  expect((await getRecentMenuGroups()).map(group => group.targetGroupId)).toEqual([
    'one',
    'two',
    'third',
  ]);
  await rememberMenuGroup({ targetTagId: 'work', targetGroupId: 'two' });
  expect(
    (await browser.storage.local.get('contextMenuRecentGroups')).contextMenuRecentGroups,
  ).toEqual([{ targetTagId: 'work', targetGroupId: 'two' }]);
  expect((await getRecentMenuGroups()).map(group => group.targetGroupId)).toEqual([
    'two',
    'one',
    'third',
  ]);
  const tabList = (await browser.storage.local.get('tabList')).tabList as TagItem[];
  tabList[1].groupList[0].groupName = 'Renamed';
  await browser.storage.local.set({ tabList });
  expect((await getRecentMenuGroups())[0].groupName).toBe('Renamed');
  tabList[1].groupList.shift();
  await browser.storage.local.set({ tabList });
  expect((await getRecentMenuGroups()).map(group => group.targetGroupId)).toEqual([
    'one',
    'third',
  ]);
  expect(
    (await browser.storage.local.get('contextMenuRecentGroups')).contextMenuRecentGroups,
  ).not.toEqual(
    expect.arrayContaining([expect.objectContaining({ targetGroupId: 'two' })]),
  );
});

it('准确域名规则不误伤子域、相似域、路径，撤销保留手写规则和顺序', async () => {
  const original = 'manual\.test\n*.custom.test  ^https://private\.test/';
  await settingsUtils.setSettings({
    ...(await settingsUtils.getSettings()),
    excludeDomainsForSending: original,
  });
  await toggleMenuDomain('https://example.com/path');
  const excluded = (await settingsUtils.getSettings()).excludeDomainsForSending!;
  expect(excluded.startsWith(original)).toBe(true);
  expect(isDomainAllowed('http://example.com:8080/path', excluded)).toBe(false);
  for (const url of [
    'https://sub.example.com/',
    'https://example.com.evil/',
    'https://other.test/example.com',
    'https://exXmple.com/',
  ])
    expect(isDomainAllowed(url, excluded)).toBe(true);
  expect((await getMenuDomainState('https://example.com/')).owned).toBe(true);
  await toggleMenuDomain('https://example.com/');
  expect((await settingsUtils.getSettings()).excludeDomainsForSending).toBe(
    original + '\n',
  );
});

it('手写已有排除规则不归菜单所有，不允许取消；无网页hostname不写设置', async () => {
  await settingsUtils.setSettings({
    ...(await settingsUtils.getSettings()),
    excludeDomainsForSending: 'example.com',
  });
  expect(await getMenuDomainState('https://example.com/')).toMatchObject({
    owned: false,
    allowed: false,
  });
  await toggleMenuDomain('https://example.com/');
  await toggleMenuDomain('chrome://settings/');
  expect((await settingsUtils.getSettings()).excludeDomainsForSending).toBe(
    'example.com',
  );
});
