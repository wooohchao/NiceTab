import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { browser } from 'wxt/browser';
import { fakeBrowser } from 'wxt/testing';
import {
  canCustomizePageUrl,
  validateIconPattern,
  matchesIconPattern,
  getMatchingIconRule,
  getSiteIconState,
  watchSiteIconState,
  getPageOriginalIcon,
  isSiteIconImage,
  SITE_ICON_STORAGE_KEY,
  PRIVATE_SITE_ICON_ORIGINAL_KEY,
  type SiteIconRule,
} from '../siteIcons';

const rule = (
  scope: SiteIconRule['scope'],
  pattern: string,
  id = pattern,
): SiteIconRule => ({ id, scope, pattern, iconDataUrl: id });

describe('网站图标规则', () => {
  beforeEach(() => {
    fakeBrowser.reset();
    browser.extension.inIncognitoContext = false;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    browser.extension.inIncognitoContext = false;
  });
  it('站点只匹配协议、完整域名和端口，不误匹配子域', () => {
    const r = rule('site', 'https://example.com:8443');
    expect(matchesIconPattern(r, 'https://example.com:8443/a?q=1#b')).toBe(true);
    for (const url of [
      'http://example.com:8443/',
      'https://example.com/',
      'https://sub.example.com:8443/',
    ])
      expect(matchesIconPattern(r, url)).toBe(false);
  });
  it('页面范围保留查询和hash路由', () => {
    const r = rule('page', 'https://example.com/a?q=1#route');
    expect(matchesIconPattern(r, r.pattern)).toBe(true);
    const literal = rule('page', 'https://example.com/a*?q=*#*');
    expect(validateIconPattern('page', literal.pattern)).toBe(true);
    expect(matchesIconPattern(literal, literal.pattern)).toBe(true);
    expect(matchesIconPattern(literal, 'https://example.com/abc?q=x#y')).toBe(false);
    for (const url of [
      'https://example.com/a?q=2#route',
      'https://example.com/a?q=1#other',
      'https://example.com/a',
    ])
      expect(matchesIconPattern(r, url)).toBe(false);
  });
  it('自定义只解释星号，其他正则符号按文字处理', () => {
    const r = rule('custom', 'https://example.com/a+b*(x)?q=[1]#*');
    expect(matchesIconPattern(r, 'https://example.com/a+b-test(x)?q=[1]#r')).toBe(true);
    expect(matchesIconPattern(r, 'https://exampleXcom/ab-testx?q=1#r')).toBe(false);
    for (const pattern of [
      '',
      '*',
      'https://*/*',
      'file://example/*',
      'https://example.com/ a',
      'https://user:pass@example.com/*',
    ])
      expect(validateIconPattern('custom', pattern)).toBe(false);
    expect(validateIconPattern('custom', 'https://*.example.com/*')).toBe(true);
  });
  it('页面优先、自定义其次、同级最近保存优先，删除后逐级回退', () => {
    const url = 'https://example.com/a';
    const site = rule('site', 'https://example.com');
    const old = rule('custom', 'https://example.com/*', 'old');
    const recent = rule('custom', 'https://example.com/a*', 'recent');
    const page = rule('page', url);
    expect(getMatchingIconRule([page, site, old, recent], url)).toEqual(page);
    expect(getMatchingIconRule([site, old, recent], url)).toEqual(recent);
    expect(getMatchingIconRule([site, old], url)).toEqual(old);
    expect(getMatchingIconRule([site], url)).toEqual(site);
  });
  it('保护页、账号密码URL不可改；PNG必须是受限尺寸', () => {
    for (const url of [
      'chrome://settings',
      'file:///a',
      'https://chromewebstore.google.com/detail/a',
      'https://chrome.google.com/webstore/detail/a',
    ])
      expect(canCustomizePageUrl(url)).toBe(false);
    expect(isSiteIconImage('data:image/svg+xml,<svg/>')).toBe(false);
    expect(isSiteIconImage('data:image/png;base64,AAAA')).toBe(false);
    expect(
      isSiteIconImage(
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a1ZkAAAAASUVORK5CYII=',
      ),
    ).toBe(true);
  });
  it('本地持久化和跨页面监听保留knownIcons，原图不会返回自定义PNG', async () => {
    const state = {
      rules: [rule('site', 'https://example.com')],
      knownIcons: ['custom'],
      originalFavicons: { 'https://example.com/a': 'original' },
    };
    const changes: unknown[] = [];
    const stop = watchSiteIconState(value => changes.push(value));
    await fakeBrowser.storage.local.set({ [SITE_ICON_STORAGE_KEY]: state });
    expect(await getSiteIconState()).toEqual(state);
    expect(changes).toEqual([state]);
    expect(getPageOriginalIcon('https://example.com/a', 'custom', state)).toBe(
      'original',
    );
    expect(getPageOriginalIcon('https://example.com/a', 'new-native', state)).toBe(
      'new-native',
    );
    stop();
  });
  it('普通窗口不读无痕session，也不响应无痕原图变化', async () => {
    await browser.storage.session.set({
      [PRIVATE_SITE_ICON_ORIGINAL_KEY]: { 'https://private.test/': 'private.ico' },
    });
    const read = vi.spyOn(browser.storage.session, 'get');
    const callback = vi.fn();
    const stop = watchSiteIconState(callback);
    expect((await getSiteIconState()).originalFavicons).toEqual({});
    await browser.storage.session.set({
      [PRIVATE_SITE_ICON_ORIGINAL_KEY]: { 'https://private.test/other': 'other.ico' },
    });
    expect(read).not.toHaveBeenCalled();
    expect(callback).not.toHaveBeenCalled();
    stop();
  });
  it('无痕扩展页读取和监听私有原图，但原始local状态仍无私有URL', async () => {
    browser.extension.inIncognitoContext = true;
    vi.stubGlobal('location', { protocol: 'chrome-extension:' });
    await browser.storage.session.set({
      [PRIVATE_SITE_ICON_ORIGINAL_KEY]: { 'https://private.test/': 'private.ico' },
    });
    expect((await getSiteIconState()).originalFavicons).toEqual({
      'https://private.test/': 'private.ico',
    });
    expect(
      (await getSiteIconState({ includePrivateOriginals: false })).originalFavicons,
    ).toEqual({});
    const callback = vi.fn();
    const stop = watchSiteIconState(callback);
    await browser.storage.session.set({
      [PRIVATE_SITE_ICON_ORIGINAL_KEY]: { 'https://private.test/': 'new.ico' },
    });
    await vi.waitFor(() =>
      expect(callback).toHaveBeenLastCalledWith(
        expect.objectContaining({
          originalFavicons: { 'https://private.test/': 'new.ico' },
        }),
      ),
    );
    stop();
    expect(await browser.storage.local.get(SITE_ICON_STORAGE_KEY)).toEqual({
      [SITE_ICON_STORAGE_KEY]: undefined,
    });
  });
  it('无痕内容脚本不尝试读取仅可信上下文可用的session API', async () => {
    browser.extension.inIncognitoContext = true;
    vi.stubGlobal('location', { protocol: 'https:' });
    const read = vi.spyOn(browser.storage.session, 'get');
    expect((await getSiteIconState()).originalFavicons).toEqual({});
    expect(read).not.toHaveBeenCalled();
  });
});
