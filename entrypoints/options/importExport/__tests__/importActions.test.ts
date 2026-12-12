import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import { storage } from 'wxt/storage';
import { tabListUtils } from '~/entrypoints/common/storage';
import { importSavedTabs, IMPORT_BACKUP_KEY } from '../importActions';

const previous = [
  {
    tagId: 'old-category',
    tagName: 'Existing',
    createTime: '',
    isLocked: false,
    groupList: [
      {
        groupId: 'old-group',
        groupName: 'Protected original',
        createTime: '',
        isLocked: false,
        tabList: [{ tabId: 'old-tab', title: 'Original', url: 'https://old.example/' }],
      },
    ],
  },
];
const incoming = JSON.stringify([
  {
    tagName: 'Incoming',
    groupList: [
      { groupName: 'Imported', tabList: [{ title: 'New', url: 'https://new.example/' }] },
    ],
  },
]);
const html = `<DL><p>
<DT><H3>Incoming</H3>
<DL><p>
<DT><A HREF="https://new.example/">New</A>
</DL><p>
</DL><p>`;

beforeEach(async () => {
  fakeBrowser.reset();
  await tabListUtils.setTagList(structuredClone(previous));
});
afterEach(() => {
  vi.restoreAllMocks();
});

it.each([false, true])(
  '文本与HTML覆盖取消后不写入或生成替换备份（HTML:%s）',
  async htmlMode => {
    const before = await tabListUtils.getTagList();
    const confirm = vi.fn().mockResolvedValue(false);
    expect(
      await importSavedTabs(htmlMode ? html : incoming, 'overwrite', confirm, htmlMode),
    ).toBe(false);
    expect(confirm).toHaveBeenCalledWith({ groups: 1, tabs: 1 });
    expect(await tabListUtils.getTagList()).toEqual(before);
    expect(await storage.getItem(IMPORT_BACKUP_KEY)).toBeNull();
  },
);

it('有效但不支持的JSON对象不会被当成空列表覆盖', async () => {
  const before = await tabListUtils.getTagList();
  const confirm = vi.fn();
  await expect(
    importSavedTabs('{"invalid":true}', 'overwrite', confirm),
  ).rejects.toThrow();
  expect(confirm).not.toHaveBeenCalled();
  expect(await tabListUtils.getTagList()).toEqual(before);
});

it('覆盖前备份保留旧分类和全部原始ID', async () => {
  const before = await tabListUtils.getTagList();
  await importSavedTabs(incoming, 'overwrite', async () => true);
  expect(await storage.getItem(IMPORT_BACKUP_KEY)).toEqual(before);
  const imported = (await tabListUtils.getTagList()).flatMap(tag => tag.groupList);
  expect(imported.map(group => group.groupName)).toEqual(['Imported']);
});

it('备份失败时不开始覆盖，旧内容保持不变', async () => {
  const before = await tabListUtils.getTagList();
  vi.spyOn(storage, 'setItem').mockRejectedValueOnce(new Error('backup failed'));
  await expect(importSavedTabs(incoming, 'overwrite', async () => true)).rejects.toThrow(
    'backup failed',
  );
  expect(await tabListUtils.getTagList()).toEqual(before);
});

it('导入写入失败保留旧内容及可下载备份', async () => {
  const before = await tabListUtils.getTagList();
  vi.spyOn(tabListUtils, 'importTags').mockRejectedValueOnce(new Error('write failed'));
  await expect(importSavedTabs(incoming, 'overwrite', async () => true)).rejects.toThrow(
    'write failed',
  );
  expect(await tabListUtils.getTagList()).toEqual(before);
  expect(await storage.getItem(IMPORT_BACKUP_KEY)).toEqual(before);
});

it('新增导入保留旧列表，仍兼容OneTab文本', async () => {
  await importSavedTabs('https://new.example/ | New', 'append', async () => true);
  const tags = await tabListUtils.getTagList();
  expect(tags.find(tag => tag.tagId === 'old-category')).toEqual(previous[0]);
  expect(
    tags
      .flatMap(tag => tag.groupList)
      .flatMap(group => group.tabList)
      .map(tab => tab.url),
  ).toEqual(expect.arrayContaining(['https://old.example/', 'https://new.example/']));
});

it('损坏JSON不能降级为OneTab乱码URL并覆盖列表', async () => {
  const before = await tabListUtils.getTagList();
  const confirm = vi.fn().mockResolvedValue(true);
  await expect(importSavedTabs('{"broken"', 'overwrite', confirm)).rejects.toThrow();
  expect(confirm).not.toHaveBeenCalled();
  expect(await tabListUtils.getTagList()).toEqual(before);
});

it('覆盖导入不能绕过当前列表锁定，失败时保留原记录', async () => {
  await tabListUtils.setTagList(
    previous.map(tag => ({
      ...tag,
      groupList: tag.groupList.map(group => ({ ...group, isLocked: true })),
    })),
  );
  const before = await tabListUtils.getTagList();
  const confirm = vi.fn().mockResolvedValue(true);
  await expect(importSavedTabs(incoming, 'overwrite', confirm)).rejects.toThrow(
    'importLocked',
  );
  expect(confirm).not.toHaveBeenCalled();
  expect(await tabListUtils.getTagList()).toEqual(before);
});

it.each(['chrome://settings/', 'file:///tmp/example.html', 'about:blank'])(
  '保留浏览器已有支持的网址协议：%s',
  async url => {
    await importSavedTabs(
      `${url} | Existing browser URL`,
      'append',
      async () => true,
      false,
      'oneTab',
    );
    expect(
      (await tabListUtils.getTagList())
        .flatMap(tag => tag.groupList)
        .flatMap(group => group.tabList)
        .map(tab => tab.url),
    ).toContain(url);
  },
);

it('实际tabList持久写入失败后清除提前缓存，旧存储和备份都保持完整', async () => {
  const before = await tabListUtils.getTagList();
  const set = fakeBrowser.storage.local.set.bind(fakeBrowser.storage.local);
  vi.spyOn(fakeBrowser.storage.local, 'set').mockImplementation(async values => {
    if (Object.hasOwn(values, 'tabList')) throw new Error('persistent write failed');
    return set(values);
  });
  await expect(importSavedTabs(incoming, 'overwrite', async () => true)).rejects.toThrow(
    'persistent write failed',
  );
  expect(tabListUtils.tagList).toEqual(before);
  expect(await storage.getItem('local:tabList')).toEqual(before);
  expect(await storage.getItem(IMPORT_BACKUP_KEY)).toEqual(before);
});

it('显式Toby导入拒绝缺少lists的对象，确认前保留旧列表', async () => {
  const before = await tabListUtils.getTagList();
  const confirm = vi.fn().mockResolvedValue(true);
  await expect(
    importSavedTabs('{"invalid":true}', 'overwrite', confirm, false, 'toby'),
  ).rejects.toThrow();
  expect(confirm).not.toHaveBeenCalled();
  expect(await tabListUtils.getTagList()).toEqual(before);
});

it('合法Toby空lists仍明确确认0组0页，再执行用户选择的覆盖', async () => {
  const confirm = vi.fn().mockResolvedValue(true);
  expect(await importSavedTabs('{"lists":[]}', 'overwrite', confirm, false, 'toby')).toBe(
    true,
  );
  expect(confirm).toHaveBeenCalledWith({ groups: 0, tabs: 0 });
  expect((await tabListUtils.getTagList()).flatMap(tag => tag.groupList)).toEqual([]);
});
