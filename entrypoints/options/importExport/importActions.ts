import { storage } from 'wxt/storage';
import {
  tabListUtils,
  settingsUtils,
  snapshotUtils,
  syncUtils,
  syncWebDAVUtils,
} from '~/entrypoints/common/storage';
import {
  ENUM_SETTINGS_PROPS,
  scheduledSnapshotLimitRange,
  LANGUAGE_OPTIONS,
  SEND_TAB_ACTION_NAMES,
  POPUP_MODULE_NAMES,
  ENUM_ACTION_NAME,
  syncTypeMap,
} from '~/entrypoints/common/constants';
import { requestSnapshotAction } from '~/entrypoints/common/utils/runtimeMsg';
import {
  extContentFormatCheck,
  extContentImporter,
  html2niceTab,
} from '~/entrypoints/common/utils/importExport';
import type { TagItem, ExtContentParserFuncName } from '~/entrypoints/types';
import { settingsSections } from '../settings/settings-schema';

export const IMPORT_BACKUP_KEY = 'local:tabListImportBackup';

export async function importSavedTabs(
  content: string,
  mode: string,
  confirm: (stats: { groups: number; tabs: number }) => Promise<boolean>,
  html = false,
  format?: ExtContentParserFuncName,
) {
  if (!content.trim()) throw new Error('Empty import');
  const parser = format || extContentFormatCheck(content);
  const json =
    !html && (parser !== 'oneTab' || /^[\[{]/.test(content.trim()))
      ? JSON.parse(content)
      : undefined;
  if (!html && parser === 'toby' && !Array.isArray(json?.lists))
    throw new Error('Invalid Toby lists');
  const tags = html ? html2niceTab(content) : extContentImporter[parser](content);
  if (
    !Array.isArray(tags) ||
    !tags.length ||
    tags.some(
      tag =>
        !Array.isArray(tag.groupList) ||
        tag.groupList.some(
          group =>
            !Array.isArray(group.tabList) ||
            group.tabList.some(tab => {
              if (typeof tab.url !== 'string') return true;
              try {
                new URL(tab.url);
                return false;
              } catch {
                return true;
              }
            }),
        ),
    )
  ) {
    throw new Error('Invalid import');
  }
  const locked = (tags: TagItem[]) =>
    tags.some(tag => tag.isLocked || tag.groupList.some(group => group.isLocked));
  if (mode === 'overwrite' && locked(await tabListUtils.getTagList()))
    throw new Error('importLocked');
  const groups = tags.flatMap(tag => tag.groupList);
  if (
    !(await confirm({
      groups: groups.length,
      tabs: groups.reduce((count, group) => count + group.tabList.length, 0),
    }))
  )
    return false;
  if (mode === 'overwrite') {
    // 原始记录保留 ID，备份失败时绝不开始覆盖。
    const previous = structuredClone(await tabListUtils.getTagList());
    if (locked(previous)) throw new Error('importLocked');
    await storage.setItem<TagItem[]>(IMPORT_BACKUP_KEY, previous);
  }
  try {
    await tabListUtils.importTags(tags, mode);
  } catch (error) {
    // 写入失败后从持久存储重读，清除 setTagList 的提前缓存。
    await tabListUtils.getTagList();
    throw error;
  }
  return true;
}

function validatePreferences(values: Record<string, unknown>) {
  const defaults = settingsUtils.initialSettings;
  for (const [key, value] of Object.entries(values)) {
    const fallback = defaults[key as keyof typeof defaults];
    if (fallback === undefined) continue; // 保留既有未知键，不拿它们替换已定义字段。
    if (
      Array.isArray(fallback) ? !Array.isArray(value) : typeof value !== typeof fallback
    )
      throw new Error('Invalid preference type: ' + key);
  }
  const enums: Record<string, readonly unknown[]> = {
    language: LANGUAGE_OPTIONS.map(option => option.key),
    themeType: ['light', 'dark', 'auto'],
    silentOpenTabModifierKey: ['', 'alt', 'cmdOrCtrl', 'shift'],
    openTabModifierKey: ['', 'alt', 'cmdOrCtrl', 'shift'],
    openingTabsOrder: ['default', 'reverse'],
    groupInsertPosition: ['top', 'bottom'],
    tabInsertPosition: ['top', 'bottom'],
    newTabDisplay: ['default', 'niceNewtab', 'homePage'],
    autoSyncTimeUnit: ['m', 'h'],
    autoSyncType: Object.values(syncTypeMap).filter(value => value.startsWith('auto-')),
    groupActionBtnStyle: ['icon', 'text'],
    pageWidthType: ['fixed', 'responsive', 'resonsive'],
  };
  for (const [key, choices] of Object.entries(enums))
    if (values[key] !== undefined && !choices.includes(values[key]))
      throw new Error('Invalid preference option: ' + key);
  for (const field of settingsSections.flatMap(section =>
    section.groups.flatMap(group => group.fields),
  )) {
    const value = values[field.key];
    if (
      field.type === 'number' &&
      value !== undefined &&
      (typeof value !== 'number' ||
        !Number.isSafeInteger(value) ||
        (field.min !== undefined && value < field.min) ||
        (field.max !== undefined && value > field.max))
    )
      throw new Error('Invalid preference range: ' + field.key);
  }
  const validTime = (value: unknown) =>
    typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  if (
    values.autoSyncTimeRanges !== undefined &&
    (!Array.isArray(values.autoSyncTimeRanges) ||
      values.autoSyncTimeRanges.some(
        range => !Array.isArray(range) || range.length !== 2 || !range.every(validTime),
      ))
  )
    throw new Error('Invalid sync time ranges');
  const arrayOptions: Record<string, readonly unknown[]> = {
    actionAutoCloseFlags: SEND_TAB_ACTION_NAMES,
    popupModuleDisplays: POPUP_MODULE_NAMES,
    groupActionBtnsCommonlyUsed: defaults.groupActionBtnsCommonlyUsed,
  };
  for (const [key, choices] of Object.entries(arrayOptions))
    if (
      values[key] !== undefined &&
      (!Array.isArray(values[key]) || values[key].some(value => !choices.includes(value)))
    )
      throw new Error('Invalid preference array: ' + key);
  if (
    values.contextMenuConfig !== undefined &&
    (!Array.isArray(values.contextMenuConfig) ||
      values.contextMenuConfig.some(
        item =>
          !item ||
          typeof item !== 'object' ||
          typeof item.display !== 'boolean' ||
          !Object.values(ENUM_ACTION_NAME).includes(item.menuId),
      ))
  )
    throw new Error('Invalid menu preferences');
  if (
    values.pageTitleConfig !== undefined &&
    (!Array.isArray(values.pageTitleConfig) ||
      values.pageTitleConfig.some(
        item =>
          !item ||
          typeof item !== 'object' ||
          typeof item.url !== 'string' ||
          typeof item.title !== 'string' ||
          (item.mode !== undefined &&
            ![
              'equal',
              'startsWith',
              'endsWith',
              'contains',
              'regex',
              'wildcard',
            ].includes(item.mode)),
      ))
  )
    throw new Error('Invalid title rules');
  if (
    values.searchEngines !== undefined &&
    (!Array.isArray(values.searchEngines) ||
      values.searchEngines.some(
        item =>
          !item ||
          typeof item !== 'object' ||
          typeof item.id !== 'string' ||
          typeof item.name !== 'string' ||
          typeof item.url !== 'string' ||
          (item.default !== undefined && typeof item.default !== 'boolean'),
      ))
  )
    throw new Error('Invalid search engines');
}

export async function exportPreferences() {
  return {
    ...(await settingsUtils.getSettings()),
    [ENUM_SETTINGS_PROPS.SCHEDULED_SNAPSHOT_LIMIT]:
      await snapshotUtils.getScheduledLimit(),
  };
}

export async function importPreferences(
  content: string,
  confirm: () => Promise<boolean>,
  confirmTrim: (count: number) => Promise<boolean>,
) {
  const settings = JSON.parse(content);
  const previous = await exportPreferences();
  if (
    !settings ||
    typeof settings !== 'object' ||
    Array.isArray(settings) ||
    !Object.keys(settings).some(key => Object.hasOwn(previous, key))
  )
    throw new Error('Invalid settings');
  validatePreferences(settings);
  const { [ENUM_SETTINGS_PROPS.SCHEDULED_SNAPSHOT_LIMIT]: limit, ...general } = settings;
  if (
    limit !== undefined &&
    (!Number.isInteger(limit) ||
      limit < scheduledSnapshotLimitRange.min ||
      limit > scheduledSnapshotLimitRange.max)
  )
    throw new Error('Invalid snapshot limit');
  if (!(await confirm())) return false;
  await storage.setItem('local:settingsImportBackup', previous);
  let written = false;
  try {
    await settingsUtils.setSettings({
      ...(await settingsUtils.getSettings()),
      ...general,
    });
    written = true;
    if (
      typeof limit === 'number' &&
      limit !== previous[ENUM_SETTINGS_PROPS.SCHEDULED_SNAPSHOT_LIMIT]
    ) {
      let result = await requestSnapshotAction({ action: 'setLimit', limit });
      while (result.status === 'confirm') {
        const confirmedIds = result.recordIds;
        if (!(await confirmTrim(confirmedIds.length))) {
          await settingsUtils.setSettings(previous);
          return false;
        }
        result = await requestSnapshotAction({ action: 'setLimit', limit, confirmedIds });
      }
      if (result.status === 'failed') throw new Error('Unable to import snapshot limit');
    }
    return true;
  } catch (error) {
    if (written) await settingsUtils.setSettings(previous);
    else await settingsUtils.getSettings();
    throw error;
  }
}

export async function importSyncConfiguration(
  content: string,
  confirm: () => Promise<boolean>,
) {
  const data = JSON.parse(content);
  if (
    !data ||
    typeof data !== 'object' ||
    (!data.syncConfig && !data.syncWebDAVConfig) ||
    (data.syncWebDAVConfig &&
      (!Array.isArray(data.syncWebDAVConfig.configList) ||
        data.syncWebDAVConfig.configList.some(
          (item: { label?: unknown }) => !item || typeof item.label !== 'string',
        )))
  )
    throw new Error('Invalid sync configuration');
  const previous = {
    syncConfig: await syncUtils.getConfig(),
    syncWebDAVConfig: await syncWebDAVUtils.getConfig(),
  };
  const gist = { ...previous.syncConfig };
  if (data.syncConfig?.github?.accessToken) gist.github = { ...data.syncConfig.github };
  if (data.syncConfig?.gitee?.accessToken) gist.gitee = { ...data.syncConfig.gitee };
  const destinations = new Map(
    previous.syncWebDAVConfig.configList.map(item => [item.label, item]),
  );
  for (const item of data.syncWebDAVConfig?.configList || [])
    destinations.set(item.label, item);
  if (!(await confirm())) return false;
  const previousHistory = await storage.getItem(syncUtils.storageResultKey);
  await storage.setItem('local:syncConfigImportBackup', {
    ...previous,
    syncResult: previousHistory,
  });
  let gistAttempted = false;
  try {
    if (data.syncConfig) {
      gistAttempted = true;
      await syncUtils.setConfig(gist);
    }
    if (data.syncWebDAVConfig)
      await syncWebDAVUtils.setConfig({ configList: [...destinations.values()] });
    return true;
  } catch (error) {
    if (gistAttempted) {
      // setConfig会在凭据变更时清空gistId/历史；失败回退恢复完整原值。
      await storage.setItem(syncUtils.storageConfigKey, previous.syncConfig);
      if (previousHistory === null) await storage.removeItem(syncUtils.storageResultKey);
      else await storage.setItem(syncUtils.storageResultKey, previousHistory);
      await syncUtils.getConfig();
      await syncUtils.getSyncResult();
    }
    await syncWebDAVUtils.getConfig();
    throw error;
  }
}
