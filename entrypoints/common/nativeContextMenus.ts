import type { Menus, Tabs } from 'wxt/browser';
import type { SettingsProps } from '~/entrypoints/types';
import {
  ENUM_ACTION_NAME,
  ENUM_SETTINGS_PROPS,
  MANIFEST_VERSION,
  defaultLanguage,
  defaultContextmenuConfigList,
} from './constants';
import { getCustomLocaleMessages } from './locale';
import {
  getContextSendTabs,
  sendContextTabs,
  type ContextSendScope,
} from './contextSend';
import {
  getMenuDomainState,
  getRecentMenuGroups,
  rememberMenuGroup,
  type MenuGroupRef,
  toggleMenuDomain,
} from './contextMenuTargets';
import { getNativeGroupSource, SAVE_TO_SOURCE_GROUP } from './nativeGroupSource';
import { settingsUtils, tabListUtils } from './storage';
import { OPEN_RECENT_PICKER, type RecentGroupPicker } from './recentGroupPicker';
import tabUtils from './tabs';

export type NativeMenu = Menus.CreateCreatePropertiesType & { id: string };
export const CONTEXT_SCOPES: ContextSendScope[] = [
  'window',
  'group',
  'selected',
  'page',
  'other',
  'left',
  'right',
  'allWindows',
];
export const DOMAIN_MENU_ID = 'context:domain';
export const HELP_MENU_ID = 'context:help';
function groupKey(target: MenuGroupRef) {
  return encodeURIComponent(JSON.stringify([target.targetTagId, target.targetGroupId]));
}

function parseMenuTarget(value: string): MenuGroupRef | undefined {
  try {
    const pair: unknown = JSON.parse(decodeURIComponent(value));
    if (
      !Array.isArray(pair) ||
      pair.length !== 2 ||
      pair.some(item => typeof item !== 'string' || !item)
    )
      return;
    return { targetTagId: pair[0], targetGroupId: pair[1] };
  } catch {
    return;
  }
}

async function openRecentGroupActions(target: MenuGroupRef, source?: Tabs.Tab) {
  if (source?.id === undefined) return;
  const tabId = source.id;
  const [tags, settings] = await Promise.all([
    tabListUtils.getTagList(),
    settingsUtils.getSettings(),
  ]);
  const tag = tags.find(item => item.tagId === target.targetTagId);
  const group = tag?.groupList.find(item => item.groupId === target.targetGroupId);
  if (!tag || !group) return;
  const data: RecentGroupPicker = {
    type: OPEN_RECENT_PICKER,
    target,
    tagName: tag.tagName,
    groupName: group.groupName,
    sourceTitle: source.title || source.url || '',
    actions: await getContextScopeOptions(source, settings),
  };
  const show = () => browser.tabs.sendMessage(tabId, data, { frameId: 0 });
  // 已安装的页面直接复用。首次打开或扩展重载后，再向原网页注入。
  if (await show().catch(() => false)) return;
  await browser.scripting.executeScript({
    target: { tabId, frameIds: [0] },
    files: ['recent-group-actions.js'],
  });
  await show();
}

export async function sendRecentScope(
  source: Tabs.Tab | undefined,
  target: MenuGroupRef,
  scope: ContextSendScope,
) {
  if (source?.id === undefined || !target?.targetTagId || !target.targetGroupId)
    return false;
  const options = await getContextScopeOptions(source, await settingsUtils.getSettings());
  if (!options.some(item => item.scope === scope && item.count > 0)) return false;
  // 保存时由写入队列再次检查目标是否存在且唯一。
  if (!(await sendContextTabs(scope, source, target))) return false;
  await rememberMenuGroup(target).catch(error => console.warn('更新最近分组失败', error));
  return true;
}

export async function handleNativeContextAction(
  id: string,
  source?: Tabs.Tab,
  parentId?: string,
) {
  if (id.startsWith('context:group:')) {
    const target = parseMenuTarget(id.slice('context:group:'.length));
    if (target) await openRecentGroupActions(target, source);
    return true;
  }
  // 已注册的旧版分组菜单也不能绕过小窗直接写入。
  if (
    id === 'context:recent' ||
    parentId === 'context:recent' ||
    parentId?.startsWith('context:group:')
  )
    return true;
  if (id.startsWith('contextSend:')) {
    const scope = CONTEXT_SCOPES.find(item => id === 'contextSend:' + item);
    if (scope) await sendContextTabs(scope, source);
    return true;
  }
  if (id === DOMAIN_MENU_ID) {
    const tab =
      source?.id != null
        ? await browser.tabs.get(source.id)
        : (await browser.tabs.query({ active: true, currentWindow: true }))[0];
    await toggleMenuDomain(tab?.url);
    return true;
  }
  if (id === HELP_MENU_ID) {
    const { USER_GUIDE_URL_MAP } = await import('./constants');
    const settings = await settingsUtils.getSettings();
    await browser.tabs.create({
      url: browser.runtime.getURL(
        USER_GUIDE_URL_MAP[settings.language || defaultLanguage],
      ),
      ...(source ? { windowId: source.windowId } : {}),
    });
    return true;
  }
  return false;
}

export async function getContextScopeOptions(
  tab: Tabs.Tab | undefined,
  settings: SettingsProps,
) {
  const config =
    settings[ENUM_SETTINGS_PROPS.CONTEXT_MENU_CONFIG] || defaultContextmenuConfigList;
  const scopeActions: Record<ContextSendScope, string> = {
    window: ENUM_ACTION_NAME.SEND_ALL_TABS,
    group: ENUM_ACTION_NAME.SEND_CURRENT_GROUP,
    selected: ENUM_ACTION_NAME.SEND_CURRENT_TAB,
    page: ENUM_ACTION_NAME.SEND_CURRENT_TAB,
    other: ENUM_ACTION_NAME.SEND_OTHER_TABS,
    left: ENUM_ACTION_NAME.SEND_LEFT_TABS,
    right: ENUM_ACTION_NAME.SEND_RIGHT_TABS,
    allWindows: ENUM_ACTION_NAME.SEND_ALL_WINDOWS_TABS,
  };
  const visibleScopes = CONTEXT_SCOPES.filter(
    scope => config.find(item => item.menuId === scopeActions[scope])?.display !== false,
  );
  return Promise.all(
    visibleScopes.map(async scope => {
      const tabs = await tabUtils.getFilteredTabs(
        await getContextSendTabs(scope, tab),
        settings,
        item =>
          !(item.pendingUrl || item.url || '').startsWith(browser.runtime.getURL('/')),
      );
      return { scope, count: tabs.length };
    }),
  );
}

// 网页菜单不受 action 顶层数量限制；工具栏单独置于一个父菜单内。
export async function getNativeMenus(source?: Tabs.Tab): Promise<NativeMenu[]> {
  const settings = await settingsUtils.getSettings();
  const messages: Record<string, string> = getCustomLocaleMessages(
    settings.language || defaultLanguage,
  );
  const tab =
    source || (await browser.tabs.query({ active: true, currentWindow: true }))[0];
  const contexts: Menus.ContextType[] = [
    'page',
    'frame',
    'selection',
    'link',
    'editable',
    'image',
    'video',
    'audio',
  ];
  const menus: NativeMenu[] = [];
  const add = (id: string, title: string, extra: Partial<NativeMenu> = {}) =>
    menus.push({ id, title, contexts, ...extra });
  const separator = (id: string) => menus.push({ id, type: 'separator', contexts });
  if (
    (
      settings[ENUM_SETTINGS_PROPS.CONTEXT_MENU_CONFIG] || defaultContextmenuConfigList
    ).find(item => item.menuId === ENUM_ACTION_NAME.OPEN_ADMIN_TAB)?.display !== false
  )
    add(ENUM_ACTION_NAME.OPEN_ADMIN_TAB, messages['common.openAdminTab']);
  const options = await getContextScopeOptions(tab, settings);
  for (const { scope, count } of options) {
    if (scope === 'page') separator('context:separator:send');
    add(`contextSend:${scope}`, messages[`common.contextSend.${scope}`], {
      enabled: count > 0,
    });
  }
  separator('context:separator:source');
  if (!import.meta.env.FIREFOX) {
    const sourceGroup = await getNativeGroupSource(tab);
    const eligible = await tabUtils.getFilteredTabs(tab ? [tab] : [], settings);
    add(
      SAVE_TO_SOURCE_GROUP,
      sourceGroup
        ? messages['common.saveToSourceGroup'].replace(
            '{groupName}',
            sourceGroup.group.groupName,
          )
        : messages['common.saveToSourceGroupUnavailable'],
      { enabled: !!sourceGroup && eligible.length > 0 },
    );
  }
  const domain = await getMenuDomainState(tab?.url);
  add(
    DOMAIN_MENU_ID,
    messages[
      domain.owned
        ? 'common.contextIncludeDomain'
        : !domain.allowed
          ? 'common.contextDomainExcluded'
          : 'common.contextExcludeDomain'
    ].replace('{hostname}', domain.hostname || '—'),
    { enabled: !!domain.hostname && (domain.owned || domain.allowed) },
  );
  separator('context:separator:recent');
  const groups = await getRecentMenuGroups();
  add('context:recent', messages['common.contextRecentGroups'], {
    enabled: groups.length > 0,
  });
  for (const group of groups) {
    const repeated = groups.filter(item => item.groupName === group.groupName).length > 1;
    const label = repeated ? `${group.groupName} · ${group.tagName}` : group.groupName;
    add('context:group:' + groupKey(group), label + '…', {
      parentId: 'context:recent',
      enabled: options.length > 0,
    });
  }
  // 已有搜索、同步、休眠、快照继续按用户菜单配置显示。
  const extras: Record<string, string> = {
    [ENUM_ACTION_NAME.GLOBAL_SEARCH]: 'common.globalSearch',
    [ENUM_ACTION_NAME.START_SYNC]: 'common.startSync',
    [ENUM_ACTION_NAME.HIBERNATE_TABS]: 'common.hibernateTabs',
    [ENUM_ACTION_NAME.CREATE_SNAPSHOT]: 'home.createSnapshot',
  };
  separator('context:separator:extras');
  for (const config of settings[ENUM_SETTINGS_PROPS.CONTEXT_MENU_CONFIG] ||
    defaultContextmenuConfigList)
    if (config.display && extras[config.menuId])
      add(config.menuId, messages[extras[config.menuId]]);
  add(HELP_MENU_ID, messages['common.contextHelp']);
  const actionContext = (
    MANIFEST_VERSION === 2 ? 'browser_action' : 'action'
  ) as Menus.ContextType;
  const toolbar: NativeMenu[] = [
    { id: 'toolbar:root', title: 'woootab', contexts: [actionContext] },
    ...menus.map(menu => ({
      ...menu,
      id: 'toolbar:' + menu.id,
      parentId: menu.parentId ? 'toolbar:' + menu.parentId : 'toolbar:root',
      contexts: [actionContext],
    })),
  ];
  return [
    ...(settings[ENUM_SETTINGS_PROPS.SHOW_PAGE_CONTEXT_MENUS] ? menus : []),
    ...toolbar,
  ];
}
