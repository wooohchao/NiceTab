// @vitest-environment happy-dom
import React from 'react';
import { MemoryRouter, useNavigate, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { SyncType } from '~/entrypoints/types';
import SyncPage from '../index';
const state = vi.hoisted(() => ({
  confirm: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
  start: vi.fn(),
  clear: vi.fn(),
  davClear: vi.fn(),
  protection: false,
  status: 'idle',
  results: {} as Record<
    string,
    { syncTime: string; syncType: string; syncResult: string; reason?: string }[]
  >,
  webdav: {
    configList: [
      {
        key: 'dav-a',
        label: 'A',
        webdavConnectionUrl: 'https://fixture-a.test/',
        syncResult: [],
      },
      {
        key: 'dav-b',
        label: 'B',
        webdavConnectionUrl: 'https://fixture-b.test/',
        syncResult: [],
      },
    ],
  },
}));
vi.mock('antd', async source => {
  const actual = await source<typeof import('antd')>();
  return {
    ...actual,
    Modal: Object.assign(actual.Modal, {
      useModal: () => [{ confirm: state.confirm }, null],
    }),
    message: {
      ...actual.message,
      useMessage: () => [
        { success: state.success, error: state.error, info: state.info },
        null,
      ],
    },
  };
});
vi.mock('~/entrypoints/common/hooks/global', () => ({
  useIntlUtls: () => ({
    $fmt: (value: string | { id: string }) =>
      typeof value === 'string' ? value : value.id,
  }),
  eventEmitter: { on: vi.fn(), off: vi.fn() },
}));
vi.mock('wxt/storage', () => ({
  storage: {
    getItem: async () => ({ recoveryRequired: state.protection }),
    watch: () => () => {},
  },
}));
vi.mock('~/entrypoints/common/storage', () => ({
  syncUtils: {
    initialConfig: { github: {}, gitee: {} },
    getConfig: async () => ({ github: { accessToken: 'test-only' }, gitee: {} }),
    getSyncResult: async () => state.results,
    getSyncStatus: async () => ({ github: state.status, gitee: 'idle' }),
    syncStart: state.start,
    clearSyncResult: state.clear,
  },
  syncWebDAVUtils: {
    getConfig: async () => state.webdav,
    clearSyncResult: state.davClear,
  },
  initSyncStorageListener: () => () => {},
}));
vi.mock('../components/BookmarkSyncSettings', () => ({
  default: () => <div>bookmarks</div>,
}));
vi.mock('../components/gist/SyncConfigForm', () => ({
  default: ({ remoteType }: { remoteType: string }) => (
    <div>
      <span data-testid="gist-editor-target">{remoteType}</span>
      <input aria-label="config draft" />
    </div>
  ),
}));
vi.mock('../components/webdav/SyncConfigForm', () => ({
  default: () => <div>dav config</div>,
}));
beforeEach(() => {
  vi.clearAllMocks();
  state.protection = false;
  state.status = 'idle';
  state.results = {
    github: [
      {
        syncTime: '2026-12-11 09:00',
        syncType: 'manual-push-merge',
        syncResult: 'success',
      },
    ],
  };
});
afterEach(cleanup);
function NavigationProbe() {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <>
      <button onClick={() => navigate(-1)}>history back</button>
      <button onClick={() => navigate(1)}>history forward</button>
      <output data-testid="route-search">{location.search}</output>
    </>
  );
}
const mount = (entries: string[] = ['/sync']) =>
  render(
    <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
      <SyncPage />
      <NavigationProbe />
    </MemoryRouter>,
  );

async function ready() {
  await waitFor(() =>
    expect(
      (screen.getByRole('button', { name: /sync.frozen.pullMerge/ }) as HTMLButtonElement)
        .disabled,
    ).toBe(false),
  );
}
describe('同步页面真实回执与破坏操作确认', () => {
  it('真实失败记录不能显示成功，已有成功历史不会掩盖本次网络失败', async () => {
    state.start.mockImplementation(async (_provider: string, syncType: SyncType) => {
      state.results.github = [
        {
          syncTime: '2026-12-11 10:00',
          syncType,
          syncResult: 'failed',
          reason: 'fixture connection failed',
        },
      ];
    });
    mount();
    await ready();
    fireEvent.click(screen.getByRole('button', { name: /sync.frozen.pullMerge/ }));
    await waitFor(() =>
      expect(state.error).toHaveBeenCalledWith('fixture connection failed'),
    );
    expect(state.success).not.toHaveBeenCalled();
  });
  it('覆盖取消不请求，恢复保护禁止覆盖拉取但保留合并', async () => {
    mount();
    await ready();
    state.confirm.mockResolvedValueOnce(false);
    fireEvent.click(screen.getByRole('button', { name: /sync.frozen.pushForce/ }));
    await waitFor(() => expect(state.confirm).toHaveBeenCalled());
    expect(state.start).not.toHaveBeenCalled();
    cleanup();
    state.protection = true;
    mount();
    await ready();
    expect(
      (screen.getByRole('button', { name: /sync.frozen.pullForce/ }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
  it('点击前后台已在同步时不重复请求或把旧历史当新成功', async () => {
    mount();
    await ready();
    state.status = 'syncing';
    fireEvent.click(screen.getByRole('button', { name: /sync.frozen.pullMerge/ }));
    await waitFor(() => expect(state.info).toHaveBeenCalledWith('sync.syncing'));
    expect(state.start).not.toHaveBeenCalled();
    expect(state.success).not.toHaveBeenCalled();
  });
  it('清理全连接历史须确认且按连接顺序执行，取消不写入', async () => {
    mount();
    await ready();
    state.confirm.mockResolvedValueOnce(false);
    fireEvent.click(screen.getByRole('button', { name: 'sync.frozen.clearHistory' }));
    await waitFor(() => expect(state.confirm).toHaveBeenCalled());
    expect(state.clear).not.toHaveBeenCalled();
    state.confirm.mockResolvedValueOnce(true);
    fireEvent.click(screen.getByRole('button', { name: 'sync.frozen.clearHistory' }));
    await waitFor(() => expect(state.davClear).toHaveBeenCalledTimes(2));
    expect(state.clear.mock.calls).toEqual([['github'], ['gitee']]);
    expect(state.davClear.mock.calls).toEqual([['dav-a'], ['dav-b']]);
  });
  it.each([
    ['bookmarks', 'sync.bookmarks.title'],
    ['history', 'sync.syncHistory'],
    ['gitee', 'Gitee Gist'],
    ['dav-b', 'B'],
    ['deleted-connection', 'GitHub Gist'],
  ])('module=%s直达正确分区，失效连接回到GitHub', async (module, label) => {
    const view = mount([`/sync?module=${module}`]);
    await waitFor(() =>
      expect(
        view.container.querySelector('nav button[aria-current="page"]')?.textContent,
      ).toBe(label),
    );
  });
  it('点击分区写入module并保留其他参数，浏览器前进后退恢复分区', async () => {
    const view = mount(['/sync?module=bookmarks&keep=1']);
    await waitFor(() =>
      expect(
        view.container.querySelector('nav button[aria-current="page"]')?.textContent,
      ).toBe('sync.bookmarks.title'),
    );
    fireEvent.click(
      [...view.container.querySelectorAll('nav button')].find(
        button => button.textContent === 'sync.syncHistory',
      )!,
    );
    await waitFor(() =>
      expect(
        new URLSearchParams(screen.getByTestId('route-search').textContent || '').get(
          'module',
        ),
      ).toBe('history'),
    );
    expect(
      new URLSearchParams(screen.getByTestId('route-search').textContent || '').get(
        'keep',
      ),
    ).toBe('1');
    fireEvent.click(screen.getByRole('button', { name: 'history back' }));
    await waitFor(() =>
      expect(
        view.container.querySelector('nav button[aria-current="page"]')?.textContent,
      ).toBe('sync.bookmarks.title'),
    );
    fireEvent.click(screen.getByRole('button', { name: 'history forward' }));
    await waitFor(() =>
      expect(
        view.container.querySelector('nav button[aria-current="page"]')?.textContent,
      ).toBe('sync.syncHistory'),
    );
  });
  it('配置弹窗打开后浏览器返回不把GitHub草稿切换到Gitee', async () => {
    mount(['/sync?module=gitee', '/sync?module=github']);
    await ready();
    fireEvent.click(screen.getByRole('button', { name: 'sync.frozen.editConnection' }));
    const draft = await screen.findByRole('textbox', { name: 'config draft' });
    fireEvent.change(draft, { target: { value: 'unsaved token draft' } });
    fireEvent.click(screen.getByRole('button', { name: 'history back' }));
    await waitFor(() =>
      expect(
        new URLSearchParams(screen.getByTestId('route-search').textContent || '').get(
          'module',
        ),
      ).toBe('gitee'),
    );
    expect(screen.getByTestId('gist-editor-target').textContent).toBe('github');
    expect((draft as HTMLInputElement).value).toBe('unsaved token draft');
  });
});
