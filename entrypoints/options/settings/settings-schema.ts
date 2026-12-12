import type { ComponentProps } from 'react';
import type { SettingsProps } from '~/entrypoints/types';
import type WorkbenchIcon from '../components/WorkbenchIcon';

export interface SettingsField {
  key: keyof SettingsProps;
  type: string;
  min?: number;
  max?: number;
  step?: number;
  disabledBy?: string;
  helperKey?: string;
}
export interface SettingsSection {
  id: string;
  icon: ComponentProps<typeof WorkbenchIcon>['name'];
  groups: { id: string; description: boolean; fields: SettingsField[] }[];
}
export const settingsSections: SettingsSection[] = [
  {
    id: 'common',
    icon: 'settings',
    groups: [
      {
        id: 'common.0',
        description: true,
        fields: [
          {
            key: 'language',
            type: 'select',
          },
          {
            key: 'themeType',
            type: 'select',
          },
        ],
      },
      {
        id: 'common.1',
        description: true,
        fields: [
          {
            key: 'openAdminTabAfterBrowserLaunch',
            helperKey: 'settings.frozen.help.openAdminTabAfterBrowserLaunch',
            type: 'toggle',
          },
          {
            key: 'openAdminTabAfterWindowCreated',
            type: 'toggle',
          },
          {
            key: 'autoPinAdminTab',
            helperKey: 'settings.frozen.help.autoPinAdminTab',
            type: 'toggle',
          },
        ],
      },
    ],
  },
  {
    id: 'sendTabs',
    icon: 'import',
    groups: [
      {
        id: 'sendTabs.0',
        description: true,
        fields: [
          {
            key: 'showSendTargetModal',
            helperKey: 'settings.frozen.help.showSendTargetModal',
            type: 'toggle',
          },
          {
            key: 'allowSendPinnedTabs',
            type: 'toggle',
          },
          {
            key: 'excludeDomainsForSending',
            helperKey: 'settings.frozen.help.excludeDomainsForSending',
            type: 'textarea',
          },
          {
            key: 'openAdminTabAfterSendTabs',
            type: 'toggle',
          },
          {
            key: 'createNewGroupOnSendSingleTab',
            helperKey: 'settings.frozen.help.createNewGroupOnSendSingleTab',
            type: 'toggle',
          },
        ],
      },
      {
        id: 'sendTabs.1',
        description: false,
        fields: [
          {
            key: 'closeTabsAfterSendTabs',
            type: 'toggle',
          },
          {
            key: 'actionAutoCloseFlags',
            helperKey: 'settings.frozen.help.actionAutoCloseFlags',
            type: 'multi',
            disabledBy: '!closeTabsAfterSendTabs',
          },
          {
            key: 'allowDuplicateGroups',
            helperKey: 'settings.frozen.help.allowDuplicateGroups',
            type: 'toggle',
          },
          {
            key: 'allowDuplicateTabs',
            helperKey: 'settings.frozen.help.allowDuplicateTabs',
            type: 'toggle',
          },
        ],
      },
    ],
  },
  {
    id: 'openTabs',
    icon: 'open',
    groups: [
      {
        id: 'openTabs.0',
        description: false,
        fields: [
          {
            key: 'restoreInNewWindow',
            type: 'toggle',
          },
          {
            key: 'deleteAfterRestore',
            helperKey: 'settings.frozen.help.deleteAfterRestore',
            type: 'toggle',
          },
          {
            key: 'discardWhenOpenTabs',
            type: 'toggle',
          },
          {
            key: 'openingTabsOrder',
            type: 'select',
          },
        ],
      },
      {
        id: 'openTabs.1',
        description: false,
        fields: [
          {
            key: 'silentOpenTabModifierKey',
            type: 'select',
          },
          {
            key: 'openTabModifierKey',
            helperKey: 'settings.frozen.help.openTabModifierKey',
            type: 'select',
          },
          {
            key: 'unnamedGroupRestoreAsGroup',
            type: 'toggle',
          },
          {
            key: 'namedGroupRestoreAsGroup',
            type: 'toggle',
          },
        ],
      },
    ],
  },
  {
    id: 'pageTitleConfig',
    icon: 'edit',
    groups: [
      {
        id: 'pageTitleConfig.0',
        description: true,
        fields: [
          {
            key: 'pageTitleConfig',
            type: 'titleRules',
          },
        ],
      },
    ],
  },
  {
    id: 'otherActions',
    icon: 'more',
    groups: [
      {
        id: 'otherActions.0',
        description: false,
        fields: [
          {
            key: 'deleteUnlockedEmptyGroup',
            type: 'toggle',
          },
          {
            key: 'confirmBeforeDeletingTabs',
            type: 'toggle',
          },
          {
            key: 'confirmBeforeDeletingGroups',
            type: 'toggle',
          },
          {
            key: 'tabCountThreshold',
            helperKey: 'settings.frozen.help.tabCountThreshold',
            type: 'number',
            min: 1,
            max: 100000,
          },
        ],
      },
      {
        id: 'otherActions.1',
        description: false,
        fields: [
          {
            key: 'linkTemplate',
            helperKey: 'settings.frozen.help.linkTemplate',
            type: 'template',
          },
          {
            key: 'groupInsertPosition',
            type: 'select',
          },
          {
            key: 'tabInsertPosition',
            type: 'select',
          },
        ],
      },
    ],
  },
  {
    id: 'display',
    icon: 'grid',
    groups: [
      {
        id: 'display.0',
        description: false,
        fields: [
          {
            key: 'groupActionBtnsCommonlyUsed',
            helperKey: 'settings.frozen.help.groupActionBtnsCommonlyUsed',
            type: 'multi',
          },
          {
            key: 'showPageContextMenus',
            type: 'toggle',
          },
          {
            key: 'contextMenuConfig',
            type: 'menuOrder',
          },
        ],
      },
      {
        id: 'display.1',
        description: false,
        fields: [
          {
            key: 'popupModuleDisplays',
            helperKey: 'settings.frozen.help.popupModuleDisplays',
            type: 'multi',
          },
          {
            key: 'autoExpandHomeTree',
            type: 'toggle',
          },
        ],
      },
    ],
  },
  {
    id: 'newtab',
    icon: 'globe',
    groups: [
      {
        id: 'newtab.0',
        description: false,
        fields: [
          {
            key: 'newTabDisplay',
            helperKey: 'settings.newTabDisplay.tooltip',
            type: 'select',
          },
        ],
      },
    ],
  },
  {
    id: 'snapshot',
    icon: 'camera',
    groups: [
      {
        id: 'snapshot.0',
        description: false,
        fields: [
          {
            key: 'restoreSnapshotAfterBrowserLaunch',
            type: 'toggle',
          },
          {
            key: 'scheduledSnapshotsEnabled',
            helperKey: 'settings.frozen.help.scheduledSnapshotsEnabled',
            type: 'toggle',
          },
          {
            key: 'scheduledSnapshotInterval',
            helperKey: 'settings.frozen.help.scheduledSnapshotInterval',
            type: 'number',
            min: 5,
            max: 60,
            step: 5,
            disabledBy: 'scheduledSnapshotsEnabled',
          },
          {
            key: 'scheduledSnapshotLimit',
            helperKey: 'settings.frozen.help.scheduledSnapshotLimit',
            type: 'number',
            min: 1,
            max: 200,
            disabledBy: 'scheduledSnapshotsEnabled',
          },
        ],
      },
    ],
  },
  {
    id: 'sync',
    icon: 'sync',
    groups: [
      {
        id: 'sync.0',
        description: false,
        fields: [
          {
            key: 'remoteSyncWithSettings',
            type: 'toggle',
          },
          {
            key: 'autoSync',
            helperKey: 'settings.frozen.help.autoSync',
            type: 'toggle',
          },
        ],
      },
      {
        id: 'sync.1',
        description: false,
        fields: [
          {
            key: 'autoSyncTimeUnit',
            type: 'select',
            disabledBy: 'autoSync',
          },
          {
            key: 'autoSyncInterval',
            helperKey: 'settings.frozen.help.autoSyncInterval',
            type: 'number',
            min: 1,
            max: 1440,
            disabledBy: 'autoSync',
          },
          {
            key: 'autoSyncTimeRanges',
            type: 'timeRanges',
            disabledBy: 'autoSync',
          },
          {
            key: 'autoSyncType',
            helperKey: 'settings.frozen.help.autoSyncType',
            type: 'select',
            disabledBy: 'autoSync',
          },
        ],
      },
    ],
  },
  {
    id: 'globalSearch',
    icon: 'search',
    groups: [
      {
        id: 'globalSearch.0',
        description: false,
        fields: [
          {
            key: 'globalSearchDeleteAfterOpen',
            helperKey: 'settings.frozen.help.globalSearchDeleteAfterOpen',
            type: 'toggle',
          },
        ],
      },
    ],
  },
];
export const visibleSettingsKeys = settingsSections.flatMap(section =>
  section.groups.flatMap(group => group.fields.map(field => field.key)),
);
