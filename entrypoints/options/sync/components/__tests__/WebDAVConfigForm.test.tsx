// @vitest-environment happy-dom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import ConfigForm from '../webdav/SyncConfigForm';
const state = vi.hoisted(() => ({
  set: vi.fn(),
  old: {
    configList: [
      {
        key: 'a',
        label: 'Connection A',
        webdavConnectionUrl: 'https://a.test/',
        syncStatus: 'idle',
        autoSync: true,
        syncResult: [
          { syncTime: 'prior', syncType: 'manual-push-merge', syncResult: 'success' },
        ],
      },
      {
        key: 'b',
        label: 'Connection B',
        webdavConnectionUrl: 'https://b.test/',
        syncStatus: 'idle',
        autoSync: false,
        syncResult: [],
      },
    ],
  },
}));
vi.mock('~/entrypoints/common/hooks/global', () => ({
  useIntlUtls: () => ({
    $fmt: (value: string | { id: string }) =>
      typeof value === 'string' ? value : value.id,
  }),
}));
vi.mock('~/entrypoints/common/storage', () => ({
  syncWebDAVUtils: {
    initialConfig: { configList: [] },
    getConfig: async () => structuredClone(state.old),
    createConfigItem: () => ({
      key: 'new',
      label: '',
      webdavConnectionUrl: '',
      syncResult: [],
    }),
    setConfig: state.set,
  },
}));
beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(cleanup);
describe('WebDAV定稿配置编辑', () => {
  it('编辑一个连接保留其历史/自动同步和原位置，并保留其他连接', async () => {
    const change = vi.fn();
    render(<ConfigForm selectedKey="a" onChange={change} />);
    const label = await screen.findByDisplayValue('Connection A');
    fireEvent.change(label, { target: { value: 'Edited A' } });
    fireEvent.click(screen.getByRole('button', { name: 'common.save' }));
    await waitFor(() => expect(state.set).toHaveBeenCalledTimes(1));
    const saved = state.set.mock.calls[0][0];
    expect(saved.configList.map((row: { key: string }) => row.key)).toEqual(['a', 'b']);
    expect(saved.configList[0]).toMatchObject({
      label: 'Edited A',
      autoSync: true,
      syncResult: state.old.configList[0].syncResult,
    });
    expect(saved.configList[1]).toEqual(state.old.configList[1]);
    expect(change).toHaveBeenCalledTimes(1);
  });
  it('存储失败保持编辑器并显示失败，不调用成功回调', async () => {
    state.set.mockRejectedValueOnce(new Error('write failed'));
    const change = vi.fn();
    render(<ConfigForm selectedKey="a" onChange={change} />);
    await screen.findByDisplayValue('Connection A');
    fireEvent.click(screen.getByRole('button', { name: 'common.save' }));
    await screen.findByText('common.failed');
    expect(change).not.toHaveBeenCalled();
  });
});
