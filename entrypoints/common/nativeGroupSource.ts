import type { Tabs } from 'wxt/browser';
import type { TagItem } from '~/entrypoints/types';
import { settingsUtils, tabListUtils } from './storage';
import { ENUM_SETTINGS_PROPS as S } from './constants';
import { isDomainAllowed } from './utils';

export const SAVE_TO_SOURCE_GROUP = 'action:saveToSourceGroup';
const sourceKey = (groupId: number) => `nativeGroupSource:${groupId}`;

// 会话存储跨扩展页面和后台共享；不把浏览器组 ID 持久化到下一次浏览器会话。
export async function recordNativeGroupSource(groupId: number, savedGroupId?: string) {
  if (import.meta.env.FIREFOX || !savedGroupId) return;
  await browser.storage.session.set({ [sourceKey(groupId)]: savedGroupId });
}

export function findSourceGroup(tags: TagItem[], groupId: string) {
  const matches = tags.flatMap(tag =>
    tag.groupList
      .filter(group => group.groupId === groupId)
      .map(group => ({ tag, group })),
  );
  // 导入的旧数据可能含重复 ID，此时不能猜测目标。
  return matches.length === 1 ? matches[0] : undefined;
}

export async function getNativeGroupSource(tab?: Tabs.Tab) {
  if (import.meta.env.FIREFOX || tab?.groupId === undefined || tab.groupId === -1) return;
  const key = sourceKey(tab.groupId);
  const values = await browser.storage.session.get(key);
  const groupId = values[key];
  if (typeof groupId !== 'string') return;
  return findSourceGroup(await tabListUtils.getTagList(), groupId);
}

export async function saveTabToSourceGroup(tab?: Tabs.Tab) {
  // 点击时重新读取浏览器状态，避免菜单创建后页面已被移到其他组。
  if (tab?.id === undefined) return false;
  const current = await browser.tabs.get(tab.id);
  const source = await getNativeGroupSource(current);
  if (!source || !current.url) return false;
  const settings = await settingsUtils.getSettings();
  if (
    (current.pinned && !settings[S.ALLOW_SEND_PINNED_TABS]) ||
    !isDomainAllowed(current.url, settings[S.EXCLUDE_DOMAINS_FOR_SENDING] || '') ||
    current.url.startsWith(browser.runtime.getURL('/'))
  )
    return false;
  const ids = await tabListUtils.requestWrite({
    type: 'saveToSourceGroup',
    groupId: source.group.groupId,
    tab: tabListUtils.transformTabItem(current),
  });
  return ids.length > 0;
}

export function initNativeGroupSourceListener() {
  if (import.meta.env.FIREFOX) return;
  browser.tabGroups.onRemoved.addListener(group => {
    void browser.storage.session.remove(sourceKey(group.id));
  });
}
