import { browser } from 'wxt/browser';

export const SITE_ICON_STORAGE_KEY = 'siteIconState';
export const PRIVATE_SITE_ICON_ORIGINAL_KEY = 'siteIconPrivateOriginals';
export const SITE_ICON_MESSAGE = 'woootab:site-icon';
export type SiteIconScope = 'page' | 'custom' | 'site';
export type IconScope = SiteIconScope;
export interface SiteIconRule {
  id: string;
  scope: SiteIconScope;
  pattern: string;
  iconDataUrl: string;
}
export interface SiteIconState {
  rules: SiteIconRule[];
  originalFavicons: Record<string, string>;
  knownIcons: string[];
}
export interface SiteIconTarget {
  tabId: number;
  expectedUrl: string;
}
export interface SaveIconRuleRequest extends SiteIconTarget {
  scope: SiteIconScope;
  pattern?: string;
  editingRuleId?: string;
  iconDataUrl: string;
}
export const emptySiteIconState = (): SiteIconState => ({
  rules: [],
  originalFavicons: {},
  knownIcons: [],
});

export function canCustomizePageUrl(value?: string): boolean {
  try {
    const url = new URL(value || '');
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password &&
      url.hostname !== 'chromewebstore.google.com' &&
      !(url.hostname === 'chrome.google.com' && url.pathname.startsWith('/webstore'))
    );
  } catch {
    return false;
  }
}

export function validateIconPattern(scope: SiteIconScope, pattern: string): boolean {
  if (!pattern || pattern.trim() !== pattern || /[\s\u0000-\u001f]/.test(pattern))
    return false;
  if (scope === 'custom') {
    if (pattern.length > 2048 || !/^https?:\/\//.test(pattern)) return false;
    // Only * is special. Require an explicit host; wildcards may cover subdomains.
    const authority = pattern.match(/^https?:\/\/([^/?#]+)/)?.[1];
    if (!authority || authority === '*' || !/[a-z0-9]/i.test(authority)) return false;
    return canCustomizePageUrl(pattern.replaceAll('*', 'wildcard'));
  }
  if (!canCustomizePageUrl(pattern)) return false;
  return scope === 'page' || (scope === 'site' && new URL(pattern).origin === pattern);
}

export function matchesIconPattern(
  rule: Pick<SiteIconRule, 'scope' | 'pattern'>,
  value: string,
): boolean {
  if (!canCustomizePageUrl(value)) return false;
  if (rule.scope === 'site') return new URL(value).origin === rule.pattern;
  if (rule.scope === 'page') return value === rule.pattern;
  const escaped = rule.pattern
    .split('*')
    .map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('.*');
  return new RegExp(`^${escaped}$`).test(value);
}

export function getMatchingIconRule(
  rules: SiteIconRule[],
  value: string,
): SiteIconRule | undefined {
  for (const scope of ['page', 'custom', 'site'] as const) {
    const match = [...rules]
      .reverse()
      .find(rule => rule.scope === scope && matchesIconPattern(rule, value));
    if (match) return match;
  }
}

// Only normalized small PNG payloads may cross into the content script.
export function isSiteIconImage(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    value.length > 100000 ||
    !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(value)
  )
    return false;
  try {
    const data = atob(value.slice('data:image/png;base64,'.length));
    if (
      data.length < 33 ||
      data.slice(0, 8) !== '\x89PNG\r\n\x1a\n' ||
      data.slice(12, 16) !== 'IHDR'
    )
      return false;
    const size = (offset: number) =>
      Array.from(data.slice(offset, offset + 4)).reduce(
        (n, c) => n * 256 + c.charCodeAt(0),
        0,
      );
    return size(16) > 0 && size(16) <= 128 && size(20) > 0 && size(20) <= 128;
  } catch {
    return false;
  }
}

// Content scripts cannot read session storage. Only trusted incognito extension
// pages merge private originals; the background explicitly requests the raw local state before writes.
function canReadPrivateOriginals() {
  return (
    browser.extension.inIncognitoContext &&
    !['http:', 'https:'].includes(globalThis.location?.protocol)
  );
}
export async function getSiteIconState(
  options: { includePrivateOriginals?: boolean } = {},
): Promise<SiteIconState> {
  const data = await browser.storage.local.get(SITE_ICON_STORAGE_KEY);
  const state =
    (data[SITE_ICON_STORAGE_KEY] as SiteIconState | undefined) || emptySiteIconState();
  if (options.includePrivateOriginals !== false && canReadPrivateOriginals()) {
    const values = await browser.storage.session.get(PRIVATE_SITE_ICON_ORIGINAL_KEY);
    return {
      ...state,
      originalFavicons: {
        ...state.originalFavicons,
        ...(values[PRIVATE_SITE_ICON_ORIGINAL_KEY] as Record<string, string> | undefined),
      },
    };
  }
  return state;
}
export function watchSiteIconState(callback: (state: SiteIconState) => void): () => void {
  let active = true;
  const listener = (changes: Record<string, { newValue?: unknown }>, area: string) => {
    const localChanged = area === 'local' && changes[SITE_ICON_STORAGE_KEY];
    const privateChanged =
      canReadPrivateOriginals() &&
      area === 'session' &&
      changes[PRIVATE_SITE_ICON_ORIGINAL_KEY];
    if (!localChanged && !privateChanged) return;
    if (canReadPrivateOriginals()) {
      void getSiteIconState()
        .then(state => {
          if (active) callback(state);
        })
        .catch(() => {});
    } else if (localChanged) {
      callback(
        (changes[SITE_ICON_STORAGE_KEY].newValue as SiteIconState) ||
          emptySiteIconState(),
      );
    }
  };
  browser.storage.onChanged.addListener(listener);
  return () => {
    active = false;
    browser.storage.onChanged.removeListener(listener);
  };
}
async function requestSiteIcon(action: string, data: unknown): Promise<SiteIconState> {
  const result = (await browser.runtime.sendMessage({
    type: SITE_ICON_MESSAGE,
    action,
    data,
  })) as { state?: SiteIconState; error?: string } | undefined;
  if (!result?.state || result.error)
    throw new Error(result?.error || 'page-unavailable');
  return canReadPrivateOriginals() ? getSiteIconState() : result.state;
}
export const saveIconRule = (data: SaveIconRuleRequest) => requestSiteIcon('save', data);
export const deleteIconRule = (data: SiteIconTarget & { id: string }) =>
  requestSiteIcon('delete', data);

export function getPageOriginalIcon(
  pageUrl: string,
  candidate: string | undefined,
  state: SiteIconState,
): string {
  return candidate && !state.knownIcons.includes(candidate)
    ? candidate
    : state.originalFavicons[pageUrl] || '';
}
