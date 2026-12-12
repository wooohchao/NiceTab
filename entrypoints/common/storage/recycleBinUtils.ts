// import { storage } from 'wxt/storage';
import dayjs from 'dayjs';

import { getRandomId } from '~/entrypoints/common/utils';
import type { TagItem, GroupItem, TabItem, CountInfo } from '~/entrypoints/types';

import Store from './instanceStore';
import TabListUtils from './tabListUtils';

// 回收站工具类
export default class RecycleBinUtils extends TabListUtils {
  tagList: TagItem[] = [];
  countInfo: CountInfo = {
    tagCount: 0,
    groupCount: 0,
    tabCount: 0,
  };
  storageKey: `local:${string}` = 'local:recycleBin';
  clearStatusKey: `local:${string}` = 'local:clearStatus';

  constructor() {
    super();
    this.checkAndClear();
  }

  // 回收站只保存实际回收的分类，可以为空。
  protected normalizeTagList(list: TagItem[]) {
    return list;
  }

  // 批量添加分类
  async addTags(tags: TagItem[]) {
    if (!tags?.length) return [];
    await this.setTagList(await this.getListWithAddedTags(tags));
  }
  async getListWithAddedTags(tags: TagItem[]) {
    const storedList = await this.getTagList();
    let tagList = storedList.map(tag => ({
      ...tag,
      groupList: (tag.groupList ?? []).map(group => ({ ...group })),
    }));
    for (let index = tags.length - 1; index >= 0; index--) {
      const tag = tags[index];
      tagList = this.addTabGroupsBasic(tagList, tag, tag.groupList);
    }

    return tagList;
  }
  // 先成功写入目标，再移除回收记录；失败时源记录仍可恢复。
  async recoverTag(tag: TagItem) {
    return this.recoverTags([tag]);
  }
  async recoverTags(tags: TagItem[]) {
    const source = await this.getTagList();
    const restoring = source.filter(tag => tags.some(item => item.tagId === tag.tagId));
    let destination = structuredClone(await Store.tabListUtils.getTagList());
    for (let index = restoring.length - 1; index >= 0; index--) {
      const tag = restoring[index];
      destination = this.recoverTabGroupsBasic(destination, tag, tag.groupList);
    }
    await Store.tabListUtils.setTagList(destination);
    const remaining = source.filter(
      tag => !restoring.some(item => item.tagId === tag.tagId),
    );
    await this.setTagList(remaining);
    return remaining;
  }
  // 全部还原
  async recoverAll() {
    let tagList = await this.getTagList();
    await this.recoverTags(tagList);
  }
  // 批量添加标签组（内部调用：多分类循环添加）
  addTabGroupsBasic(tagList: TagItem[], tag: TagItem, groups: GroupItem[]) {
    let isTagInRecycleBin = false;
    for (let t of tagList) {
      // 如果回收站中有相同的标签组，则合并标签组
      if (t.tagId === tag.tagId) {
        isTagInRecycleBin = true;
        for (let group of groups) {
          let isGroupInRecycleBin = false;
          for (let g of t.groupList) {
            if (g.groupId === group.groupId) {
              isGroupInRecycleBin = true;
              g.tabList = [...group.tabList, ...g.tabList];
              break;
            }
          }
          if (!isGroupInRecycleBin) {
            t.groupList.unshift({ ...group, isLocked: false, isStarred: false });
          }
        }
        break;
      }
    }
    // 如果回收站没有相同的分类，则直接添加新的分类
    if (!isTagInRecycleBin) {
      tagList.unshift({
        ...tag,
        groupList: groups.map(group => ({
          ...group,
          isLocked: false,
          isStarred: false,
        })),
      });
    }

    return tagList;
  }
  // 批量添加标签组（外部调用：单分类添加）
  async addTabGroups(tag: TagItem, groups: GroupItem[]) {
    let tagList = await this.getTagList();
    tagList = this.addTabGroupsBasic(tagList, tag, groups);
    await this.setTagList(tagList);
    return tagList;
  }

  // 批量还原标签组（内部调用：多分类循环还原）
  recoverTabGroupsBasic(storeTagList: TagItem[], tag: TagItem, groups: GroupItem[]) {
    const usedGroupIds = new Set(
      storeTagList.flatMap(category => category.groupList.map(group => group.groupId)),
    );
    const groupForInsertion = (group: GroupItem) => {
      let groupId = group.groupId;
      while (usedGroupIds.has(groupId)) groupId = getRandomId();
      usedGroupIds.add(groupId);
      return groupId === group.groupId ? group : { ...group, groupId };
    };
    let isTagInListStore = false;
    for (let storeTag of storeTagList) {
      if (storeTag.tagId === tag.tagId) {
        isTagInListStore = true;
        for (let group of groups) {
          let isGroupInListStore = false;
          for (let storeGroup of storeTag.groupList) {
            if (storeGroup.groupId === group.groupId) {
              isGroupInListStore = true;
              const existingIds = new Set(storeGroup.tabList.map(tab => tab.tabId));
              storeGroup.tabList = [
                ...group.tabList.filter(tab => !existingIds.has(tab.tabId)),
                ...storeGroup.tabList,
              ];
              break;
            }
          }
          if (!isGroupInListStore) {
            const unstarredIndex = storeTag.groupList.findIndex(g => !g.isStarred);
            storeTag.groupList.splice(
              unstarredIndex > -1 ? unstarredIndex : storeTag.groupList.length,
              0,
              groupForInsertion(group),
            );
          }
        }
        break;
      }
    }
    if (!isTagInListStore) {
      storeTagList.unshift({ ...tag, groupList: groups.map(groupForInsertion) });
    }

    return storeTagList;
  }
  // 从回收站重新查找稳定 ID，保留其余未选择记录。
  async recoverTabGroups(tag: TagItem, groups: GroupItem[]) {
    const source = await this.getTagList();
    const category = source.find(item => item.tagId === tag.tagId);
    if (!category) return source;
    const selected = category.groupList.filter(group =>
      groups.some(item => item.groupId === group.groupId),
    );
    if (!selected.length) return source;
    const destination = this.recoverTabGroupsBasic(
      structuredClone(await Store.tabListUtils.getTagList()),
      category,
      selected,
    );
    await Store.tabListUtils.setTagList(destination);
    const remaining = source
      .map(item =>
        item.tagId === category.tagId
          ? {
              ...item,
              groupList: item.groupList.filter(
                group =>
                  !selected.some(
                    selectedGroup => selectedGroup.groupId === group.groupId,
                  ),
              ),
            }
          : item,
      )
      .filter(item => item.groupList.length);
    await this.setTagList(remaining);
    return remaining;
  }

  async recoverTabs(tagId: string, groupId: string, tabIds: string[]) {
    const source = await this.getTagList();
    const category = source.find(item => item.tagId === tagId);
    const group = category?.groupList.find(item => item.groupId === groupId);
    if (!category || !group) return source;
    const tabs = group.tabList.filter(tab => tabIds.includes(tab.tabId));
    if (!tabs.length) return source;
    const destination = this.recoverTabGroupsBasic(
      structuredClone(await Store.tabListUtils.getTagList()),
      category,
      [{ ...group, tabList: tabs }],
    );
    await Store.tabListUtils.setTagList(destination);
    return this.removeRecycledTabs(tagId, groupId, tabIds);
  }

  async removeRecycledTabs(tagId: string, groupId: string, tabIds: string[]) {
    const source = await this.getTagList();
    const remaining = source
      .map(tag =>
        tag.tagId === tagId
          ? {
              ...tag,
              groupList: tag.groupList
                .map(group =>
                  group.groupId === groupId
                    ? {
                        ...group,
                        tabList: group.tabList.filter(tab => !tabIds.includes(tab.tabId)),
                      }
                    : group,
                )
                .filter(group => group.tabList.length),
            }
          : tag,
      )
      .filter(tag => tag.groupList.length);
    await this.setTagList(remaining);
    return remaining;
  }

  async addTabs(tag: TagItem, group: GroupItem, tabs: TabItem[]) {
    const tagList = await this.getTagList();
    let isTagInRecycleBin = false;
    let isGroupInRecycleBin = false;
    for (let t of tagList) {
      // 如果回收站中有相同的标签组，则合并标签组
      if (t.tagId === tag.tagId) {
        isTagInRecycleBin = true;
        for (let g of t.groupList) {
          if (g.groupId === group.groupId) {
            isGroupInRecycleBin = true;
            g.tabList = [...tabs, ...g.tabList];
            break;
          }
        }
        if (!isGroupInRecycleBin) {
          t.groupList.unshift({
            ...group,
            isLocked: false,
            isStarred: false,
            tabList: tabs,
          });
        }
        break;
      }
    }
    // 如果回收站没有相同的分类，则直接添加新的分类
    if (!isTagInRecycleBin) {
      const newGroup = { ...group, isLocked: false, isStarred: false, tabList: tabs };
      tagList.unshift({ ...tag, groupList: [newGroup] });
    }
    await this.setTagList(tagList);
    return tagList;
  }
  // 每天检查并清空回收站
  async checkAndClear() {
    const status = await storage.getItem<{ clearedFlag: boolean; date: string }>(
      this.clearStatusKey,
    );
    const { clearedFlag, date } = status || {};
    const isToday = dayjs().isSame(dayjs(date), 'day');
    if (isToday && clearedFlag) return;

    storage.setItem(this.clearStatusKey, {
      clearedFlag: true,
      date: dayjs().format('YYYY-MM-DD'),
    });
    this.setTagList([]);
  }
}
