import type { Tabs } from 'wxt/browser';
import type { ActionNames, SendTargetProps } from '~/entrypoints/types';
import { settingsUtils, tabListUtils } from './storage';
import { ENUM_SETTINGS_PROPS as S } from './constants';
import { cancelHighlightTabs, getFilteredTabs, openAdminTab } from './tabs';

export type ContextSendScope =
  | 'window'
  | 'group'
  | 'selected'
  | 'page'
  | 'other'
  | 'left'
  | 'right'
  | 'allWindows';

async function getSourceTab(source?: Tabs.Tab) {
  if (source) {
    if (source.id === undefined) return undefined;
    try {
      return await browser.tabs.get(source.id);
    } catch {
      // The context tab may have been closed while its menu was open.
      return undefined;
    }
  }
  return (await browser.tabs.query({ active: true, currentWindow: true }))[0];
}

/** Resolve every scope against the current state of the context tab's window. */
export async function getContextSendTabs(scope: ContextSendScope, source?: Tabs.Tab) {
  const current = await getSourceTab(source);
  if (!current || current.windowId === undefined) return [];
  if (scope === 'page') return [current];
  const tabs = await browser.tabs.query(
    scope === 'allWindows' ? {} : { windowId: current.windowId },
  );
  switch (scope) {
    case 'allWindows':
      return tabs.sort(
        (a, b) => (a.windowId ?? 0) - (b.windowId ?? 0) || a.index - b.index,
      );
    case 'window':
      return tabs.sort((a, b) => a.index - b.index);
    case 'group':
      return current.groupId === undefined || current.groupId === -1
        ? []
        : tabs
            .filter(tab => tab.groupId === current.groupId)
            .sort((a, b) => a.index - b.index);
    case 'selected': {
      const selected = tabs.filter(tab => tab.highlighted);
      return selected.length > 1 ? selected.sort((a, b) => a.index - b.index) : [];
    }
    case 'other':
      return tabs.filter(tab => tab.id !== current.id).sort((a, b) => a.index - b.index);
    case 'left':
      return tabs
        .filter(tab => tab.index < current.index)
        .sort((a, b) => a.index - b.index);
    case 'right':
      return tabs
        .filter(tab => tab.index > current.index)
        .sort((a, b) => a.index - b.index);
  }
}

const closeActions: Record<ContextSendScope, ActionNames> = {
  window: 'sendAllTabs',
  allWindows: 'sendAllTabs',
  group: 'sendCurrentTab',
  selected: 'sendCurrentTab',
  page: 'sendCurrentTab',
  other: 'sendOtherTabs',
  left: 'sendLeftTabs',
  right: 'sendRightTabs',
};

/** Save first; only a successful write may close tabs or navigate the dashboard. */
export async function sendContextTabs(
  scope: ContextSendScope,
  source?: Tabs.Tab,
  target: SendTargetProps = {},
): Promise<boolean> {
  const current = await getSourceTab(source);
  if (!current || current.windowId === undefined) return false;
  const settings = await settingsUtils.getSettings();
  const tabs = await getContextSendTabs(scope, current);
  const extensionRoot = browser.runtime.getURL('/');
  const filtered = await getFilteredTabs(
    tabs,
    settings,
    tab => !(tab.pendingUrl || tab.url || '').startsWith(extensionRoot),
  );
  if (!filtered.length) return false;

  let processedIds: string[];
  try {
    processedIds = await tabListUtils.requestWrite({
      type: 'saveContextTabs',
      tabs:
        scope === 'page' || scope === 'selected'
          ? filtered.map(tab => ({ ...tab, groupId: -1 }))
          : filtered,
      target,
    });
  } catch (error) {
    console.warn('Unable to save context tabs', error);
    return false;
  }
  if (!processedIds.length) return false;

  const tags = await tabListUtils.getTagList();
  const matches = tags.flatMap(tag =>
    tag.groupList
      .filter(
        group =>
          processedIds.includes(group.groupId) &&
          (!target.targetTagId || tag.tagId === target.targetTagId),
      )
      .map(group => ({ tagId: tag.tagId, groupId: group.groupId })),
  );
  await openAdminTab(
    settings,
    matches.length === 1 ? matches[0] : undefined,
    current.windowId,
  );
  if (
    settings[S.CLOSE_TABS_AFTER_SEND_TABS] ||
    settings[S.ACTION_AUTO_CLOSE_FLAGS]?.includes(closeActions[scope])
  ) {
    await browser.tabs.remove(filtered.map(tab => tab.id!));
  } else if (settings[S.OPEN_ADMIN_TAB_AFTER_SEND_TABS]) {
    await cancelHighlightTabs(filtered);
  }
  return true;
}
