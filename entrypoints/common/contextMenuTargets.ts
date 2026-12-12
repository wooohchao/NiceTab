import type { SendTargetProps } from '~/entrypoints/types';
import { ENUM_SETTINGS_PROPS } from './constants';
import { settingsUtils, tabListUtils } from './storage';
import { isDomainAllowed } from './utils';

const RECENT_KEY = 'contextMenuRecentGroups';
const DOMAIN_KEY = 'contextMenuOwnedDomainRules';
export const RECENT_GROUP_LIMIT = 15;
export type MenuGroupRef = Required<
  Pick<SendTargetProps, 'targetTagId' | 'targetGroupId'>
>;
const sameRef = (a: MenuGroupRef, b: MenuGroupRef) =>
  a.targetTagId === b.targetTagId && a.targetGroupId === b.targetGroupId;

export async function getRecentMenuGroups() {
  const tags = await tabListUtils.getTagList();
  const groups = tags.flatMap(tag =>
    tag.groupList.map(group => ({
      targetTagId: tag.tagId,
      targetGroupId: group.groupId,
      groupName: group.groupName,
      tagName: tag.tagName,
    })),
  );
  // 旧导入数据若重复 ID，无法准确定位的条目不提供快捷写入。
  const unique = groups.filter(
    group => groups.filter(other => sameRef(group, other)).length === 1,
  );
  const stored = (await browser.storage.local.get(RECENT_KEY))[RECENT_KEY] as
    | MenuGroupRef[]
    | undefined;
  const recent = (stored || []).filter(
    (ref, i, all) =>
      unique.some(group => sameRef(group, ref)) &&
      all.findIndex(other => sameRef(ref, other)) === i,
  );
  if (JSON.stringify(recent) !== JSON.stringify(stored || []))
    await browser.storage.local.set({ [RECENT_KEY]: recent });
  return [
    ...recent.map(ref => unique.find(group => sameRef(group, ref))!),
    ...unique.filter(group => !recent.some(ref => sameRef(group, ref))),
  ].slice(0, RECENT_GROUP_LIMIT);
}

export async function rememberMenuGroup(ref: MenuGroupRef) {
  await getRecentMenuGroups();
  const recent = ((await browser.storage.local.get(RECENT_KEY))[RECENT_KEY] ||
    []) as MenuGroupRef[];
  await browser.storage.local.set({
    [RECENT_KEY]: [ref, ...recent.filter(group => !sameRef(group, ref))]
      .slice(0, RECENT_GROUP_LIMIT)
      .map(({ targetTagId, targetGroupId }) => ({ targetTagId, targetGroupId })),
  });
}

export function getMenuHostname(url?: string) {
  try {
    const parsed = new URL(url || '');
    return /^https?:$/.test(parsed.protocol) ? parsed.hostname : '';
  } catch {
    return '';
  }
}

export function getExactDomainRule(hostname: string) {
  const escaped = hostname.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return `^https?://${escaped}(?::[0-9]+)?(?:/|$)`;
}

export async function getMenuDomainState(url?: string) {
  const hostname = getMenuHostname(url);
  const rules = ((await browser.storage.local.get(DOMAIN_KEY))[DOMAIN_KEY] ||
    {}) as Record<string, string>;
  const settings = await settingsUtils.getSettings();
  const text = settings[ENUM_SETTINGS_PROPS.EXCLUDE_DOMAINS_FOR_SENDING] || '';
  const rule = getExactDomainRule(hostname);
  const owned = rules[hostname] === rule && text.split(/\s+/).includes(rule);
  return { hostname, owned, allowed: isDomainAllowed(url, text) };
}

export async function toggleMenuDomain(url?: string) {
  const { hostname, owned, allowed } = await getMenuDomainState(url);
  if (!hostname || (!owned && !allowed)) return;
  const settings = await settingsUtils.getSettings();
  const key = ENUM_SETTINGS_PROPS.EXCLUDE_DOMAINS_FOR_SENDING;
  const text = settings[key] || '';
  const rule = getExactDomainRule(hostname);
  const rules = ((await browser.storage.local.get(DOMAIN_KEY))[DOMAIN_KEY] ||
    {}) as Record<string, string>;
  if (owned) {
    // 保留手写规则和原空白；仅移除本菜单添加的完整 token。
    settings[key] = text.replace(/\S+/g, token => (token === rule ? '' : token));
    delete rules[hostname];
  } else {
    settings[key] = text + (text && !/\s$/.test(text) ? '\n' : '') + rule;
    rules[hostname] = rule;
  }
  await settingsUtils.setSettings(settings);
  await browser.storage.local.set({ [DOMAIN_KEY]: rules });
}
