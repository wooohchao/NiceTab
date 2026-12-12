import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { storage } from 'wxt/storage';
import { fakeBrowser } from 'wxt/testing';
import { settingsUtils, syncUtils, syncWebDAVUtils } from '~/entrypoints/common/storage';
import { requestSnapshotAction } from '~/entrypoints/common/utils/runtimeMsg';
import {
  exportPreferences,
  importPreferences,
  importSyncConfiguration,
} from '../importActions';
vi.mock('~/entrypoints/common/utils/runtimeMsg', () => ({
  requestSnapshotAction: vi.fn(),
}));
beforeEach(async () => {
  fakeBrowser.reset();
  vi.mocked(requestSnapshotAction).mockReset();
  await settingsUtils.setSettings({ language: 'en-US', autoSync: false });
  await storage.setItem('local:scheduledSnapshotLimit', 73);
});
afterEach(() => {
  vi.restoreAllMocks();
});

it('导出包含独立快照上限，未把该值重新写入普通设置', async () => {
  expect((await exportPreferences()).scheduledSnapshotLimit).toBe(73);
  expect(await storage.getItem('local:settings')).not.toHaveProperty(
    'scheduledSnapshotLimit',
  );
});
it('取消偏好导入不改旧值', async () => {
  const previous = await settingsUtils.getSettings();
  expect(
    await importPreferences(
      '{"autoSync":true}',
      async () => false,
      async () => true,
    ),
  ).toBe(false);
  expect(await settingsUtils.getSettings()).toEqual(previous);
});
it('导入上限使用后台裁剪确认，取消时回退普通偏好', async () => {
  const previous = await settingsUtils.getSettings();
  vi.mocked(requestSnapshotAction).mockResolvedValueOnce({
    status: 'confirm',
    recordIds: ['scheduled-old'],
  });
  expect(
    await importPreferences(
      '{"autoSync":true,"scheduledSnapshotLimit":1}',
      async () => true,
      async () => false,
    ),
  ).toBe(false);
  expect(await settingsUtils.getSettings()).toEqual(previous);
  expect(await storage.getItem('local:scheduledSnapshotLimit')).toBe(73);
});
it('确认裁剪将准确recordIds交给后台，不自行截断定时记录', async () => {
  vi.mocked(requestSnapshotAction)
    .mockResolvedValueOnce({ status: 'confirm', recordIds: ['scheduled-old'] })
    .mockResolvedValueOnce({ status: 'saved' });
  expect(
    await importPreferences(
      '{"scheduledSnapshotLimit":1}',
      async () => true,
      async () => true,
    ),
  ).toBe(true);
  expect(requestSnapshotAction).toHaveBeenLastCalledWith({
    action: 'setLimit',
    limit: 1,
    confirmedIds: ['scheduled-old'],
  });
});
it('后台拒绝上限保存时恢复原偏好，保留完整导入前备份', async () => {
  const previous = await exportPreferences();
  vi.mocked(requestSnapshotAction).mockResolvedValueOnce({ status: 'failed' });
  await expect(
    importPreferences(
      '{"autoSync":true,"scheduledSnapshotLimit":40}',
      async () => true,
      async () => true,
    ),
  ).rejects.toThrow();
  expect(await exportPreferences()).toEqual(previous);
  expect(await storage.getItem('local:settingsImportBackup')).toEqual(previous);
});
it('同步配置的第二次写入失败后恢复先前Gist配置，保留下载备份', async () => {
  await storage.setItem(syncUtils.storageConfigKey, {
    ...(await syncUtils.getConfig()),
    github: {
      accessToken: 'old-test-token',
      gistId: 'existing-gist-id',
      filename: 'original',
      autoSync: true,
    },
  });
  const history = { github: [{ message: 'previous record' }], gitee: [] };
  await storage.setItem(syncUtils.storageResultKey, history);
  const previous = {
    syncConfig: await syncUtils.getConfig(),
    syncWebDAVConfig: await syncWebDAVUtils.getConfig(),
  };
  vi.spyOn(syncWebDAVUtils, 'setConfig').mockRejectedValueOnce(new Error('write failed'));
  await expect(
    importSyncConfiguration(
      '{"syncConfig":{"github":{"accessToken":"test-only-token"}},"syncWebDAVConfig":{"configList":[]}}',
      async () => true,
    ),
  ).rejects.toThrow('write failed');
  expect(await syncUtils.getConfig()).toEqual(previous.syncConfig);
  expect(await syncWebDAVUtils.getConfig()).toEqual(previous.syncWebDAVConfig);
  expect(await storage.getItem('local:syncConfigImportBackup')).toMatchObject(previous);
  expect(await storage.getItem(syncUtils.storageResultKey)).toEqual(history);
});

it.each([
  { autoSync: true, autoSyncTimeRanges: '09:00' },
  { autoSyncTimeRanges: [['25:00', '23:59']] },
  { autoSyncInterval: -1 },
  { closeTabsAfterSendTabs: 'false' },
  { themeType: 'invalid' },
  { contextMenuConfig: [{ menuId: 'action:sendAllTabs', display: 'yes' }] },
])('拒绝不符合已有字段运行约束的偏好：%j', async values => {
  const before = await exportPreferences();
  const confirm = vi.fn().mockResolvedValue(true);
  await expect(
    importPreferences(JSON.stringify(values), confirm, async () => true),
  ).rejects.toThrow();
  expect(confirm).not.toHaveBeenCalled();
  expect(await exportPreferences()).toEqual(before);
});

it.each(['auto-push-force', 'auto-pull-force'] as const)(
  '保留正式覆盖策略%s，合法导出偏好能原样导回',
  async autoSyncType => {
    await settingsUtils.setSettings({
      ...(await settingsUtils.getSettings()),
      autoSyncType,
    });
    const exported = await exportPreferences();
    expect(
      await importPreferences(
        JSON.stringify(exported),
        async () => true,
        async () => true,
      ),
    ).toBe(true);
    expect(await exportPreferences()).toEqual(exported);
  },
);
