// @vitest-environment happy-dom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Tabs } from 'wxt/browser';
import { enUS as messages } from '~/entrypoints/common/locale/modules';
import App from '../App';

const state = vi.hoisted(() => {
  const event = { addListener: vi.fn(), removeListener: vi.fn() };
  return {
    tabs: [
      {
        id: 10,
        windowId: 2,
        index: 0,
        active: true,
        groupId: -1,
        pinned: false,
        title: 'Active page',
        url: 'https://active.example/',
      },
      {
        id: 42,
        windowId: 2,
        index: 1,
        active: false,
        groupId: 7,
        pinned: false,
        title: 'Other target',
        url: 'https://other.example/',
      },
      {
        id: 43,
        windowId: 2,
        index: 2,
        active: false,
        groupId: -1,
        pinned: true,
        title: 'Pinned page',
        url: 'https://pinned.example/',
      },
    ] as Tabs.Tab[],
    modules: ['goto', 'actions', 'openedTabs'] as string[],
    query: vi.fn(),
    get: vi.fn(),
    remove: vi.fn(),
    discard: vi.fn(),
    highlight: vi.fn(),
    setState: vi.fn(),
    send: vi.fn(),
    event,
  };
});
vi.mock('wxt/browser', () => ({
  browser: {
    tabs: {
      query: state.query,
      get: state.get,
      remove: state.remove,
      discard: state.discard,
      highlight: state.highlight,
      onCreated: state.event,
      onUpdated: state.event,
      onRemoved: state.event,
      onActivated: state.event,
      onMoved: state.event,
      onAttached: state.event,
      onDetached: state.event,
      onHighlighted: state.event,
    },
    tabGroups: {
      get: async () => ({ title: 'Native group', color: 'purple', collapsed: false }),
    },
  },
}));
vi.mock('~/entrypoints/common/storage', () => ({
  settingsUtils: {
    getSettings: async () => ({ popupModuleDisplays: state.modules }),
  },
  stateUtils: {
    getState: async () => ({ isCompact: false, isShowPinnedTabs: false }),
    setStateByModule: state.setState,
  },
}));
vi.mock('~/entrypoints/common/contextMenus', () => ({
  getMenus: async () => [
    { id: 'sendAllTabs', title: 'Send all', tag: 'sendTabs', enabled: true },
  ],
}));
vi.mock('~/entrypoints/common/utils', () => ({
  isGroupSupported: () => true,
  classNames: (...values: unknown[]) => values.filter(Boolean).join(' '),
  sendRuntimeMessage: state.send,
}));
vi.mock('~/entrypoints/common/utils/favicon', () => ({ initFaviconApiData: vi.fn() }));
vi.mock('~/entrypoints/common/tabs', () => ({
  getAdminTabInfo: async () => ({ tab: { id: 999 } }),
  discardOtherTabs: vi.fn(),
  openNewTab: vi.fn(),
  openUserGuide: vi.fn(),
}));
vi.mock('~/entrypoints/common/hooks/themeColors', () => ({
  default: () => ({ THEME_COLORS: [] }),
}));
vi.mock('~/entrypoints/common/components/Favicon', () => ({
  default: () => <span className="favicon-box" />,
}));
vi.mock('~/entrypoints/common/components/ColorList', () => ({ default: () => <span /> }));
vi.mock('~/entrypoints/common/components/SiteIconEditor', () => ({
  default: ({ target }: { target: { id: number } }) => (
    <section>Editor target {target.id}</section>
  ),
}));
vi.mock('~/entrypoints/common/siteIcons', () => ({
  canCustomizePageUrl: (url: string) => url.startsWith('https://'),
}));
beforeEach(() => {
  state.modules = ['goto', 'actions', 'openedTabs'];
  state.discard.mockResolvedValue(undefined);
  state.query.mockResolvedValue(state.tabs);
  state.get.mockImplementation(async id => state.tabs.find(tab => tab.id === id));
  state.remove.mockResolvedValue(undefined);
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
  state.tabs.splice(3);
});
const mount = () =>
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <App />
    </IntlProvider>,
  );

it('即使曾保存展开模式，弹出面板也只显示普通布局和一个关闭操作', async () => {
  const { container } = mount();
  await screen.findByRole('button', { name: 'Other target' });
  expect(container.querySelector('.popup-wide')).toBeNull();
  expect(container.querySelectorAll('.popup-header-actions button')).toHaveLength(1);
  expect(container.querySelector('.popup-header-actions .anticon-close')).toBeTruthy();
});

it('本地搜索按名称/网址筛选，固定页开关写入原偏好并展示原页面', async () => {
  mount();
  await screen.findByRole('button', { name: 'Other target' });
  expect(screen.queryByRole('button', { name: 'Pinned page' })).toBeNull();
  fireEvent.click(screen.getByRole('switch'));
  await screen.findByRole('button', { name: 'Pinned page' });
  expect(state.setState).toHaveBeenCalledWith('popup', { isShowPinnedTabs: true });
  fireEvent.click(screen.getByRole('button', { name: 'Search tab names or URLs' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Search tab names or URLs' }), {
    target: { value: 'other.example' },
  });
  expect(screen.getByRole('button', { name: 'Other target' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Active page' })).toBeNull();
  expect(state.send).not.toHaveBeenCalled();
});

it('行图标指定被点页面；顶部入口仍指定活动页面，均不激活标签', async () => {
  const view = mount();
  await screen.findByRole('button', { name: 'Other target' });
  const row = view.container.querySelector('[data-tab-id="42"]') as HTMLElement;
  fireEvent.click(within(row).getByRole('button', { name: 'Change icon' }));
  expect(await screen.findByText('Editor target 42')).toBeTruthy();
  expect(state.highlight).not.toHaveBeenCalled();
  view.unmount();
  mount();
  await screen.findByRole('button', { name: 'Other target' });
  fireEvent.click(screen.getAllByRole('button', { name: 'Change icon' })[0]);
  expect(await screen.findByText('Editor target 10')).toBeTruthy();
});

it('收集子页继续使用原发送入口；关闭失败显示错误且不先移除标签', async () => {
  const view = mount();
  await screen.findByRole('button', { name: 'Other target' });
  fireEvent.click(screen.getByRole('button', { name: 'Send Tabs' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Send all' }));
  expect(state.send).toHaveBeenCalledWith({
    msgType: 'sendTabsActionStart',
    data: { actionName: 'sendAllTabs' },
    targetPageContexts: ['background'],
  });
  state.remove.mockRejectedValueOnce(new Error('native failure'));
  fireEvent.click(
    within(view.container.querySelector('[data-tab-id="42"]') as HTMLElement).getByRole(
      'button',
      { name: 'Remove' },
    ),
  );
  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy());
  expect(screen.getByRole('button', { name: 'Other target' })).toBeTruthy();
});

it('actions开启但openedTabs隐藏时禁用本地搜索，说明依赖且不擅改模块偏好', async () => {
  state.modules = ['actions'];
  mount();
  const search = await screen.findByRole<HTMLButtonElement>('button', {
    name: 'Enable the opened tabs module in settings to search tabs here.',
  });
  expect(search.disabled).toBe(true);
  expect(search.title).toBe(
    'Enable the opened tabs module in settings to search tabs here.',
  );
  fireEvent.click(search);
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(state.setState).not.toHaveBeenCalled();
  expect(state.send).not.toHaveBeenCalled();
});

it.each(['remove', 'discard'] as const)(
  '搜索只显示一条时组%s仍操作完整组，休眠排除活动/已休眠页',
  async action => {
    state.tabs.push(
      {
        ...state.tabs[1],
        id: 44,
        index: 3,
        title: 'Hidden sibling',
        url: 'https://hidden.example/',
      },
      { ...state.tabs[1], id: 45, index: 4, title: 'Hidden active', active: true },
      { ...state.tabs[1], id: 46, index: 5, title: 'Hidden discarded', discarded: true },
    );
    const view = mount();
    await screen.findByRole('button', { name: 'Other target' });
    fireEvent.click(screen.getByRole('button', { name: 'Search tab names or URLs' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Search tab names or URLs' }), {
      target: { value: 'Other target' },
    });
    expect(screen.queryByRole('button', { name: 'Hidden sibling' })).toBeNull();
    fireEvent.click(
      view.container.querySelector(
        `.group-title .row-${action === 'remove' ? 'remove' : 'discard'}`,
      ) as HTMLButtonElement,
    );
    if (action === 'remove') {
      await waitFor(() => expect(state.remove).toHaveBeenCalledWith([42, 44, 45, 46]));
    } else {
      await waitFor(() => expect(state.discard).toHaveBeenCalledTimes(2));
      expect(state.discard.mock.calls.map(call => call[0])).toEqual([42, 44]);
    }
  },
);
