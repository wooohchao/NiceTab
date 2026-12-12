import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import type { Tabs } from 'wxt/browser';
import { initTabEventListener } from '../handler';

const { settings } = vi.hoisted(() => ({ settings: { newTabDisplay: 'homePage' } }));
vi.mock('~/entrypoints/common/storage', () => ({
  settingsUtils: { getSettings: async () => settings },
  stateUtils: {},
  snapshotUtils: {},
}));
vi.mock('~/entrypoints/common/tabs', () => ({ default: { setPageTitle: vi.fn() } }));
beforeEach(async () => {
  fakeBrowser.reset();
  vi.spyOn(browser.action, 'setBadgeText').mockResolvedValue(undefined);
  vi.spyOn(browser.tabs, 'update').mockResolvedValue({ id: 10 } as Tabs.Tab);
  await initTabEventListener();
});
afterEach(() => {
  vi.restoreAllMocks();
});

it.each(['homePage', 'niceNewtab', 'default'])(
  '选择 %s 时后台不跳转或接管新标签页地址',
  async display => {
    settings.newTabDisplay = display;
    for (const url of ['chrome://newtab/', 'edge://newtab/', 'about:newtab']) {
      await fakeBrowser.tabs.onCreated.trigger({
        id: 10,
        url,
        status: 'loading',
      } as Tabs.Tab);
      await fakeBrowser.tabs.onUpdated.trigger(10, { url, status: 'loading' }, {
        id: 10,
        url,
        status: 'loading',
      } as Tabs.Tab);
    }
    expect(browser.tabs.update).not.toHaveBeenCalled();
  },
);
it('重复注册标签监听也不会恢复旧的新标签页跳转', async () => {
  await initTabEventListener();
  await fakeBrowser.tabs.onCreated.trigger({
    id: 10,
    pendingUrl: 'chrome://newtab/',
    url: 'about:blank',
  } as Tabs.Tab);
  expect(browser.tabs.update).not.toHaveBeenCalled();
});
