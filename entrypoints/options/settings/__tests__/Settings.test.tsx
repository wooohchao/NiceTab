// @vitest-environment happy-dom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Settings from '../index';

const state = vi.hoisted(() => ({
  current: {
    autoPinAdminTab: false,
    remoteSyncWithSettings: true,
    autoSyncTimeRanges: [['01:00', '09:00']],
  } as Record<string, unknown>,
  set: vi.fn(),
  confirm: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  blocker: { state: 'unblocked', proceed: vi.fn(), reset: vi.fn() },
  module: '' as string,
}));
vi.mock('react-router-dom', () => ({ useBlocker: () => state.blocker }));
vi.mock('antd', async source => {
  const actual = await source<typeof import('antd')>();
  return {
    ...actual,
    message: {
      ...actual.message,
      useMessage: () => [{ success: state.success, error: state.error }, null],
    },
    Modal: Object.assign(actual.Modal, {
      useModal: () => [{ confirm: state.confirm }, null],
    }),
  };
});
vi.mock('~/entrypoints/common/hooks/global', async () => ({
  GlobalContext: (await import('react')).createContext({ setSettings: vi.fn() }),
  useIntlUtls: () => ({
    $fmt: (value: string | { id: string }) =>
      typeof value === 'string' ? value : value.id,
  }),
  eventEmitter: { on: vi.fn(), off: vi.fn() },
}));
vi.mock('~/entrypoints/common/hooks/urlParams', () => ({
  default: () => ({ urlParams: { module: state.module } }),
}));
vi.mock('~/entrypoints/common/locale', () => ({
  getCustomLocaleMessages: () => ({ 'common.saveSuccess': 'saved' }),
}));
vi.mock('~/entrypoints/common/storage', () => ({
  settingsUtils: {
    getSettings: async () => ({ ...state.current }),
    setSettings: state.set,
    get settings() {
      return state.current;
    },
    initialSettings: { themeType: 'light' },
  },
  snapshotUtils: { getScheduledLimit: async () => 30 },
}));
vi.mock('~/entrypoints/common/utils', () => ({ sendRuntimeMessage: vi.fn() }));
vi.mock('~/entrypoints/common/utils/runtimeMsg', () => ({
  requestSnapshotAction: vi.fn(),
}));
vi.mock('~/entrypoints/common/tabs', () => ({ reloadOtherAdminPage: vi.fn() }));
vi.mock('../SettingsFields', async () => {
  const { Form, Switch } = await import('antd');
  return {
    default: () => (
      <Form.Item name="autoPinAdminTab" valuePropName="checked">
        <Switch aria-label="pin" />
      </Form.Item>
    ),
  };
});
beforeEach(() => {
  state.current = {
    autoPinAdminTab: false,
    remoteSyncWithSettings: true,
    autoSyncTimeRanges: [['01:00', '09:00']],
  };
  state.module = '';
  state.blocker.state = 'unblocked';
  vi.clearAllMocks();
  state.set.mockImplementation(async values => {
    state.current = values;
  });
});
afterEach(cleanup);

describe('设置保存与未保存离开', () => {
  it('dirty即时显示，保存合并旧设置，只有实际写入成功才显示已保存', async () => {
    render(<Settings />);
    await waitFor(() =>
      expect(
        (
          screen.getByRole('button', {
            name: 'settings.frozen.saveChanges',
          }) as HTMLButtonElement
        ).disabled,
      ).toBe(false),
    );
    fireEvent.click(screen.getByRole('switch', { name: 'pin' }));
    expect(screen.getByText('settings.frozen.unsaved')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'settings.frozen.saveChanges' }));
    await waitFor(() => expect(state.success).toHaveBeenCalledWith('saved'));
    expect(state.current).toMatchObject({
      autoPinAdminTab: true,
      remoteSyncWithSettings: true,
    });
    expect(screen.getByText('settings.frozen.saved')).toBeTruthy();
  });
  it('保存并离开遇到存储失败不离开且保留dirty，继续编辑/放弃各自路由行为清楚', async () => {
    const view = render(<Settings />);
    await waitFor(() =>
      expect(
        (
          screen.getByRole('button', {
            name: 'settings.frozen.saveChanges',
          }) as HTMLButtonElement
        ).disabled,
      ).toBe(false),
    );
    fireEvent.click(screen.getByRole('switch', { name: 'pin' }));
    state.blocker.state = 'blocked';
    view.rerender(<Settings />);
    state.set.mockRejectedValueOnce(new Error('write failed'));
    fireEvent.click(screen.getByRole('button', { name: 'settings.frozen.saveAndLeave' }));
    await waitFor(() => expect(state.error).toHaveBeenCalled());
    expect(state.blocker.proceed).not.toHaveBeenCalled();
    expect(screen.getByText('settings.frozen.unsaved')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'settings.frozen.stay' }));
    expect(state.blocker.reset).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'settings.frozen.discard' }));
    expect(state.blocker.proceed).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('switch', { name: 'pin' }).getAttribute('aria-checked')).toBe(
      'false',
    );
  });
  it('module query直达快照设置，不丢其他分区', async () => {
    state.module = 'snapshot';
    render(<Settings />);
    await waitFor(() =>
      expect(
        screen
          .getByRole('button', { name: 'settings.block.snapshot' })
          .getAttribute('aria-current'),
      ).toBe('page'),
    );
    expect(screen.getByRole('button', { name: 'settings.block.sync' })).toBeTruthy();
  });
  it('底部侧栏控制真实收合，并保留可重新展开的入口', async () => {
    const view = render(<Settings />);
    const button = screen.getByRole('button', { name: 'common.collapse' });
    expect(button.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(button);
    expect(view.container.querySelector('aside')?.hidden).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'common.expand' }));
    expect(view.container.querySelector('aside')?.hidden).toBe(false);
  });
});
