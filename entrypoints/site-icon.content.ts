import { browser } from 'wxt/browser';
import {
  SITE_ICON_MESSAGE,
  getSiteIconState,
  getMatchingIconRule,
  watchSiteIconState,
  type SiteIconState,
} from './common/siteIcons';
import { createSiteIconDocument } from './common/siteIconDocument';

export default defineContentScript({
  matches: ['http://*/*', 'https://*/*'],
  runAt: 'document_start',
  main(ctx) {
    let state: SiteIconState;
    let lastReport = '';
    const customizedPages = new Set<string>();
    const controller = createSiteIconDocument(document, href => {
      const url = location.href;
      if (
        !ctx.isValid ||
        !state ||
        (!getMatchingIconRule(state.rules, url) &&
          !state.originalFavicons[url] &&
          !customizedPages.has(url)) ||
        lastReport === `${url} ${href}`
      )
        return;
      lastReport = `${url} ${href}`;
      void browser.runtime
        .sendMessage({ type: SITE_ICON_MESSAGE, action: 'original', data: { url, href } })
        .catch(() => {});
    });
    const apply = () => {
      if (ctx.isValid && state) {
        const rule = getMatchingIconRule(state.rules, location.href);
        if (rule) customizedPages.add(location.href);
        controller.apply(rule?.iconDataUrl || '');
      }
    };
    const refresh = async () => {
      state = await getSiteIconState();
      apply();
    };
    void refresh().catch(() => {});
    const unwatch = watchSiteIconState(value => {
      state = value;
      apply();
    });
    const listener = (message: unknown) => {
      if (
        !message ||
        typeof message !== 'object' ||
        !('type' in message) ||
        message.type !== SITE_ICON_MESSAGE
      )
        return;
      const action = 'action' in message ? message.action : '';
      if (action === 'probe')
        return Promise.resolve({
          url: location.href,
          original: controller.getOriginalHref(),
        });
      if (action === 'refresh') return refresh().then(() => ({ url: location.href }));
    };
    browser.runtime.onMessage.addListener(listener);
    ctx.addEventListener(window, 'popstate', apply);
    ctx.addEventListener(window, 'hashchange', apply);
    // Chrome 102+ emits this for pushState/replaceState as well as Navigation API calls.
    const navigation = (window as unknown as { navigation?: EventTarget }).navigation;
    navigation?.addEventListener('currententrychange', apply);
    ctx.onInvalidated(() => {
      unwatch();
      browser.runtime.onMessage.removeListener(listener);
      navigation?.removeEventListener('currententrychange', apply);
      controller.dispose();
    });
  },
});
