import { LocaleKey } from './zhCN';

const enUS: Record<LocaleKey, string> = {
  'settings.frozen.addTitleRule': 'Add title rule',
  'settings.frozen.noTitleRules': 'No custom rules yet. Use the button below to add one.',
  'settings.frozen.recordsUnit': 'records',
  'settings.frozen.rangeTo': 'to',
  'settings.frozen.rangeStart': 'Start time',
  'settings.frozen.rangeEnd': 'End time',
  'settings.frozen.systemTheme': 'Follow system',
  'settings.frozen.nav.search': 'Finding content',
  'settings.frozen.nav.interface': 'Interface and background',
  'settings.frozen.nav.workflow': 'Workflow',
  'settings.frozen.nav.basic': 'Basic preferences',
  'settings.frozen.pageDescription': 'Make the workspace fit the way you work.',
  'settings.frozen.sidebarTitle': 'Preferences',
  'settings.frozen.search': 'Find settings sections',
  'settings.frozen.saved': 'Saved',
  'settings.frozen.unsaved': 'Unsaved',
  'settings.frozen.saveChanges': 'Save changes',
  'settings.frozen.saveAndLeave': 'Save and leave',
  'settings.frozen.discard': 'Discard changes',
  'settings.frozen.stay': 'Keep editing',
  'settings.frozen.leaveTitle': 'Unsaved changes',
  'settings.frozen.leaveDescription':
    'Save your changes before leaving, or discard them.',
  'settings.frozen.footer':
    'Save changes using the button above to apply preferences to browser actions.',
  'settings.frozen.sections': '{count} settings sections',
  'settings.frozen.noSections': 'No matching sections',
  'settings.frozen.section.common.summary':
    'Start with preferences that fit your habits.',
  'settings.frozen.group.common.0.title': 'Language and appearance',
  'settings.frozen.group.common.0.description':
    'Choose your interface language and theme.',
  'settings.frozen.field.language': 'Language',
  'settings.frozen.field.themeType': 'Theme Mode',
  'settings.frozen.group.common.1.title': 'Startup and windows',
  'settings.frozen.group.common.1.description': 'Decide when the management page opens.',
  'settings.frozen.field.openAdminTabAfterBrowserLaunch':
    'Open woootab Admin Page after launching the browser',
  'settings.frozen.field.openAdminTabAfterWindowCreated':
    'Open the woootab Admin Page when a new window is created',
  'settings.frozen.field.autoPinAdminTab': 'Pin woootab Admin Page',
  'settings.frozen.section.sendTabs.summary':
    'Choose collection targets, automatic closing, and duplicate handling.',
  'settings.frozen.group.sendTabs.0.title': 'Collection behavior',
  'settings.frozen.group.sendTabs.0.description': 'Choose where sent tabs are stored.',
  'settings.frozen.field.showSendTargetModal': 'Show "Send To" modal when sending tabs',
  'settings.frozen.field.allowSendPinnedTabs':
    'Send pinned tabs to woootab when sending tabs',
  'settings.frozen.field.excludeDomainsForSending': 'Exclude domains for sending tabs',
  'settings.frozen.field.openAdminTabAfterSendTabs':
    'Open woootab Admin Page when sending tabs',
  'settings.frozen.field.createNewGroupOnSendSingleTab':
    'Create a new tab group when sending a single tab',
  'settings.frozen.group.sendTabs.1.title': 'Closing and duplicates',
  'settings.frozen.field.closeTabsAfterSendTabs':
    'Automatically close tabs when sending tabs',
  'settings.frozen.field.actionAutoCloseFlags':
    'Automatically close tabs when sending through selected actions.',
  'settings.frozen.field.allowDuplicateGroups':
    'Retain duplicate groups when sending tabs',
  'settings.frozen.field.allowDuplicateTabs': 'Retain duplicate tabs when sending tabs',
  'settings.frozen.section.openTabs.summary':
    'Choose how links open and what remains afterward.',
  'settings.frozen.group.openTabs.0.title': 'Opening and restoring',
  'settings.frozen.field.restoreInNewWindow': 'Open tab group in a new window',
  'settings.frozen.field.deleteAfterRestore':
    'Remove tabs from the woootab list after opening tabs or tab group',
  'settings.frozen.field.discardWhenOpenTabs':
    'Auto-hibernate when opening multiple tabs',
  'settings.frozen.field.openingTabsOrder': 'The order when opening multiple tabs',
  'settings.frozen.group.openTabs.1.title': 'Quick opening',
  'settings.frozen.field.silentOpenTabModifierKey':
    'Modifier key for opening a tab silently (in background)',
  'settings.frozen.field.openTabModifierKey':
    'Modifier key for opening a tab in the foreground',
  'settings.frozen.field.unnamedGroupRestoreAsGroup':
    'Restore the unnamed group as a browser tab group',
  'settings.frozen.field.namedGroupRestoreAsGroup':
    'Restore the named group as a browser tab group',
  'settings.frozen.section.pageTitleConfig.summary':
    'Give familiar pages recognizable titles.',
  'settings.frozen.group.pageTitleConfig.0.title': 'Custom title rules',
  'settings.frozen.group.pageTitleConfig.0.description':
    'Match URLs to apply custom page titles.',
  'settings.frozen.field.pageTitleConfig': 'Page title overwrite',
  'settings.frozen.section.otherActions.summary':
    'Adjust deletion prompts, copied links, and insertion positions.',
  'settings.frozen.group.otherActions.0.title': 'Deletion and performance',
  'settings.frozen.field.deleteUnlockedEmptyGroup':
    'Remove empty groups when clearing tabs',
  'settings.frozen.field.confirmBeforeDeletingTabs': 'Confirm before removing tabs',
  'settings.frozen.field.confirmBeforeDeletingGroups':
    'Confirm before removing tab groups',
  'settings.frozen.field.tabCountThreshold': 'Threshold setting for current category',
  'settings.frozen.group.otherActions.1.title': 'Copying and insertion',
  'settings.frozen.field.linkTemplate': 'Copy links format template for tab groups',
  'settings.frozen.field.groupInsertPosition':
    'Position for inserting tab groups when moving or inserting them into the target category',
  'settings.frozen.field.tabInsertPosition':
    'Position for inserting tabs when moving or inserting them into the target tab group',
  'settings.frozen.section.display.summary':
    'Keep frequent actions visible and the rest in menus.',
  'settings.frozen.group.display.0.title': 'Actions and menus',
  'settings.frozen.field.groupActionBtnsCommonlyUsed':
    'Configure commonly used tab group action buttons',
  'settings.frozen.field.showPageContextMenus': 'Display ContextMenu on your webpage',
  'settings.frozen.field.contextMenuConfig': 'Configure ContextMenu items',
  'settings.frozen.group.display.1.title': 'Panels and navigation',
  'settings.frozen.field.popupModuleDisplays':
    'Choose the modules to be displayed in the "Popup Panel"',
  'settings.frozen.field.autoExpandHomeTree':
    'Automatically expand the tree list on Home Page',
  'settings.frozen.section.newtab.summary': 'Choose what a new tab shows.',
  'settings.frozen.group.newtab.0.title': 'Default page',
  'settings.frozen.field.newTabDisplay': 'Open new tabs with',
  'settings.frozen.section.snapshot.summary':
    'Keep window state and return to your workspace.',
  'settings.frozen.group.snapshot.0.title': 'Restoration and capture',
  'settings.frozen.field.restoreSnapshotAfterBrowserLaunch':
    'Restore previously opened tabs after launching the browser',
  'settings.frozen.field.scheduledSnapshotsEnabled': 'Enable scheduled snapshots',
  'settings.frozen.field.scheduledSnapshotInterval': 'Capture interval (minutes)',
  'settings.frozen.field.scheduledSnapshotLimit':
    'Maximum scheduled snapshots to keep (one window per snapshot)',
  'settings.frozen.section.sync.summary':
    'Choose sync timing, content, and merge behavior.',
  'settings.frozen.group.sync.0.title': 'Sync content',
  'settings.frozen.field.remoteSyncWithSettings': 'Sync preferences along with list data',
  'settings.frozen.field.autoSync': 'Enable Auto Sync',
  'settings.frozen.group.sync.1.title': 'Sync schedule',
  'settings.frozen.field.autoSyncTimeUnit': 'Auto-sync interval unit',
  'settings.frozen.field.autoSyncInterval': 'Auto-sync interval ({unit})',
  'settings.frozen.field.autoSyncTimeRanges': 'Auto-sync active time ranges',
  'settings.frozen.field.autoSyncType': 'Auto Sync Type',
  'settings.frozen.section.globalSearch.summary':
    'Find saved links from any working context.',
  'settings.frozen.group.globalSearch.0.title': 'After searching',
  'settings.frozen.field.globalSearchDeleteAfterOpen':
    'Remove tabs from the woootab list after opening them',
  'settings.frozen.help.openAdminTabAfterBrowserLaunch':
    'Open the woootab list when the browser starts.',
  'settings.frozen.help.autoPinAdminTab':
    'Keep the workspace pinned at the start of the tab strip.',
  'settings.frozen.help.showSendTargetModal':
    'When off, send directly to the staging area; some protected pages also use staging.',
  'settings.frozen.help.excludeDomainsForSending':
    'Separate entries with spaces or newlines. Regular expressions are supported.',
  'settings.frozen.help.createNewGroupOnSendSingleTab':
    'When off, use the first unstarred and unlocked group in staging.',
  'settings.frozen.help.actionAutoCloseFlags':
    'Applies only to selected actions when global automatic closing is off.',
  'settings.frozen.help.allowDuplicateGroups':
    'When off, merge same-name sent groups with staging groups.',
  'settings.frozen.help.allowDuplicateTabs':
    'When off, remove duplicates among sent and merged tabs.',
  'settings.frozen.help.deleteAfterRestore': 'Tabs in locked groups are always retained.',
  'settings.frozen.help.openTabModifierKey':
    'If both modifier keys match, foreground opening takes priority.',
  'settings.frozen.help.tabCountThreshold':
    'Use virtual scrolling above this threshold to render content as needed.',
  'settings.frozen.help.linkTemplate':
    "Supports '{{title}}' and '{{url}}'. Quick templates are below.",
  'settings.frozen.help.groupActionBtnsCommonlyUsed':
    'Selected actions are shown directly; others remain in the more menu.',
  'settings.frozen.help.popupModuleDisplays':
    'With all modules off, clicking the extension icon collects all tabs.',
  'settings.frozen.help.scheduledSnapshotsEnabled':
    'Save snapshots for each normal browser window at the chosen interval.',
  'settings.frozen.help.scheduledSnapshotInterval': 'Unit: minutes.',
  'settings.frozen.help.scheduledSnapshotLimit':
    'Combined limit for all windows; older entries are removed from the end.',
  'settings.frozen.help.autoSync': 'Configure remote storage on the sync page first.',
  'settings.frozen.help.autoSyncInterval': 'Calculated using the selected time unit.',
  'settings.frozen.help.autoSyncType':
    'Merge keeps both sides; propagating deletion requires explicit overwrite.',
  'settings.frozen.help.globalSearchDeleteAfterOpen': 'Locked tabs are retained.',
  'settings.block.common': 'Common',
  'settings.block.sendTabs': 'Sending Tabs',
  'settings.block.openTabs': 'Opening Tabs',
  'settings.block.pageTitleConfig': 'Page Title Overwrite',
  'settings.block.globalSearch': 'Global Search',
  'settings.block.otherActions': 'Other Actions',
  'settings.block.display': 'Displays',
  'settings.block.newtab': 'Newtab Page',
  'settings.block.snapshot': 'Snapshot Settings',
  'settings.block.autoSync': 'Auto Sync',
  'settings.block.sync': 'Sync',
  'settings.confirmTipContent':
    'You have unsaved changes. Are you sure you want to leave?',
  'settings.language': 'Language{mark}',
  'settings.themeType': 'Theme Mode{mark}',
  'settings.openAdminTabAfterBrowserLaunch':
    'Open woootab Admin Page after launching the browser?',
  'settings.openAdminTabAfterBrowserLaunch.yes': 'Automatically open (recommended)',
  'settings.openAdminTabAfterBrowserLaunch.no': 'Do not',
  'settings.openAdminTabAfterWindowCreated':
    'Open the woootab Admin Page when a new window is created?',
  'settings.openAdminTabAfterWindowCreated.yes': 'Automatically open',
  'settings.openAdminTabAfterWindowCreated.no': 'Do not',
  'settings.autoPinAdminTab': 'Pin woootab Admin Page?',
  'settings.autoPinAdminTab.yes': 'Automatically pin (recommended)',
  'settings.autoPinAdminTab.no': 'Do not',

  /* 发送标签页配置 */
  'settings.showSendTargetModal': 'Show "Send To" modal when sending tabs?',
  'settings.showSendTargetModal.tooltip':
    'If "No" is selected, tabs will be sent to the Staging Area directly. The "Send To" modal may not display on some special pages even if "Yes" is selected.',
  'settings.allowSendPinnedTabs': 'Send pinned tabs to woootab when sending tabs?',
  'settings.allowSendPinnedTabs.yes': 'Allowed',
  'settings.allowSendPinnedTabs.no': 'Not allowed (recommended)',
  'settings.excludeDomainsForSending': 'Exclude domains for sending tabs:',
  'settings.excludeDomainsForSending.tooltip':
    'Multiple domain names can be separated by spaces or newlines. Supports "Regular Expression" syntax.',
  'settings.excludeDomainsForSending.placeholder':
    'Multiple domain names can be separated by spaces or newlines',
  'settings.openAdminTabAfterSendTabs': 'Open woootab Admin Page when sending tabs?',
  'settings.openAdminTabAfterSendTabs.yes': 'Automatically open (recommended)',
  'settings.openAdminTabAfterSendTabs.no': 'Do not',
  'settings.closeTabsAfterSendTabs': 'Automatically close tabs when sending tabs?',
  'settings.closeTabsAfterSendTabs.yes': 'Automatically close',
  'settings.closeTabsAfterSendTabs.no': 'Do not',
  'settings.actionAutoCloseFlags':
    'Automatically close tabs when sending through selected actions.',
  'settings.actionAutoCloseFlags.tooltip':
    'Effective when the setting "Automatically close tabs when sending tabs" is set to "Do not".',
  'settings.createNewGroupOnSendSingleTab':
    'Create a new tab group when sending a single tab?',
  'settings.createNewGroupOnSendSingleTab.tooltip':
    'If "No" is selected, the tab will be automatically sent to the first unstarred/unlocked tab group in the Staging Area.',
  'settings.allowDuplicateTabs': 'Retain duplicate tabs when sending tabs?',
  'settings.allowDuplicateTabs.yes': 'Retain',
  'settings.allowDuplicateTabs.no':
    'Remove duplicate tabs (for the tabs being sent and when merging tab groups)',
  'settings.allowDuplicateGroups': 'Retain duplicate groups when sending tabs?',
  'settings.allowDuplicateGroups.yes': 'Retain',
  'settings.allowDuplicateGroups.no':
    'Merge duplicate groups (merge the groups being sent with those in the Staging Area)',

  /* 打开标签页配置 */
  'settings.restoreInNewWindow': 'Open tab group in a new window?',
  'settings.deleteAfterRestore':
    'Remove tabs from the woootab list after opening tabs or tab group?',
  'settings.deleteAfterRestore.yes': 'Remove (locked tabs remain)',
  'settings.deleteAfterRestore.no': 'Keep all (recommended)',
  'settings.discardWhenOpenTabs': 'Auto-hibernate when opening multiple tabs?',
  'settings.silentOpenTabModifierKey':
    'Modifier key for opening a tab silently (in background):',
  'settings.openTabModifierKey': 'Modifier key for opening a tab in the foreground:',
  'settings.openTabModifierKey.tooltip':
    'Foreground opening takes precedence over background opening. When the modifier keys for both types of opening are the same, the foreground opening action will be triggered.',
  'settings.openingTabsOrder': 'The order when opening multiple tabs:',
  'settings.unnamedGroupRestoreAsGroup':
    'Restore the unnamed group as a browser tab group?',
  'settings.namedGroupRestoreAsGroup': 'Restore the named group as a browser tab group?',

  /* 页面标题配置 */
  'settings.pageTitleConfig': 'Page title overwrite:',
  'settings.pageTitleConfig.drawerTitle': 'Page Title Overwrite',

  /* 全局搜索配置 */
  'settings.globalSearchDeleteAfterOpen':
    'Remove tabs from the woootab list after opening them?',
  'settings.globalSearchDeleteAfterOpen.yes': 'Remove (locked tabs remain)',
  'settings.globalSearchDeleteAfterOpen.no': 'Keep all (recommended)',

  /* 其他操作配置 */
  'settings.deleteUnlockedEmptyGroup': 'Remove empty groups when clearing tabs?',
  'settings.deleteUnlockedEmptyGroup.yes': 'Automatically remove (retain locked groups)',
  'settings.deleteUnlockedEmptyGroup.no': 'Do not',
  'settings.confirmBeforeDeletingTabs': 'Confirm before removing tabs?',
  'settings.confirmBeforeDeletingGroups': 'Confirm before removing tab groups?',
  'settings.linkTemplate': 'Copy links format template for tab groups',
  'settings.linkTemplate.placeholder': 'Default format',
  'settings.linkTemplate.tooltip': 'Format for copy links, using the Mustache format',
  'settings.tabCountThreshold': 'Threshold setting for current category:',
  'settings.tabCountThreshold.tooltip':
    'To ensure performance, when the number of tabs in the category exceeds a certain threshold, the right panel will enable virtual scrolling, displaying partial tab groups based on the scrolling position.',
  'settings.groupInsertPosition':
    'Position for inserting tab groups when moving or inserting them into the target category:',
  'settings.groupInsertPosition.tooltip':
    'If set to "Top", the tab groups will be inserted at the top of the target category. If set to "Bottom", the tab groups will be inserted at the bottom of the target category.',
  'settings.tabInsertPosition':
    'Position for inserting tabs when moving or inserting them into the target tab group:',
  'settings.tabInsertPosition.tooltip':
    'If set to "Top", the tabs will be inserted at the top of the target tab group. If set to "Bottom", the tabs will be inserted at the bottom of the target tab group.',

  /* 展示配置 */
  'settings.groupActionBtnStyle': 'Action button style (for tab groups and tabs):',
  'settings.groupActionBtnsCommonlyUsed':
    'Configure commonly used tab group action buttons:',
  'settings.groupActionBtnsCommonlyUsed.tooltip':
    'Selected buttons will be displayed prominently, while unselected ones will be collapsed into the "More" menu.',
  'settings.showOpenedTabCount': 'Display the number of open tabs on the extension icon?',
  'settings.showPageContextMenus': 'Display ContextMenu on your webpage?',
  'settings.contextMenuConfig': 'Configure ContextMenu items:',
  'settings.contextMenuConfig.tooltip':
    'Select which ContextMenu items to display and drag to reorder. The first 5 menu items will be displayed prominently; the others will be collapsed into the "More" menu.',
  'settings.popupModuleDisplays':
    'Choose the modules to be displayed in the "Popup Panel"',
  'settings.popupModuleDisplays.tooltip':
    'If any panel module is selected, the Popup Panel will display when clicking the extension icon. Otherwise, the "Send All Tabs" action will be triggered directly.',
  'settings.autoExpandHomeTree': 'Automatically expand the tree list on Home Page?',
  'settings.newTabDisplay': 'Open new tabs with:',
  'settings.newTabDisplay.tooltip':
    'New installations show the workbench. Content stays in the native new tab, keeping its New Tab title and empty address bar ready for typing. Saved choices apply to new tabs.',
  'settings.newTabDisplay.homePage': 'Workbench (saved tabs)',
  'settings.newTabDisplay.niceNewtab': 'woootab Newtab Page (woootab-controlled)',
  'settings.newTabDisplay.default': 'Browser new tab page',
  'settings.pageWidthType': 'Width of the page content area:',
  'settings.pageWidthType.fixed': 'Fixed',
  'settings.pageWidthType.responsive': 'Responsive',
  'settings.showTabTitleTooltip': 'Show a tooltip when hovering over a tab?',

  /* 快照配置 */
  'settings.restoreSnapshotAfterBrowserLaunch':
    'Restore previously opened tabs after launching the browser?',
  'settings.scheduledSnapshotsEnabled': 'Enable scheduled snapshots',
  'settings.scheduledSnapshotInterval': 'Capture interval (minutes)',
  'settings.scheduledSnapshotLimit':
    'Maximum scheduled snapshots to keep (one window per snapshot)',
  'settings.scheduledSnapshotLimit.tooltip':
    'When the limit is exceeded, snapshots are removed from the end of the scheduled snapshots list.',
  'settings.snapshotTrimConfirm':
    'Saving will remove {count, plural, one {# scheduled snapshot} other {# scheduled snapshots}} from the end of the list. Continue?',

  /* 自动同步配置 */
  'settings.remoteSyncWithSettings': 'Sync preferences along with list data?',
  'settings.autoSync': 'Enable Auto Sync?',
  'settings.autoSyncTimeUnit': 'Auto-sync interval unit:',
  'settings.autoSyncTimeUnit.m': 'Minutes',
  'settings.autoSyncTimeUnit.h': 'Hours',
  'settings.autoSyncInterval': 'Auto-sync interval ({unit}):',
  'settings.autoSyncTimeRanges': 'Auto-sync active time ranges:',
  'settings.autoSyncTimeRanges.addRange': 'Add time range',
  'settings.autoSyncType': 'Auto Sync Type',
  'settings.autoSyncType.tooltip':
    'A merging push does not perform a diff - comparison deletion. It merges remote and local data and then pushes the result to the remote. To sync deletions, remove items locally and then manually overwrite the remote.',
  'settings.syncType.autoPullMerge':
    'Auto Pull (Merge): Pull remote data and merge to local.',
  'settings.syncType.autoPullForce': 'Auto Pull (Force): Force to overwrite local data.',
  'settings.syncType.autoPushMerge':
    'Auto Push (Merge): Merge to local data and then push to remote (recommended).',
  'settings.syncType.autoPushForce': 'Auto Push (Force): Force to overwrite remote data.',
  'settings.syncType.manualPullMerge':
    'Manual Pull (Merge): Pull remote data and merge to local.',
  'settings.syncType.manualPullForce':
    'Manual Pull (Force): Force to overwrite local data.',
  'settings.syncType.manualPushMerge':
    'Manual Push (Merge): Merge to local data and then push to remote (recommended).',
  'settings.syncType.manualPushForce':
    'Manual Push (Force): Force to overwrite remote data.',
};

export default enUS;
