import { browser, type Runtime, type Tabs } from 'wxt/browser';
import {
  SITE_ICON_STORAGE_KEY,
  PRIVATE_SITE_ICON_ORIGINAL_KEY,
  SITE_ICON_MESSAGE,
  canCustomizePageUrl,
  validateIconPattern,
  isSiteIconImage,
  getSiteIconState,
  getMatchingIconRule,
  matchesIconPattern,
  type SiteIconState,
  type SiteIconTarget,
  type SaveIconRuleRequest,
} from '~/entrypoints/common/siteIcons';

async function readTarget(target: SiteIconTarget): Promise<Tabs.Tab> {
  if (!Number.isInteger(target.tabId) || !canCustomizePageUrl(target.expectedUrl))
    throw new Error('unsupported-page');
  let tab: Tabs.Tab;
  try {
    tab = await browser.tabs.get(target.tabId);
  } catch {
    throw new Error('target-changed');
  }
  if (tab.url !== target.expectedUrl) throw new Error('target-changed');
  return tab;
}

async function contentRequest(
  tabId: number,
  action: string,
): Promise<{ url?: string; original?: string }> {
  const message = { type: SITE_ICON_MESSAGE, action };
  try {
    const reply = await browser.tabs.sendMessage(tabId, message, { frameId: 0 });
    if (reply) return reply as { url?: string; original?: string };
  } catch {
    /* Already-open pages need the newly loaded extension's content script. */
  }
  await browser.scripting.executeScript({
    target: { tabId },
    files: ['content-scripts/site-icon.js'],
  });
  return (await browser.tabs.sendMessage(tabId, message, { frameId: 0 })) as {
    url?: string;
    original?: string;
  };
}

// One bounded user operation: observe the real browser favicon, not merely a DOM reply.
function verifyNativeIcon(
  target: SiteIconTarget,
  iconDataUrl: string,
  apply: () => Promise<void>,
): Promise<void> {
  return new Promise((resolve, reject) => {
    let finished = false;
    const finish = (error?: string) => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      browser.tabs.onUpdated.removeListener(updated);
      browser.tabs.onRemoved.removeListener(removed);
      if (error) reject(new Error(error));
      else resolve();
    };
    const inspect = (tab: Tabs.Tab) => {
      if (tab.url !== target.expectedUrl) finish('target-changed');
      else if (tab.favIconUrl === iconDataUrl) finish();
    };
    const updated = (
      tabId: number,
      _changes: Tabs.OnUpdatedChangeInfoType,
      tab: Tabs.Tab,
    ) => {
      if (tabId === target.tabId) inspect(tab);
    };
    const removed = (tabId: number) => {
      if (tabId === target.tabId) finish('target-changed');
    };
    const timeout = setTimeout(() => finish('icon-blocked'), 1500);
    browser.tabs.onUpdated.addListener(updated);
    browser.tabs.onRemoved.addListener(removed);
    void apply()
      .then(() => readTarget(target))
      .then(inspect)
      .catch(error => {
        finish(error instanceof Error ? error.message : 'page-unavailable');
      });
  });
}

async function rememberOriginal(state: SiteIconState, tab: Tabs.Tab, href?: string) {
  if (
    !tab.url ||
    !href ||
    state.knownIcons.includes(href) ||
    !/^(https?:|data:image\/)/i.test(href)
  )
    return;
  if (tab.incognito) {
    const values = await browser.storage.session.get(PRIVATE_SITE_ICON_ORIGINAL_KEY);
    const originals = (values[PRIVATE_SITE_ICON_ORIGINAL_KEY] || {}) as Record<
      string,
      string
    >;
    if (originals[tab.url] !== href)
      await browser.storage.session.set({
        [PRIVATE_SITE_ICON_ORIGINAL_KEY]: { ...originals, [tab.url]: href },
      });
  } else {
    state.originalFavicons[tab.url] = href;
  }
}

async function refreshOpenPages() {
  const tabs = await browser.tabs.query({});
  await Promise.allSettled(
    tabs
      .filter(tab => tab.id !== undefined && canCustomizePageUrl(tab.url))
      .map(tab => contentRequest(tab.id!, 'refresh')),
  );
}

export function initSiteIcons() {
  let pending: Promise<unknown> = Promise.resolve();
  const enqueue = <T>(run: () => Promise<T>): Promise<T> => {
    const result = pending.then(run);
    pending = result.catch(() => {});
    return result;
  };

  async function mutate(
    action: 'save' | 'delete',
    data: SaveIconRuleRequest & { id?: string },
  ) {
    const tab = await readTarget(data);
    let probe: { url?: string; original?: string };
    try {
      probe = await contentRequest(data.tabId, 'probe');
    } catch {
      throw new Error('page-unavailable');
    }
    if (!probe || probe.url !== data.expectedUrl) throw new Error('target-changed');
    const state = await getSiteIconState({ includePrivateOriginals: false });
    const previousRules = state.rules;
    if (action === 'save') {
      if (!['page', 'custom', 'site'].includes(data.scope))
        throw new Error('invalid-pattern');
      const pattern =
        data.pattern ??
        (data.scope === 'site' ? new URL(data.expectedUrl).origin : data.expectedUrl);
      if (!validateIconPattern(data.scope, pattern)) throw new Error('invalid-pattern');
      if (!isSiteIconImage(data.iconDataUrl)) throw new Error('invalid-image');
      const edited =
        data.editingRuleId === undefined
          ? undefined
          : state.rules.find(rule => rule.id === data.editingRuleId);
      if (data.editingRuleId !== undefined && !edited) throw new Error('invalid-pattern');
      const replacedId = edited?.scope === data.scope ? edited.id : undefined;
      state.rules = state.rules.filter(
        rule =>
          rule.id !== replacedId &&
          (rule.scope !== data.scope || rule.pattern !== pattern),
      );
      state.rules.push({
        id: replacedId || crypto.randomUUID(),
        scope: data.scope,
        pattern,
        iconDataUrl: data.iconDataUrl,
      });
      if (!state.knownIcons.includes(data.iconDataUrl))
        state.knownIcons.push(data.iconDataUrl);
      await rememberOriginal(state, tab, probe.original || tab.favIconUrl);
    } else {
      if (typeof data.id !== 'string') throw new Error('invalid-pattern');
      state.rules = state.rules.filter(rule => rule.id !== data.id);
    }
    await readTarget(data);
    try {
      await browser.storage.local.set({ [SITE_ICON_STORAGE_KEY]: state });
    } catch {
      throw new Error('storage-failed');
    }
    const applyTarget = async () => {
      let reply: { url?: string };
      try {
        reply = await contentRequest(data.tabId, 'refresh');
      } catch {
        throw new Error('page-unavailable');
      }
      if (reply?.url !== data.expectedUrl) throw new Error('target-changed');
    };
    const matched = getMatchingIconRule(state.rules, data.expectedUrl);
    const savedMatchesTarget =
      action === 'save' && matchesIconPattern(state.rules.at(-1)!, data.expectedUrl);
    try {
      if (savedMatchesTarget && matched)
        await verifyNativeIcon(data, matched.iconDataUrl, applyTarget);
      else await applyTarget();
    } catch (error) {
      state.rules = previousRules;
      try {
        await browser.storage.local.set({ [SITE_ICON_STORAGE_KEY]: state });
      } catch {
        throw new Error('storage-failed');
      }
      void refreshOpenPages();
      throw error;
    }
    void refreshOpenPages();
    return { state, applied: action === 'save' ? savedMatchesTarget : !!matched };
  }

  browser.runtime.onMessage.addListener(
    (message: unknown, sender: Runtime.MessageSender) => {
      if (
        !message ||
        typeof message !== 'object' ||
        !('type' in message) ||
        message.type !== SITE_ICON_MESSAGE
      )
        return;
      const { action, data } = message as { action?: string; data?: unknown };
      if (action === 'save' || action === 'delete') {
        if (
          sender.id !== browser.runtime.id ||
          !sender.url?.startsWith(browser.runtime.getURL('/'))
        )
          return Promise.resolve({ error: 'unsupported-page' });
        return enqueue(async () => {
          try {
            if (!data || typeof data !== 'object') throw new Error('invalid-pattern');
            return await mutate(action, data as SaveIconRuleRequest & { id?: string });
          } catch (error) {
            return { error: error instanceof Error ? error.message : 'page-unavailable' };
          }
        });
      }
      if (action === 'original') {
        if (sender.id !== browser.runtime.id || !sender.tab?.id || sender.frameId !== 0)
          return;
        return enqueue(async () => {
          const value = data as { url?: string; href?: string } | undefined;
          const tab = await browser.tabs.get(sender.tab!.id!);
          if (!value || tab.url !== value.url || !canCustomizePageUrl(tab.url)) return;
          const state = await getSiteIconState({ includePrivateOriginals: false });
          const privateValues = tab.incognito
            ? await browser.storage.session.get(PRIVATE_SITE_ICON_ORIGINAL_KEY)
            : undefined;
          const original = tab.incognito
            ? (
                privateValues?.[PRIVATE_SITE_ICON_ORIGINAL_KEY] as
                  | Record<string, string>
                  | undefined
              )?.[tab.url!]
            : state.originalFavicons[tab.url!];
          if (
            (!getMatchingIconRule(state.rules, tab.url!) && !original) ||
            !value.href ||
            state.knownIcons.includes(value.href) ||
            original === value.href
          )
            return;
          await rememberOriginal(state, tab, value.href);
          if (!tab.incognito)
            await browser.storage.local.set({ [SITE_ICON_STORAGE_KEY]: state });
        })
          .then(() => ({ ok: true }))
          .catch(() => ({ ok: false }));
      }
    },
  );

  browser.tabs.onUpdated.addListener((tabId, changes, tab) => {
    if ((changes.url || changes.status === 'complete') && canCustomizePageUrl(tab.url)) {
      void contentRequest(tabId, 'refresh').catch(() => {});
    }
  });
  // Reinject only this lightweight script; never reload the user's tabs on extension reload.
  void refreshOpenPages();
}
