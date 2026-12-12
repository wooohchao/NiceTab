// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useContext, type ReactNode } from 'react';
import { IntlProvider, createIntl } from 'react-intl';
import { afterEach, expect, it, vi } from 'vitest';
import { GlobalContext } from '~/entrypoints/common/hooks/global';
import commonMessages from '~/entrypoints/common/locale/modules/common/enUS';
import homeMessages from '~/entrypoints/common/locale/modules/home/enUS';
import snapshotMessages from '~/entrypoints/common/locale/modules/snapshots/enUS';
import workspaceMessages from '~/entrypoints/common/locale/modules/workspace/enUS';
import { snapshotUtils } from '~/entrypoints/common/storage';
import { requestSnapshotAction } from '~/entrypoints/common/utils/runtimeMsg';
import type { ScheduledSnapshot } from '~/entrypoints/types';
import SnapshotsPage from '..';

vi.mock('~/entrypoints/common/storage', () => ({
  snapshotUtils: {
    getStore: vi.fn(),
    getScheduled: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
  initSnapshotStorageListener: () => () => {},
  initScheduledSnapshotStorageListener: () => () => {},
}));
vi.mock('~/entrypoints/common/storage/snapshotUtils', () => ({
  MAX_MANUAL_SNAPSHOTS: 50,
}));
vi.mock('~/entrypoints/common/tabs', () => ({ saveOpenedTabsAsSnapshot: vi.fn() }));
vi.mock('~/entrypoints/common/utils/runtimeMsg', () => ({
  requestSnapshotAction: vi.fn(),
}));
vi.mock('~/entrypoints/options/components/SidebarLayout', () => ({
  default: ({ innerContent }: { innerContent: ReactNode }) => (
    <aside>{innerContent}</aside>
  ),
}));
vi.mock('../SnapshotDetails', () => ({ default: () => null }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it.each(['success', 'partial', 'failed'] as const)(
  '从定时记录发起恢复，等待后台回执后展示对应反馈：%s',
  async status => {
    const success = vi.fn();
    const warning = vi.fn();
    const error = vi.fn();
    const record: ScheduledSnapshot = {
      id: 'scheduled-id',
      source: 'scheduled',
      windowId: 7,
      sessionKey: 'session',
      name: 'Scheduled history record',
      createdAt: '2026-11-22',
      updatedAt: '2026-11-22',
      items: [],
    };
    vi.mocked(snapshotUtils.getStore).mockResolvedValue({ version: 2, manual: [] });
    vi.mocked(snapshotUtils.getScheduled).mockResolvedValue([record]);
    let finish!: (status: { status: 'success' | 'partial' | 'failed' }) => void;
    vi.mocked(requestSnapshotAction).mockImplementation(
      () =>
        new Promise(resolve => {
          finish = resolve as typeof finish;
        }),
    );
    function Context({ children }: { children: ReactNode }) {
      const value = useContext(GlobalContext);
      return (
        <GlobalContext.Provider
          value={{ ...value, $message: { ...value.$message, success, warning, error } }}
        >
          {children}
        </GlobalContext.Provider>
      );
    }
    render(
      <IntlProvider
        locale="en-US"
        messages={{
          ...commonMessages,
          ...homeMessages,
          ...snapshotMessages,
          ...workspaceMessages,
        }}
      >
        <Context>
          <SnapshotsPage />
        </Context>
      </IntlProvider>,
    );

    fireEvent.click(
      screen.getByRole('menuitem', {
        name: name => name.startsWith(snapshotMessages['snapshots.scheduled']),
      }),
    );
    await screen.findByText(record.name);
    const restore = screen.getByRole('button', {
      name: name => name.includes(homeMessages['home.restoreSnapshot']),
    });
    fireEvent.mouseEnter(restore);
    fireEvent.click(
      await screen.findByRole('menuitem', {
        name: snapshotMessages['snapshots.restoreNewWindow'],
      }),
    );
    expect(requestSnapshotAction).toHaveBeenCalledWith({
      action: 'restore',
      id: record.id,
      source: 'scheduled',
      mode: 'newWindow',
    });
    expect(success).not.toHaveBeenCalled();
    finish({ status });
    await vi.waitFor(() =>
      expect(
        status === 'success' ? success : status === 'partial' ? warning : error,
      ).toHaveBeenCalledTimes(1),
    );
    expect(success).toHaveBeenCalledTimes(status === 'success' ? 1 : 0);
  },
);

it('定时快照首次加载失败后，重试会重新读取定时记录而不是只刷新手动列表', async () => {
  window.location.hash = '/snapshots?module=scheduled';
  const record: ScheduledSnapshot = {
    id: 'retry-record',
    source: 'scheduled',
    windowId: 7,
    sessionKey: 'session',
    name: 'Recovered scheduled record',
    createdAt: '',
    updatedAt: '',
    items: [],
  };
  vi.mocked(snapshotUtils.getStore).mockResolvedValue({ version: 2, manual: [] });
  vi.mocked(snapshotUtils.getScheduled)
    .mockReset()
    .mockRejectedValueOnce(new Error('load failed'))
    .mockResolvedValueOnce([record]);
  render(
    <IntlProvider
      locale="en-US"
      messages={{
        ...commonMessages,
        ...homeMessages,
        ...snapshotMessages,
        ...workspaceMessages,
      }}
    >
      <SnapshotsPage />
    </IntlProvider>,
  );
  await screen.findByRole('alert');
  fireEvent.click(screen.getByRole('button', { name: commonMessages['common.view'] }));
  await screen.findByText(record.name);
  expect(snapshotUtils.getScheduled).toHaveBeenCalledTimes(2);
});

it('快照重命名写入失败显示错误并保留输入草稿，不假保存', async () => {
  window.location.hash = '/snapshots?module=manual';
  const record = {
    id: 'manual-record',
    source: 'manual' as const,
    name: 'Original snapshot',
    createdAt: '',
    updatedAt: '',
    items: [],
  };
  const error = vi.fn();
  vi.mocked(snapshotUtils.getStore).mockResolvedValue({ version: 2, manual: [record] });
  vi.mocked(snapshotUtils.getScheduled).mockResolvedValue([]);
  vi.mocked(snapshotUtils.update).mockRejectedValueOnce(new Error('write failed'));
  function Feedback({ children }: { children: ReactNode }) {
    const value = useContext(GlobalContext);
    return (
      <GlobalContext.Provider
        value={{ ...value, $message: { ...value.$message, error } }}
      >
        {children}
      </GlobalContext.Provider>
    );
  }
  render(
    <IntlProvider
      locale="en-US"
      messages={{
        ...commonMessages,
        ...homeMessages,
        ...snapshotMessages,
        ...workspaceMessages,
      }}
    >
      <Feedback>
        <SnapshotsPage />
      </Feedback>
    </IntlProvider>,
  );
  await screen.findByText(record.name);
  fireEvent.click(screen.getByRole('button', { name: commonMessages['common.edit'] }));
  const input = screen.getByDisplayValue(record.name);
  fireEvent.change(input, { target: { value: 'Unsaved draft' } });
  fireEvent.keyDown(input, { key: 'Enter', keyCode: 13 });
  await vi.waitFor(() => expect(error).toHaveBeenCalledTimes(1));
  expect((screen.getByDisplayValue('Unsaved draft') as HTMLInputElement).readOnly).toBe(
    false,
  );
  expect(snapshotUtils.update).toHaveBeenCalledWith({ ...record, name: 'Unsaved draft' });
});

it('详情抽屉数量来自真实items，显示保存时间并可关闭，不从演示数据取值', async () => {
  window.location.hash = '/snapshots?module=manual';
  const record = {
    id: 'actual-detail',
    source: 'manual' as const,
    name: 'Actual saved snapshot',
    createdAt: '2026-12-01',
    updatedAt: '2026-12-11 15:00:00',
    items: [
      {
        type: 'tab' as const,
        id: 'pinned',
        title: 'Pinned',
        url: 'https://pinned.example/',
        pinned: true,
        active: false,
      },
      {
        type: 'group' as const,
        id: 'group',
        title: 'Group',
        color: '#673ab7',
        collapsed: false,
        tabs: [
          {
            type: 'tab' as const,
            id: 'group-tab',
            title: 'Grouped',
            url: 'https://grouped.example/',
            pinned: false,
            active: false,
          },
        ],
      },
    ],
  };
  vi.mocked(snapshotUtils.getStore).mockResolvedValue({ version: 2, manual: [record] });
  vi.mocked(snapshotUtils.getScheduled).mockResolvedValue([]);
  const messages = {
    ...commonMessages,
    ...homeMessages,
    ...snapshotMessages,
    ...workspaceMessages,
  };
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <SnapshotsPage />
    </IntlProvider>,
  );
  await screen.findByText(record.name);
  fireEvent.click(screen.getByRole('button', { name: commonMessages['common.view'] }));
  const drawer = await screen.findByRole('dialog');
  expect(within(drawer).getByRole('heading', { name: record.name })).toBeTruthy();
  expect(
    within(drawer).getByText(
      createIntl({ locale: 'en-US', messages }).formatMessage(
        { id: 'workspace.tabCount' },
        { count: 2 },
      ),
    ),
  ).toBeTruthy();
  expect(within(drawer).getByText(text => text.includes(record.updatedAt))).toBeTruthy();
  fireEvent.click(
    within(drawer).getByRole('button', { name: commonMessages['common.close'] }),
  );
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});
