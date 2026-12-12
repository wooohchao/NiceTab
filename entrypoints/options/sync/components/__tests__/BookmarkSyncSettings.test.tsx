// @vitest-environment happy-dom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { fakeBrowser } from 'wxt/testing';
import BookmarkSyncSettings from '../BookmarkSyncSettings';

const state = vi.hoisted(() => ({
  backup: undefined as unknown,
  confirm: vi.fn(),
  saveBackup: vi.fn(async (_key: string, value: unknown) => {
    state.backup = value;
  }),
  settings: { remoteSyncWithBookmarks: false },
  setSettings: vi.fn(async (next: { remoteSyncWithBookmarks: boolean }) => {
    state.settings = next;
  }),
}));
vi.mock('antd', async importOriginal => {
  const actual = await importOriginal<typeof import('antd')>();
  return {
    ...actual,
    Modal: { ...actual.Modal, useModal: () => [{ confirm: state.confirm }, null] },
  };
});
vi.mock('wxt/storage', () => ({
  storage: {
    getItem: vi.fn(async () => state.backup),
    setItem: state.saveBackup,
    watch: vi.fn(() => () => {}),
  },
}));
vi.mock('~/entrypoints/common/hooks/global', () => ({
  useIntlUtls: () => ({ $fmt: (id: string) => id }),
}));
vi.mock('~/entrypoints/common/storage', () => ({
  settingsUtils: {
    getSettings: async () => state.settings,
    setSettings: state.setSettings,
  },
}));

beforeEach(() => {
  state.backup = undefined;
  fakeBrowser.reset();
  state.settings = { remoteSyncWithBookmarks: false };
  vi.clearAllMocks();
  for (const event of [
    fakeBrowser.permissions.onAdded,
    fakeBrowser.permissions.onRemoved,
  ]) {
    vi.spyOn(event, 'addListener').mockImplementation(() => {});
    vi.spyOn(event, 'removeListener').mockImplementation(() => {});
  }
  vi.spyOn(fakeBrowser.permissions, 'contains').mockResolvedValue(false);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('bookmark sync explicit permission', () => {
  it('尚未授权时展示真实说明和可点击授权入口，不显示空告警', async () => {
    render(<BookmarkSyncSettings />);
    expect(await screen.findByText('sync.bookmarks.permissionRequired')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'sync.bookmarks.authorize' })).toBeTruthy();
  });

  it('requests from a user click; rejection leaves opt-in off and allows a successful retry', async () => {
    const request = vi
      .spyOn(fakeBrowser.permissions, 'request')
      .mockResolvedValueOnce(false)
      .mockImplementationOnce(async () => {
        vi.mocked(fakeBrowser.permissions.contains).mockResolvedValue(true);
        return true;
      });
    render(<BookmarkSyncSettings />);
    const toggle = screen.getByRole('switch', { name: 'sync.bookmarks.enable' });
    expect(request).not.toHaveBeenCalled();
    fireEvent.click(toggle);
    expect(request).toHaveBeenCalledWith({ permissions: ['bookmarks'] });
    await screen.findByText('sync.bookmarks.permissionRequired');
    expect(state.setSettings).not.toHaveBeenCalled();
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(toggle);
    await waitFor(() => expect(toggle.getAttribute('aria-checked')).toBe('true'));
    expect(state.setSettings).toHaveBeenCalledTimes(1);
    expect(state.settings.remoteSyncWithBookmarks).toBe(true);
  });
  it('revoked permission exposes reauthorization and disabling does not request another grant', async () => {
    state.settings.remoteSyncWithBookmarks = true;
    const request = vi.spyOn(fakeBrowser.permissions, 'request');
    render(<BookmarkSyncSettings />);
    await screen.findByRole('button', { name: 'sync.bookmarks.authorize' });
    fireEvent.click(screen.getByRole('switch', { name: 'sync.bookmarks.enable' }));
    await waitFor(() => expect(state.settings.remoteSyncWithBookmarks).toBe(false));
    expect(request).not.toHaveBeenCalled();
  });
  it('keeps protected recovery data until the user confirms releasing protection', async () => {
    state.backup = {
      savedAt: '2026-12-10',
      recoveryRequired: true,
      snapshot: { bars: [] },
    };
    render(<BookmarkSyncSettings />);
    await screen.findByText('sync.bookmarks.recoveryProtected');
    fireEvent.click(
      screen.getByRole('button', { name: 'sync.bookmarks.releaseRecovery' }),
    );
    await waitFor(() =>
      expect(state.confirm).toHaveBeenCalledWith({
        title: 'sync.bookmarks.releaseRecovery',
        content: 'sync.bookmarks.releaseRecoveryConfirm',
      }),
    );
    expect(state.saveBackup).not.toHaveBeenCalled();
    state.confirm.mockResolvedValueOnce(true);
    fireEvent.click(
      screen.getByRole('button', { name: 'sync.bookmarks.releaseRecovery' }),
    );
    await waitFor(() =>
      expect(state.saveBackup).toHaveBeenCalledWith('local:bookmarkSyncBackup', {
        savedAt: '2026-12-10',
        recoveryRequired: false,
        snapshot: { bars: [] },
      }),
    );
  });
});
