// @vitest-environment happy-dom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from '@testing-library/react';
import { useContext, type ReactNode } from 'react';
import { GlobalContext } from '~/entrypoints/common/hooks/global';
import { IntlProvider } from 'react-intl';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { enUS as messages } from '~/entrypoints/common/locale/modules';
import RecycleBin from '..';
const { confirm, api } = vi.hoisted(() => ({
  confirm: vi.fn(),
  api: {
    getTagList: vi.fn(),
    recoverTabs: vi.fn(),
    recoverTabGroups: vi.fn(),
    removeRecycledTabs: vi.fn(),
    removeTabGroup: vi.fn(),
  },
}));
vi.mock('antd', async () => {
  const actual = await vi.importActual<typeof import('antd')>('antd');
  return { ...actual, Modal: { ...actual.Modal, useModal: () => [{ confirm }, null] } };
});
vi.mock('~/entrypoints/common/storage', () => ({
  recycleUtils: api,
  initRecycleStorageListener: () => () => {},
}));
vi.mock('~/entrypoints/common/tabs', () => ({ openNewTab: vi.fn() }));
vi.mock('~/entrypoints/common/components/Favicon', () => ({ default: () => <span /> }));
const tabs = [
  { tabId: 'a', title: 'Alpha', url: 'https://a.example/' },
  { tabId: 'b', title: 'Beta', url: 'https://b.example/' },
];
const group = {
  groupId: 'group-a',
  groupName: 'Original group',
  createTime: '',
  tabList: tabs,
};
const tag = {
  tagId: 'category-a',
  tagName: 'Original category',
  createTime: '',
  groupList: [group],
};
beforeEach(() => {
  vi.clearAllMocks();
  api.getTagList.mockResolvedValue([tag]);
  confirm.mockResolvedValue(true);
});
afterEach(cleanup);
function Context({ children }: { children: ReactNode }) {
  const value = useContext(GlobalContext);
  return (
    <GlobalContext.Provider
      value={{
        ...value,
        $message: { ...value.$message, success: vi.fn(), error: vi.fn() },
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
}
const mount = () =>
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <Context>
        <RecycleBin />
      </Context>
    </IntlProvider>,
  );
const tabsView = async () => {
  fireEvent.click(
    screen.getByRole('menuitem', {
      name: name =>
        name.includes(messages['home.tab']) && !name.includes(messages['home.tabGroup']),
    }),
  );
  await screen.findByRole('heading', { name: 'Alpha' });
};
it('标签页视图单条恢复只传真实tabId，不恢复整个组', async () => {
  mount();
  await tabsView();
  const row = screen.getByRole('heading', { name: 'Alpha' }).closest('article')!;
  fireEvent.click(
    within(row).getByRole('button', { name: messages['home.tag.recover'] }),
  );
  await waitFor(() =>
    expect(api.recoverTabs).toHaveBeenCalledWith('category-a', 'group-a', ['a']),
  );
  expect(api.recoverTabGroups).not.toHaveBeenCalled();
});
it('同组多选批量恢复合并成一个存储调用，保留分组', async () => {
  mount();
  await tabsView();
  fireEvent.click(
    screen.getByRole('checkbox', { name: messages['workspace.panelSelectAll'] }),
  );
  fireEvent.click(
    screen.getByRole('button', { name: messages['workspace.recoverSelected'] }),
  );
  await waitFor(() =>
    expect(api.recoverTabs).toHaveBeenCalledWith('category-a', 'group-a', ['a', 'b']),
  );
  expect(api.recoverTabs).toHaveBeenCalledTimes(1);
});
it('搜索后的全部删除仅删除可见条目，确认取消不改数据', async () => {
  mount();
  await tabsView();
  fireEvent.change(
    screen.getByRole('textbox', { name: messages['workspace.recycleSearch'] }),
    { target: { value: 'Alpha' } },
  );
  fireEvent.click(screen.getByRole('button', { name: messages['home.clearAll'] }));
  await waitFor(() =>
    expect(api.removeRecycledTabs).toHaveBeenCalledWith('category-a', 'group-a', ['a']),
  );
  expect(api.removeTabGroup).not.toHaveBeenCalled();
  confirm.mockResolvedValueOnce(false);
  fireEvent.click(screen.getByRole('button', { name: messages['home.clearAll'] }));
  await waitFor(() => expect(confirm).toHaveBeenCalledTimes(2));
  expect(api.removeRecycledTabs).toHaveBeenCalledTimes(1);
});

it('标签页子区可直达，hash返回标签组子区时同步显示真实组记录', async () => {
  window.location.hash = '/recycle?module=tabs';
  mount();
  await screen.findByRole('heading', { name: 'Alpha' });
  window.location.hash = '/recycle?module=groups';
  fireEvent(window, new HashChangeEvent('hashchange'));
  await screen.findByRole('heading', { name: 'Original group' });
  expect(screen.queryByRole('heading', { name: 'Alpha' })).toBeNull();
});
