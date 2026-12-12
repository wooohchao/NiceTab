import { beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import { initTabEventListener } from '../handler';

const { getAllTabs } = vi.hoisted(() => ({ getAllTabs: vi.fn() }));
vi.mock('~/entrypoints/common/tabs', () => ({
  default: { getAllTabs, setPageTitle: vi.fn() },
}));
vi.mock('~/entrypoints/common/storage', () => ({
  settingsUtils: { getSettings: async () => ({ showOpenedTabCount: true }) },
  stateUtils: {},
  snapshotUtils: {},
}));

beforeEach(() => fakeBrowser.reset());

it('旧角标设置为开启，初始化与标签生命周期事件仍只清空角标', async () => {
  const badge = vi.spyOn(browser.action, 'setBadgeText').mockResolvedValue(undefined);
  await initTabEventListener();
  await fakeBrowser.tabs.onCreated.trigger({ id: 1, status: 'loading' } as any);
  await fakeBrowser.tabs.onRemoved.trigger(1, { windowId: 1, isWindowClosing: false });
  await fakeBrowser.tabs.onActivated.trigger({ tabId: 2, windowId: 1 });
  await fakeBrowser.runtime.onInstalled.trigger({ reason: 'update', temporary: false });
  expect(badge.mock.calls).toEqual(Array(5).fill([{ text: '' }]));
  expect(getAllTabs).not.toHaveBeenCalled();
});
