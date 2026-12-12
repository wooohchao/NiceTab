// @vitest-environment happy-dom
import { useContext, type ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import type { Tabs } from 'wxt/browser';
import type { TagItem } from '~/entrypoints/types';
import { initTabListWrite } from '~/entrypoints/background/tabListWrite';
import { TAB_EVENTS } from '~/entrypoints/common/constants';
import { GlobalContext } from '~/entrypoints/common/hooks/global';
import { tabListUtils } from '~/entrypoints/common/storage';
import common from '~/entrypoints/common/locale/modules/common/enUS';
import home from '~/entrypoints/common/locale/modules/home/enUS';
import workspace from '~/entrypoints/common/locale/modules/workspace/enUS';
import RightPanel from '../RightPanel';

vi.mock('../../Home.styled', () => ({
  StyledRightPanelWrapper: ({ innerContent }: { innerContent: ReactNode }) => (
    <div>{innerContent}</div>
  ),
}));
vi.mock('~/entrypoints/common/components/DndComponent', () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
  idleState: { type: 'idle' },
}));
vi.mock('~/entrypoints/common/components/Favicon', () => ({ default: () => <span /> }));
vi.mock('~/entrypoints/common/utils', async original => ({
  ...(await original<typeof import('~/entrypoints/common/utils')>()),
  isGroupSupported: () => true,
  sendRuntimeMessage: vi.fn(),
}));

const messages = { success: vi.fn(), error: vi.fn(), warning: vi.fn() };
const tab = (id: number, title: string, extra: Partial<Tabs.Tab> = {}): Tabs.Tab => ({
  id,
  title,
  url: `https://${title.toLowerCase()}.test/`,
  windowId: 1,
  index: id - 10,
  active: false,
  highlighted: false,
  pinned: false,
  incognito: false,
  groupId: -1,
  ...extra,
});
let opened: Tabs.Tab[];
function Wrapper() {
  const context = useContext(GlobalContext);
  return (
    <IntlProvider locale="en-US" messages={{ ...common, ...home, ...workspace }}>
      <GlobalContext.Provider
        value={{ ...context, $message: messages as unknown as typeof context.$message }}
      >
        <RightPanel />
      </GlobalContext.Provider>
    </IntlProvider>
  );
}
function select(title: string) {
  const row = screen.getByText(title).closest('.tab-item')!;
  fireEvent.click(row.querySelector('input')!);
}
async function destination() {
  fireEvent.click(screen.getByRole('button', { name: /Collect/ }));
  fireEvent.click(await screen.findByText('Category'));
  fireEvent.click(await screen.findByText('Destination group'));
}
async function storedUrls() {
  const { tabList } = await browser.storage.local.get('tabList');
  return (tabList as TagItem[])[1].groupList[0].tabList.map(item => item.url);
}
function expectTabsUntouched() {
  expect(browser.tabs.remove).not.toHaveBeenCalled();
  expect(browser.tabs.create).not.toHaveBeenCalled();
  expect(browser.tabs.update).not.toHaveBeenCalled();
  expect(browser.windows.update).not.toHaveBeenCalled();
}
beforeEach(async () => {
  fakeBrowser.reset();
  vi.clearAllMocks();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  opened = [
    tab(10, 'A', { highlighted: true }),
    tab(11, 'B', { groupId: 44 }),
    tab(12, 'Pinned', { pinned: true }),
  ];
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {});
  vi.spyOn(browser.tabs, 'query').mockImplementation(async q => (q.url ? [] : opened));
  vi.spyOn(browser.tabs, 'get').mockImplementation(async id => {
    const current = opened.find(item => item.id === id);
    if (!current) throw new Error('No tab');
    return current;
  });
  Object.defineProperty(browser, 'tabGroups', {
    configurable: true,
    value: { get: vi.fn() },
  });
  vi.spyOn(browser.tabGroups, 'get').mockResolvedValue({
    id: 44,
    windowId: 1,
    title: 'Daily',
    collapsed: false,
    color: 'purple',
  });
  vi.spyOn(browser.windows, 'getCurrent').mockResolvedValue({
    id: 1,
    focused: true,
    incognito: false,
    alwaysOnTop: false,
  });
  vi.spyOn(browser.tabs, 'remove');
  vi.spyOn(browser.tabs, 'update');
  vi.spyOn(browser.tabs, 'create');
  vi.spyOn(browser.windows, 'update');
  for (const event of TAB_EVENTS) {
    vi.spyOn(browser.tabs[event], 'addListener').mockImplementation(() => {});
    vi.spyOn(browser.tabs[event], 'removeListener').mockImplementation(() => {});
  }
  vi.spyOn(browser.runtime.onConnect, 'addListener').mockImplementation(() => {});
  vi.spyOn(tabListUtils, 'requestWrite').mockImplementation(
    initTabListWrite(request => tabListUtils.applyTabListWrite(request)),
  );
  await browser.storage.local.set({
    settings: {
      language: 'en-US',
      closeTabsAfterSendTabs: true,
      openAdminTabAfterSendTabs: true,
      allowDuplicateTabs: false,
    },
    tabList: [
      {
        tagId: '0',
        tagName: 'Staging Area',
        static: true,
        createTime: '',
        groupList: [],
      },
      {
        tagId: 'category',
        tagName: 'Category',
        createTime: '',
        groupList: [
          {
            groupId: 'destination',
            groupName: 'Destination group',
            createTime: '',
            tabList: [{ tabId: 'old', url: 'https://existing.test/' }],
          },
        ],
      },
    ],
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  Reflect.deleteProperty(browser, 'tabGroups');
  fakeBrowser.reset();
});

it('总数、当前窗口、常驻全选与固定标签分区来自真实浏览器状态，分区可折叠', async () => {
  render(<Wrapper />);
  await screen.findByText('Pinned tabs');
  expect(screen.getByText('Current window')).toBeTruthy();
  expect(screen.getByRole('checkbox', { name: 'Select All' })).toBeTruthy();
  expect(document.querySelector('.opened-tabs-total')?.textContent).toBe('3');
  const section = screen.getByRole('button', { name: 'Pinned tabs' });
  expect(section.getAttribute('aria-expanded')).toBe('true');
  fireEvent.click(section);
  expect(section.getAttribute('aria-expanded')).toBe('false');
  expect(
    document.querySelectorAll('.open-section-heading .open-count')[0].textContent,
  ).toBe('1');
});

it('收集按面板勾选ID重读页面，忽略Chrome高亮，写入准确目标并保留标签和焦点', async () => {
  render(<Wrapper />);
  await screen.findByText('B');
  select('B');
  await destination();
  opened[1] = { ...opened[1], url: 'https://b.test/latest' };
  fireEvent.click(screen.getByRole('button', { name: 'OK' }));
  await waitFor(() => expect(messages.success).toHaveBeenCalledTimes(1));
  expect(await storedUrls()).toEqual(['https://existing.test/', 'https://b.test/latest']);
  expect(vi.mocked(tabListUtils.requestWrite).mock.calls[0][0]).toMatchObject({
    type: 'saveContextTabs',
    tabs: [{ id: 11, groupId: -1 }],
    target: { targetTagId: 'category', targetGroupId: 'destination' },
  });
  expectTabsUntouched();
});

it('选择目标后原组删除时反馈失败，不回退中转站、不关闭页面或改变焦点', async () => {
  render(<Wrapper />);
  await screen.findByText('B');
  select('B');
  await destination();
  const { tabList } = await browser.storage.local.get('tabList');
  (tabList as TagItem[])[1].groupList = [];
  await browser.storage.local.set({ tabList });
  fireEvent.click(screen.getByRole('button', { name: 'OK' }));
  await waitFor(() => expect(messages.error).toHaveBeenCalledTimes(1));
  expect(messages.success).not.toHaveBeenCalled();
  expect((await browser.storage.local.get('tabList')).tabList).toEqual(tabList);
  expectTabsUntouched();
});

it('写入失败保留页面、所选内容与目标弹窗，允许重新选择后重试', async () => {
  render(<Wrapper />);
  await screen.findByText('B');
  select('B');
  await destination();
  vi.mocked(tabListUtils.requestWrite).mockRejectedValueOnce(
    new Error('disk write failed'),
  );
  fireEvent.click(screen.getByRole('button', { name: 'OK' }));
  await waitFor(() => expect(messages.error).toHaveBeenCalledTimes(1));
  expect(await storedUrls()).toEqual(['https://existing.test/']);
  expect(screen.getByRole('dialog')).toBeTruthy();
  expectTabsUntouched();
});

it('选择目标期间页面关闭时只收集仍存在的固定页，连续确认只写入一次', async () => {
  render(<Wrapper />);
  await screen.findByText('B');
  select('B');
  select('Pinned');
  await destination();
  opened = opened.filter(item => item.id !== 11);
  const confirm = screen.getByRole('button', { name: 'OK' });
  act(() => {
    fireEvent.click(confirm);
    fireEvent.click(confirm);
  });
  await waitFor(() => expect(messages.success).toHaveBeenCalledTimes(1));
  expect(await storedUrls()).toEqual(['https://existing.test/', 'https://pinned.test/']);
  expect(tabListUtils.requestWrite).toHaveBeenCalledTimes(1);
  expectTabsUntouched();
});

it('所选页面均已关闭时显示真实无可保存提示，不写入空组', async () => {
  render(<Wrapper />);
  await screen.findByText('B');
  select('B');
  await destination();
  opened = opened.filter(item => item.id !== 11);
  fireEvent.click(screen.getByRole('button', { name: 'OK' }));
  await waitFor(() => expect(messages.warning).toHaveBeenCalledTimes(1));
  expect(tabListUtils.requestWrite).not.toHaveBeenCalled();
  expect(messages.success).not.toHaveBeenCalled();
  expect(await storedUrls()).toEqual(['https://existing.test/']);
  expectTabsUntouched();
});

it('搜索范围变化会重算全选和半选，只切换可见页面并保留原先的显式选择', async () => {
  render(<Wrapper />);
  await screen.findByText('B');
  const all = screen.getByRole('checkbox', { name: 'Select All' }) as HTMLInputElement;
  const search = screen.getByRole('searchbox', {
    name: workspace['workspace.popupSearchTabs'],
  });
  select('A');
  expect(all.checked).toBe(false);
  expect(all.indeterminate).toBe(true);

  fireEvent.change(search, { target: { value: 'B' } });
  expect(screen.queryByText('A')).toBeNull();
  expect(all.checked).toBe(false);
  expect(all.indeterminate).toBe(false);
  fireEvent.click(all);
  expect(all.checked).toBe(true);

  fireEvent.change(search, { target: { value: 'A' } });
  expect(all.checked).toBe(true);
  fireEvent.change(search, { target: { value: 'Pinned' } });
  expect(all.checked).toBe(false);
  fireEvent.click(
    screen.getByRole('button', { name: workspace['workspace.clearSearch'] }),
  );
  expect(all.checked).toBe(false);
  expect(all.indeterminate).toBe(true);
  expectTabsUntouched();
});

it.each(['query', 'group'])(
  '加载%s失败后显示重试入口，重试重新读取页面和原生组',
  async source => {
    if (source === 'query')
      vi.mocked(browser.tabs.query).mockRejectedValueOnce(new Error('query failed'));
    else
      vi.mocked(browser.tabGroups.get).mockRejectedValueOnce(new Error('group failed'));
    render(<Wrapper />);
    expect(await screen.findByRole('alert')).toBeTruthy();
    const retry = screen.getByRole('button', { name: common['common.reload'] });
    fireEvent.click(retry);
    await screen.findByText('B');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('Daily')).toBeTruthy();
    expectTabsUntouched();
  },
);

it('右栏搜索只筛显示成员，组关闭仍处理原生组的完整页面ID', async () => {
  opened.push(tab(13, 'Else', { groupId: 44 }));
  vi.mocked(browser.tabs.remove).mockResolvedValue(undefined);
  render(<Wrapper />);
  await screen.findByText('B');
  fireEvent.change(
    screen.getByRole('searchbox', { name: workspace['workspace.popupSearchTabs'] }),
    { target: { value: 'B' } },
  );
  expect(screen.queryByText('Else')).toBeNull();
  const header = screen.getByRole('button', { name: 'Daily' }).closest('.open-section')!;
  fireEvent.click(header.querySelector('[title="Remove"]')!);
  await waitFor(() => expect(browser.tabs.remove).toHaveBeenCalledWith([11, 13]));
});
