import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { browser, type Runtime } from 'wxt/browser';
import { fakeBrowser } from 'wxt/testing';
import { initSiteIcons } from '../siteIcons';
import {
  SITE_ICON_MESSAGE,
  SITE_ICON_STORAGE_KEY,
  getSiteIconState,
  getMatchingIconRule,
} from '~/entrypoints/common/siteIcons';

const png =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1ZkAAAAASUVORK5CYII=';
const url = 'https://example.test/page?q=1#route';
const tab = {
  id: 10,
  url,
  index: 0,
  windowId: 1,
  incognito: false,
  active: true,
  pinned: false,
  highlighted: false,
};
const sender = () => ({
  id: browser.runtime.id,
  url: browser.runtime.getURL('/popup.html'),
});
let listener: (message: unknown, sender: unknown) => Promise<unknown> | undefined;
const request = (action: string, data: unknown, from: Runtime.MessageSender = sender()) =>
  listener({ type: SITE_ICON_MESSAGE, action, data }, from);
const save = () =>
  request('save', {
    tabId: 10,
    expectedUrl: url,
    scope: 'page',
    pattern: url,
    iconDataUrl: png,
  });

beforeEach(() => {
  fakeBrowser.reset();
  browser.extension.inIncognitoContext = false;
  vi.spyOn(browser.runtime.onMessage, 'addListener').mockImplementation(fn => {
    listener = fn as unknown as typeof listener;
  });
  vi.spyOn(browser.tabs, 'query').mockResolvedValue([]);
  vi.spyOn(browser.tabs, 'get').mockResolvedValue({ ...tab, favIconUrl: png });
  vi.spyOn(browser.tabs, 'sendMessage').mockResolvedValue({
    url,
    original: 'https://example.test/original.ico',
  });
  vi.spyOn(browser.scripting, 'executeScript').mockResolvedValue([]);
  initSiteIcons();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  browser.extension.inIncognitoContext = false;
});

describe('后台图标写入和页面操作边界', () => {
  it('保存绑定的目标并持久记录原图，删除后knownIcons仍保留且不关闭/聚焦页面', async () => {
    expect(await save()).toHaveProperty('state.rules.0.pattern', url);
    const saved = await getSiteIconState();
    expect(saved.originalFavicons[url]).toBe('https://example.test/original.ico');
    expect(
      await request('delete', { tabId: 10, expectedUrl: url, id: saved.rules[0].id }),
    ).toHaveProperty('state.rules', []);
    expect((await getSiteIconState()).knownIcons).toEqual([png]);
    expect(browser.tabs.sendMessage).toHaveBeenCalledWith(
      10,
      expect.objectContaining({ action: 'refresh' }),
      { frameId: 0 },
    );
  });
  it('关闭/导航的目标、保护页面和不能注入的页面均不写规则', async () => {
    vi.mocked(browser.tabs.get).mockResolvedValueOnce({
      ...tab,
      url: 'https://other.test/',
    });
    expect(await save()).toEqual({ error: 'target-changed' });
    expect(
      await request('save', {
        tabId: 10,
        expectedUrl: 'chrome://settings',
        scope: 'page',
        iconDataUrl: png,
      }),
    ).toEqual({ error: 'unsupported-page' });
    vi.mocked(browser.tabs.sendMessage).mockRejectedValue(new Error('no receiver'));
    vi.mocked(browser.scripting.executeScript).mockRejectedValue(
      new Error('cannot access'),
    );
    expect(await save()).toEqual({ error: 'page-unavailable' });
    expect((await getSiteIconState()).rules).toEqual([]);
  });
  it('网页发来的写操作被拒绝，内容脚本仅能报告自己当前页面原图', async () => {
    const contentSender = { id: browser.runtime.id, url, tab, frameId: 0 };
    expect(
      await request(
        'save',
        { tabId: 10, expectedUrl: url, scope: 'page', iconDataUrl: png },
        contentSender,
      ),
    ).toEqual({ error: 'unsupported-page' });
    await save();
    await request(
      'original',
      { url: 'https://other.test/', href: 'https://bad.test/icon.png' },
      contentSender,
    );
    expect((await getSiteIconState()).originalFavicons[url]).toBe(
      'https://example.test/original.ico',
    );
    await request(
      'original',
      { url, href: 'https://example.test/new.png' },
      contentSender,
    );
    expect((await getSiteIconState()).originalFavicons[url]).toBe(
      'https://example.test/new.png',
    );
    await request('original', { url, href: png }, contentSender);
    expect((await getSiteIconState()).originalFavicons[url]).toBe(
      'https://example.test/new.png',
    );
    const state = await getSiteIconState();
    await request('delete', { tabId: 10, expectedUrl: url, id: state.rules[0].id });
    await request(
      'original',
      { url, href: 'https://example.test/after-delete.png' },
      contentSender,
    );
    expect((await getSiteIconState()).originalFavicons[url]).toBe(
      'https://example.test/after-delete.png',
    );
  });
  it('用户保存期间发生导航会被第二次读取拦截，不持久写入', async () => {
    vi.mocked(browser.tabs.get)
      .mockResolvedValueOnce(tab)
      .mockResolvedValueOnce({ ...tab, url: 'https://example.test/next' });
    expect(await save()).toEqual({ error: 'target-changed' });
    expect((await getSiteIconState()).rules).toEqual([]);
  });
  it('持久化失败不会返回成功，后续重试仍可执行', async () => {
    const set = vi
      .spyOn(browser.storage.local, 'set')
      .mockRejectedValueOnce(new Error('disk full'));
    expect(await save()).toEqual({ error: 'storage-failed' });
    expect((await getSiteIconState()).rules).toEqual([]);
    set.mockRestore();
    expect(await save()).toHaveProperty('state.rules.0.pattern', url);
  });
  it('无痕页面原图只在session中保留，不写普通本地URL记录', async () => {
    vi.mocked(browser.tabs.get).mockResolvedValue({
      ...tab,
      incognito: true,
      favIconUrl: png,
    });
    await save();
    expect((await getSiteIconState()).originalFavicons).toEqual({});
    expect(await browser.storage.session.get('siteIconPrivateOriginals')).toEqual({
      siteIconPrivateOriginals: { [url]: 'https://example.test/original.ico' },
    });
  });
  it('接收不完整图像不会改写既有规则，仍允许匹配包含字面星号的页面URL', async () => {
    await save();
    const before = await browser.storage.local.get(SITE_ICON_STORAGE_KEY);
    expect(
      await request('save', {
        tabId: 10,
        expectedUrl: url,
        scope: 'page',
        iconDataUrl: 'data:image/png;base64,AAAA',
      }),
    ).toEqual({ error: 'invalid-image' });
    expect(await browser.storage.local.get(SITE_ICON_STORAGE_KEY)).toEqual(before);
  });
  it('同范围编辑会替换旧自定义匹配，收窄后旧页面不再命中', async () => {
    const base = { tabId: 10, expectedUrl: url, scope: 'custom', iconDataUrl: png };
    await request('save', { ...base, pattern: 'https://example.test/*' });
    const before = await getSiteIconState();
    const editingRuleId = before.rules[0].id;
    await request('save', {
      ...base,
      pattern: 'https://example.test/news/*',
      editingRuleId,
    });
    const state = await getSiteIconState();
    expect(state.rules).toHaveLength(1);
    expect(state.rules[0].id).toBe(editingRuleId);
    expect(getMatchingIconRule(state.rules, 'https://example.test/shop')).toBeUndefined();
    expect(getMatchingIconRule(state.rules, 'https://example.test/news/latest')?.id).toBe(
      editingRuleId,
    );
  });

  it('编辑收窄到已有匹配时移除重复，切换范围保留原规则，失效编辑ID不写入', async () => {
    const base = { tabId: 10, expectedUrl: url, scope: 'custom', iconDataUrl: png };
    await request('save', { ...base, pattern: 'https://example.test/*' });
    const originalId = (await getSiteIconState()).rules[0].id;
    await request('save', { ...base, pattern: 'https://example.test/news/*' });
    await request('save', {
      ...base,
      pattern: 'https://example.test/news/*',
      editingRuleId: originalId,
    });
    expect((await getSiteIconState()).rules.map(rule => rule.id)).toEqual([originalId]);
    await request('save', {
      ...base,
      scope: 'site',
      pattern: 'https://example.test',
      editingRuleId: originalId,
    });
    const before = await getSiteIconState();
    expect(before.rules.map(rule => rule.scope)).toEqual(['custom', 'site']);
    expect(
      await request('save', {
        ...base,
        pattern: 'https://example.test/other/*',
        editingRuleId: 'deleted',
      }),
    ).toEqual({ error: 'invalid-pattern' });
    expect(await getSiteIconState()).toEqual(before);
  });
  it('无痕后台保存时不把已存在的私有session原图合并写回local', async () => {
    browser.extension.inIncognitoContext = true;
    vi.mocked(browser.tabs.get).mockResolvedValue({
      ...tab,
      incognito: true,
      favIconUrl: png,
    });
    await browser.storage.session.set({
      siteIconPrivateOriginals: { 'https://private.test/history': 'private.ico' },
    });
    await save();
    const values = await browser.storage.local.get(SITE_ICON_STORAGE_KEY);
    expect(values[SITE_ICON_STORAGE_KEY]).toMatchObject({ originalFavicons: {} });
    expect((await getSiteIconState()).originalFavicons).toEqual({
      'https://private.test/history': 'private.ico',
      [url]: 'https://example.test/original.ico',
    });
    const state = await getSiteIconState();
    await request('delete', { tabId: 10, expectedUrl: url, id: state.rules[0].id });
    await request(
      'original',
      { url, href: 'https://example.test/private-new.ico' },
      { id: browser.runtime.id, url, tab: { ...tab, incognito: true }, frameId: 0 },
    );
    expect((await getSiteIconState()).originalFavicons[url]).toBe(
      'https://example.test/private-new.ico',
    );
    expect(
      (await browser.storage.local.get(SITE_ICON_STORAGE_KEY))[SITE_ICON_STORAGE_KEY],
    ).toMatchObject({ originalFavicons: {} });
  });
  it('浏览器安全策略阻止实际favicon时返回失败并恢复原规则，不以DOM回执冒充成功', async () => {
    await save();
    const before = (await getSiteIconState()).rules;
    vi.useFakeTimers();
    vi.mocked(browser.tabs.get).mockResolvedValue({
      ...tab,
      favIconUrl: 'https://example.test/original.ico',
    });
    const result = save();
    await vi.advanceTimersByTimeAsync(1500);
    expect(await result).toEqual({ error: 'icon-blocked' });
    expect((await getSiteIconState()).rules).toEqual(before);
  });
  it('实际favicon事件能确认成功，非匹配custom不等待变化', async () => {
    vi.mocked(browser.tabs.get).mockResolvedValue({
      ...tab,
      favIconUrl: 'https://example.test/original.ico',
    });
    vi.mocked(browser.tabs.sendMessage).mockImplementation(async (_id, message) => {
      if ((message as { action?: string }).action === 'refresh')
        queueMicrotask(() => {
          void fakeBrowser.tabs.onUpdated.trigger(
            10,
            { favIconUrl: png },
            { ...tab, favIconUrl: png },
          );
        });
      return { url, original: 'https://example.test/original.ico' };
    });
    expect(await save()).toHaveProperty('state.rules.0.pattern', url);
    vi.mocked(browser.tabs.sendMessage).mockResolvedValue({ url });
    expect(
      await request('save', {
        tabId: 10,
        expectedUrl: url,
        scope: 'custom',
        pattern: 'https://other.test/*',
        iconDataUrl: png,
      }),
    ).toHaveProperty('state.rules.1.pattern', 'https://other.test/*');
  });
  it('等待实际favicon期间目标导航立即失败，规则恢复且不等待超时', async () => {
    vi.mocked(browser.tabs.get).mockResolvedValue({
      ...tab,
      favIconUrl: 'https://example.test/original.ico',
    });
    vi.mocked(browser.tabs.sendMessage).mockImplementation(async (_id, message) => {
      if ((message as { action?: string }).action === 'refresh')
        queueMicrotask(() => {
          void fakeBrowser.tabs.onUpdated.trigger(
            10,
            { favIconUrl: 'native' },
            { ...tab, url: 'https://other.test/' },
          );
        });
      return { url, original: 'https://example.test/original.ico' };
    });
    expect(await save()).toEqual({ error: 'target-changed' });
    expect((await getSiteIconState()).rules).toEqual([]);
  });
});
