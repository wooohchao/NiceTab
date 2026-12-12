import { useEffect, useState } from 'react';
import { Alert, Button, Modal, Space, Switch, Typography } from 'antd';
import { saveAs } from 'file-saver';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import { settingsUtils } from '~/entrypoints/common/storage';
import { ENUM_SETTINGS_PROPS as S } from '~/entrypoints/common/constants';
import {
  BOOKMARK_SYNC_BACKUP_KEY,
  type BookmarkSyncBackup,
} from '~/entrypoints/common/storage/bookmarkSync';

export default function BookmarkSyncSettings() {
  const { $fmt } = useIntlUtls();
  const [modal, modalContext] = Modal.useModal();
  const [recoveryRequired, setRecoveryRequired] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [permission, setPermission] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const refresh = async () => {
    const backup = await storage.getItem<BookmarkSyncBackup>(BOOKMARK_SYNC_BACKUP_KEY);
    setRecoveryRequired(!!backup?.recoveryRequired);
    setEnabled(!!(await settingsUtils.getSettings())[S.REMOTE_SYNC_WITH_BOOKMARKS]);
    setPermission(await browser.permissions.contains({ permissions: ['bookmarks'] }));
  };
  useEffect(() => {
    refresh();
    const unwatch = storage.watch<BookmarkSyncBackup>(BOOKMARK_SYNC_BACKUP_KEY, value => {
      setRecoveryRequired(!!value?.recoveryRequired);
    });
    browser.permissions.onAdded.addListener(refresh);
    browser.permissions.onRemoved.addListener(refresh);
    return () => {
      unwatch();
      browser.permissions.onAdded.removeListener(refresh);
      browser.permissions.onRemoved.removeListener(refresh);
    };
  }, []);
  const toggle = async (checked: boolean) => {
    // Keep the permission request in the click's synchronous call stack.
    const grant = checked
      ? browser.permissions.request({ permissions: ['bookmarks'] })
      : Promise.resolve(true);
    setBusy(true);
    setError('');
    try {
      if (!(await grant)) {
        setError($fmt('sync.bookmarks.permissionRequired'));
        return;
      }
      const settings = await settingsUtils.getSettings();
      await settingsUtils.setSettings({
        ...settings,
        [S.REMOTE_SYNC_WITH_BOOKMARKS]: checked,
      });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  const releaseRecovery = async () => {
    const confirmed = await modal.confirm({
      title: $fmt('sync.bookmarks.releaseRecovery'),
      content: $fmt('sync.bookmarks.releaseRecoveryConfirm'),
    });
    if (!confirmed) return;
    const backup = await storage.getItem<BookmarkSyncBackup>(BOOKMARK_SYNC_BACKUP_KEY);
    if (backup)
      await storage.setItem(BOOKMARK_SYNC_BACKUP_KEY, {
        ...backup,
        recoveryRequired: false,
      });
    await refresh();
  };
  const downloadBackup = async () => {
    const backup = await storage.getItem(BOOKMARK_SYNC_BACKUP_KEY);
    if (!backup) {
      setError($fmt('sync.bookmarks.noBackup'));
      return;
    }
    saveAs(
      new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }),
      'woootab-bookmarks-backup.json',
    );
  };
  return (
    <section className="admin-card bookmark-sync-card">
      <header className="admin-card-header">
        <div>
          <h2>{$fmt('sync.bookmarks.title')}</h2>
          <p>{$fmt('sync.frozen.bookmarkDescription' as never)}</p>
        </div>
      </header>
      <div className="admin-body">
        {modalContext}
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div className="bookmark-sync-row">
            <h3>{$fmt('sync.bookmarks.enable')}</h3>
            <Switch
              aria-label={$fmt('sync.bookmarks.enable')}
              checked={enabled}
              loading={busy}
              onChange={toggle}
            />
          </div>
          {!permission && (
            <Alert
              type={error ? 'error' : 'warning'}
              showIcon
              message={error || $fmt('sync.bookmarks.permissionRequired')}
              action={
                <Button onClick={() => toggle(true)} disabled={busy}>
                  {$fmt('sync.bookmarks.authorize')}
                </Button>
              }
            />
          )}
          <Space wrap className="button-row">
            <Button className="button secondary" onClick={downloadBackup}>
              {$fmt('sync.bookmarks.downloadBackup')}
            </Button>
          </Space>
          {recoveryRequired && (
            <Alert
              type="warning"
              showIcon
              message={$fmt('sync.bookmarks.recoveryProtected')}
              action={
                <Button onClick={releaseRecovery}>
                  {$fmt('sync.bookmarks.releaseRecovery')}
                </Button>
              }
            />
          )}
          <Typography.Paragraph style={{ margin: 0 }}>
            {$fmt('sync.bookmarks.description')}
          </Typography.Paragraph>
          <details className="bookmark-sync-rules rule-disclosure">
            <summary>{$fmt('sync.frozen.bookmarkRules' as never)}</summary>
            <Typography.Paragraph>
              {$fmt('sync.bookmarks.mergeRule')}
            </Typography.Paragraph>
            <Alert
              type="warning"
              showIcon
              message={$fmt('sync.bookmarks.overwriteRule')}
            />
          </details>
          {error && permission && <Alert type="error" showIcon message={error} />}
        </Space>
      </div>
    </section>
  );
}
