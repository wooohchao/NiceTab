import { LocaleKey } from './zhCN';

const enUS: Record<LocaleKey, string> = {
  'sync.frozen.bookmarkDescription':
    'Save folders, titles, URLs, and order independently.',
  'sync.frozen.gistGroup': 'Gist and WebDAV',
  'sync.bookmarks.lockedFolders':
    'Unlock folders in the bookmarks bar before pulling bookmark changes.',
  'sync.frozen.pageDescription':
    'Connect remote storage and choose how to save and sync.',
  'sync.frozen.sidebarTitle': 'Remote storage',
  'sync.frozen.search': 'Find sync sections',
  'sync.frozen.management': 'Sync management',
  'sync.frozen.newWebDAV': 'New WebDAV connection',
  'sync.frozen.configured': 'Configured',
  'sync.frozen.notConfigured': 'Not configured',
  'sync.frozen.editConnection': 'Edit configuration',
  'sync.frozen.configureConnection': 'Configure connection',
  'sync.frozen.connectionDescription': 'Save lists and preferences with {provider} Gist.',
  'sync.frozen.actions': 'Sync actions',
  'sync.frozen.actionsDescription':
    'Choose a direction and strategy. Overwrite actions require confirmation.',
  'sync.frozen.pullMerge': 'Pull and merge',
  'sync.frozen.pullMergeDescription':
    'Keep local content and add distinct remote content.',
  'sync.frozen.pushMerge': 'Merge and push',
  'sync.frozen.pushMergeDescription':
    'Merge remote and local content, then save remotely.',
  'sync.frozen.pullForce': 'Replace local',
  'sync.frozen.pullForceDescription':
    'Replace local data from remote storage, retaining bookmark recovery backup first.',
  'sync.frozen.pushForce': 'Replace remote',
  'sync.frozen.pushForceDescription':
    'Replace remote data from this device, backing up remote data first.',
  'sync.frozen.historyDescription':
    'Recent actual sync results from all configured connections.',
  'sync.frozen.clearHistory': 'Clear history',
  'sync.frozen.clearHistoryConfirm':
    'Clear local history for all connections? Remote files and saved content are unaffected.',
  'sync.frozen.provider': 'Remote storage',
  'sync.frozen.emptyWebDAV': 'Connect your WebDAV storage',
  'sync.frozen.emptyWebDAVDescription':
    'Configure a server, directory, and data file for your backups.',
  'sync.frozen.bookmarkRules': 'View merge and overwrite rules',
  'sync.frozen.historyLoadFailed': 'Could not load sync status. Please retry.',
  'sync.frozen.connectionCount': '{count} remote connections',
  'sync.bookmarks.recoveryProtected':
    'The last bookmark overwrite did not finish. Its original recovery backup is protected. Merge remains available; further pull overwrites are paused. Download and review recovery before explicitly releasing protection.',
  'sync.bookmarks.releaseRecovery': 'Release Backup Protection',
  'sync.bookmarks.releaseRecoveryConfirm':
    'Continue only after downloading the backup and handling recovery. Later syncs will be allowed to replace this original recovery backup. Continue?',
  'sync.bookmarks.title': 'Native Bookmarks Bar Sync',
  'sync.bookmarks.enable': 'Sync Chrome bookmarks bar (enable on this device)',
  'sync.bookmarks.authorize': 'Authorize Bookmarks Again',
  'sync.bookmarks.downloadBackup': 'Download Latest Local Bookmark Backup',
  'sync.bookmarks.description':
    'Include native bookmarks in existing Gist / WebDAV manual and automatic sync. A separate file preserves folders, titles, URLs and order. Missing permission or a missing remote bookmark file skips bookmarks without clearing them.',
  'sync.bookmarks.mergeRule':
    'Merge keeps local order and existing entries. Sibling bookmarks match by exact title and URL; same-name folders pair by occurrence and merge recursively. Unmatched remote entries are appended. Account and local bars match separately by occurrence; a missing corresponding bar stops the operation.',
  'sync.bookmarks.overwriteRule':
    'Pull overwrite replaces editable content in matching bars after saving a local backup. Push overwrite requires a successful remote backup. Manual overwrites require confirmation; automatic overwrites follow your chosen strategy. Chrome has no cross-operation transaction: failure during final deletion can leave mixed old and new content. Download the backup before reviewing it.',
  'sync.bookmarks.permissionRequired':
    'Bookmark permission is required. Bookmark sync is skipped; authorize it again on the Sync page.',
  'sync.bookmarks.noBar':
    'No editable bookmarks bar found. Chrome 134 or newer is required.',
  'sync.bookmarks.invalid':
    'Bookmark sync file is invalid, empty or too large. Local bookmarks were not replaced.',
  'sync.bookmarks.unmatchedBar':
    'This device lacks a corresponding account or local bookmarks bar. Bookmarks were not replaced.',
  'sync.bookmarks.writeFailed': 'Failed to write the bookmark file.',
  'sync.bookmarks.noBackup': 'No local bookmark sync backup yet.',

  'sync.settings': 'Sync Settings',
  'sync.autoSync': 'Auto Sync',
  'sync.syncing': 'Syncing',
  'sync.noAccessToken': 'No access token',
  'sync.noGithubToken': 'No GitHub access token',
  'sync.noGiteeToken': 'No Gitee access token',
  'sync.syncType.auto': 'Auto',
  'sync.syncType.autoPullMerge': 'Auto Pull (Merge)',
  'sync.syncType.autoPullForce': 'Auto Pull (Overwrite)',
  'sync.syncType.autoPushMerge': 'Auto Push (Merge)',
  'sync.syncType.autoPushForce': 'Auto Push (Force)',
  'sync.syncType.manualPullMerge': 'Manual Pull (Merge)',
  'sync.syncType.manualPullForce': 'Manual Pull (Overwrite)',
  'sync.syncType.manualPushMerge': 'Manual Push (Merge)',
  'sync.syncType.manualPushForce': 'Manual Push (Force)',
  'sync.lastSyncTime': 'Last Sync Time',
  'sync.lastSyncType': 'Last Sync Type',
  'sync.lastSyncResult': 'Last Sync Result',
  'sync.syncTime': 'Sync Time',
  'sync.syncType': 'Sync Type',
  'sync.syncResult': 'Sync Result',
  'sync.actionTip': 'Action Reminder',
  'sync.actionTip.manualPullForce':
    'This overwrites the local tab list. If bookmark sync is enabled on this device, it also replaces editable content in matching bookmark bars after saving a backup. Continue?',
  'sync.actionTip.manualPushForce':
    'This overwrites the remote tab list. If bookmark sync is enabled on this device, it also overwrites the remote bookmark file after a successful backup. Continue?',
  'sync.tip.auto': 'Auto Sync by merging push type',
  'sync.tip.autoPullMerge': 'Automatically pull remote data and merge to local.',
  'sync.tip.autoPullForce':
    'Automatically pull remote data and force to overwrite local.',
  'sync.tip.autoPushMerge':
    'Automatically pull remote data, merge to local, and then push to remote.',
  'sync.tip.autoPushForce':
    'Automatically push local data to remote (force to overwrite).',
  'sync.tip.manualPullMerge': 'Pull remote data, merge to local.',
  'sync.tip.manualPullForce': 'Pull remote data, force to overwrite local.',
  'sync.tip.manualPushMerge':
    'Pull remote data, merge to local, and then push to remote.',
  'sync.tip.manualPushForce': 'Push local data to remote (force to overwrite).',
  'sync.tip.resetStatus': 'Status Reset',
  'sync.tip.tokenChange':
    'Changing the access token will clear the local {type} sync history',
  // 'sync.tip.contentTooLarge': 'Remote file too large, truncated by gist API; cannot merge to local.',
  'sync.tip.syncHistory':
    'Sync history only retains the last 50 records, you can also clear the records manually.',
  'sync.tip.supportTip':
    'woootab supports saved tabs, preferences, and optional native Chrome bookmarks bar synchronization.',
  'sync.getYourToken': 'Get/Set your access token',
  'sync.syncHistory': 'Sync History',
  'sync.noSyncHistory': 'No Sync History',
  'sync.clearSyncHistory': 'Clear Sync History',
  'sync.removeDesc': 'Are you sure you want to remove the item?',
  'sync.noWebdavConnectionUrl': 'No WebDAV Connection URL',
  'sync.pushToAllRemotes': 'Push to All Remote Locations (Force Overwrite)',

  'sync.reason.contentTooLarge':
    'The remote file content is too large, truncated by gist API, cancel merge to local',
  'sync.reason.authFailed': 'Authentication Failed',

  'sync.connectionName': 'WebDAV Name',
  'sync.connectionUrl': 'WebDAV URL',
  'sync.username': 'WebDAV Username',
  'sync.password': 'WebDAV Password',
  'sync.addConfig': 'Add New Config',
  'sync.tip.connectionName': 'Used to distinguish different WebDAV configs',
  'sync.tip.directory': `WebDAV directory, supports multiple-level directories, e.g., <strong>/dir/subdir</strong>`,
  'sync.tip.filename': `The filename for synchronizing data, any suffix can be used, e.g., <strong>woootab-sync.txt</strong>`,

  // Backup related
  'sync.gist.description': 'Main Gist description',
  'sync.gist.backupDescription': 'Backup Gist description',
  'sync.gist.descriptionTip':
    'Identifies the same Gist, not a JSON filename. Tabs, bookmarks, and settings use separate files inside it.',
  'sync.bakFilename': 'Backup Filename',
  'sync.tip.bakFilenameGists':
    'Previous remote data saved before a push overwrites it, not a separate bookmark backup. Backup filenames include .backup; leave blank for woootab-backup.',
  'sync.bakDirectory': 'Backup Directory',
  'sync.tip.bakDirectory':
    'WebDAV remote disaster recovery backup directory. Supports multi-level directories, e.g., <strong>/dir/subdir</strong>',
};

export default enUS;
