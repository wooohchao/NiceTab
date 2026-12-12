import { memo, useMemo, useContext, useLayoutEffect } from 'react';
import { Button, Empty, Input, Dropdown } from 'antd';
import { PlusSquareFilled } from '@ant-design/icons';
import ViewSwitcher from '../components/ViewSwitcher';
import WorkbenchIcon from '../components/WorkbenchIcon';
import WorkbenchPageTitle from '../components/WorkbenchPageTitle';
import {
  Virtuoso,
  VirtuosoHandle,
  type FlatIndexLocationWithAlign,
} from 'react-virtuoso';

import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import { settingsUtils } from '~/entrypoints/common/storage';

import type { TreeDataNodeTag, TreeDataNodeTabGroup, MoveToCallbackProps } from './types';
import { StyledGroupList } from './Home.styled';
import TabGroup from './TabGroup';
import { HomeContext } from './hooks/treeData';
import { getSelectedCounts } from './utils';

const ListItem = memo(
  ({
    tabGroup,
    onAddTab,
    view,
    searching,
  }: {
    tabGroup: TreeDataNodeTabGroup;
    view: 'grid' | 'list';
    searching: boolean;
    onAddTab: (node: TreeDataNodeTabGroup) => void;
  }) => {
    const { treeDataHook } = useContext(HomeContext);
    const {
      // selectedTagKey,
      selectedTabGroupKey,
      handleSelect,
      refreshTreeData,
      handleTabGroupRemove,
      handleTabGroupCreate,
      handleTabGroupChange,
      handleTabGroupStarredChange,
      handleTabGroupDedup,
      handleTabGroupCopy,
      handleTabGroupRestore,
    } = treeDataHook;

    // const settings = settingsUtils.settings || {};

    // 移动单个标签组
    const handleTabGroupMoveTo = async ({
      moveData,
      targetData,
      selected,
    }: MoveToCallbackProps) => {
      refreshTreeData(treeData => {
        if (selected) {
          const { groupId, tabs } = moveData || {};
          const { targetTagId, targetGroupId } = targetData || {};
          if (!groupId) return;
          // 如果是移动标签页的话，则不需要重新选择标签组
          if (tabs && tabs?.length > 0) return;
          if (!targetTagId) return;

          let group = null;
          for (let tag of treeData) {
            if (!!targetTagId && tag.key !== targetTagId) continue;
            if (!targetGroupId) {
              handleSelect(treeData, [targetTagId], { node: tag as TreeDataNodeTag });
              break;
            }
            for (let g of tag.children || []) {
              if (g.key === targetGroupId) {
                group = g;
                break;
              }
            }
          }
          group &&
            handleSelect(treeData, [groupId], { node: group as TreeDataNodeTabGroup });
        }
      });
    };

    return (
      <TabGroup
        view={view}
        canDrag={!searching}
        canDrop={!searching}
        key={tabGroup.key}
        tagId={tabGroup.parentKey}
        tagLocked={tabGroup.parentData?.isLocked}
        selected={tabGroup.key === selectedTabGroupKey}
        // refreshKey={
        //   !virtual && tabGroup.key === selectedTabGroupKey ? refreshKey : undefined
        // }
        {...tabGroup?.originData}
        // actionBtnStyle={settings.groupActionBtnStyle || 'icon'}
        actionBtnStyle="icon"
        onChange={data => handleTabGroupChange(tabGroup, data)}
        onRemove={() => handleTabGroupRemove(tabGroup)}
        onCreate={handleTabGroupCreate}
        onRestore={mode => handleTabGroupRestore(tabGroup, mode)}
        onStarredChange={isStarred => handleTabGroupStarredChange(tabGroup, isStarred)}
        onDedup={() => handleTabGroupDedup(tabGroup)}
        onCopy={handleTabGroupCopy}
        onAddTab={() => onAddTab(tabGroup)}
        onMoveTo={handleTabGroupMoveTo}
      ></TabGroup>
    );
  },
);

export default function TabGroupList({
  virtual,
  onAddTab,
  openedTabsCollapsed,
  onToggleOpenedTabs,
}: {
  virtual?: boolean;
  openedTabsCollapsed?: boolean;
  onToggleOpenedTabs?: () => void;
  onAddTab: (node: TreeDataNodeTabGroup) => void;
}) {
  const { $fmt } = useIntlUtls();
  const { treeDataHook } = useContext(HomeContext);
  const { selectedTagKey, selectedTabGroupKey, selectedTag, refreshKey } = treeDataHook;
  const [filter, setFilter] = useState<'all' | 'starred' | 'locked'>('all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [query, setQuery] = useState('');
  const [alphabetical, setAlphabetical] = useState(false);
  const groups = useMemo(() => {
    const list = ((selectedTag?.children || []) as TreeDataNodeTabGroup[]).filter(
      group =>
        filter === 'all' ||
        (filter === 'starred' ? group.originData?.isStarred : group.originData?.isLocked),
    );
    const term = query.trim().toLocaleLowerCase();
    const matched = term
      ? list.flatMap(group => {
          if ((group.originData?.groupName || '').toLocaleLowerCase().includes(term))
            return [group];
          const tabList = group.originData.tabList.filter(tab =>
            `${tab.title || ''} ${tab.url || ''}`.toLocaleLowerCase().includes(term),
          );
          return tabList.length
            ? [{ ...group, originData: { ...group.originData, tabList } }]
            : [];
        })
      : list;
    return alphabetical
      ? [...matched].sort((a, b) =>
          (a.originData?.groupName || '').localeCompare(b.originData?.groupName || ''),
        )
      : matched;
  }, [selectedTag?.children, filter, alphabetical, query]);
  const [scrollParent, setScrollParent] = useState<HTMLElement>();
  useEffect(() => {
    setScrollParent(document.getElementById('main') || undefined);
  }, []);
  const listRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = listRef.current;
    if (!element) return;
    const updateNameWidth = () => {
      const title = element.querySelector('.group-name-wrapper .text-readonly');
      if (!title) return;
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) return;
      context.font = getComputedStyle(title).font;
      const longest = Math.max(
        ...groups.map(group => context.measureText(group.title || '').width),
      );
      // All group headers share the widest name column, capped by the available panel width.
      const available =
        element.clientWidth -
        parseFloat(getComputedStyle(element).paddingLeft) -
        parseFloat(getComputedStyle(element).paddingRight);
      element.style.setProperty(
        '--group-name-width',
        `${Math.ceil(Math.min(Math.max(longest + 40, 136), available * 0.4, 360))}px`,
      );
    };
    updateNameWidth();
    const observer = new ResizeObserver(updateNameWidth);
    observer.observe(element);
    void document.fonts.ready.then(updateNameWidth);
    return () => observer.disconnect();
  }, [groups]);
  const selectedTabGroupRef = useRef<HTMLDivElement>(null);
  const virtuosoRef = useRef<VirtuosoHandle>(null);

  const counts = useMemo(() => {
    return getSelectedCounts(selectedTag?.originData);
  }, [selectedTag?.originData]);

  const initialConfig = useMemo(() => {
    const index = groups.findIndex(group => group.key === selectedTabGroupKey) || 0;
    return {
      index: index > -1 ? index : 0,
      align: 'start',
      behavior: 'auto',
      offset: -180,
    } as FlatIndexLocationWithAlign;
  }, [groups, selectedTabGroupKey]);
  const prevSelectedTagKey = useRef(selectedTagKey);
  const scrollHandler = useCallback(() => {
    if (virtual && virtuosoRef.current) {
      const index = groups.findIndex(group => group.key === selectedTabGroupKey) || 0;
      virtuosoRef.current?.scrollToIndex({
        index: index > -1 ? index : 0,
        align: 'start',
        behavior: 'auto',
        offset: -180,
      });
    } else if (!virtual && selectedTabGroupRef.current) {
      // const offsetTop = selectedTabGroupRef.current?.offsetTop || 0;
      // window.scrollTo({ top: offsetTop - 100, behavior: 'instant' });

      if (!scrollParent) return;
      const target = selectedTabGroupRef.current;
      const top =
        target.getBoundingClientRect().top -
        scrollParent.getBoundingClientRect().top +
        scrollParent.scrollTop;
      if (
        top < scrollParent.scrollTop ||
        top + Math.min(target.offsetHeight, 240) >
          scrollParent.scrollTop + scrollParent.clientHeight
      )
        scrollParent.scrollTo({ top: Math.max(0, top - 16), behavior: 'auto' });
    }
  }, [virtual, groups, selectedTabGroupKey, scrollParent]);

  useEffect(() => {
    if (selectedTagKey === prevSelectedTagKey.current) {
      scrollHandler();
      return;
    }
    prevSelectedTagKey.current = selectedTagKey;
    // 切换分类时由新挂载的虚拟列表完成初始定位，避免打断它对组高度的测量。
    if (virtual) return;
    const timer = setTimeout(scrollHandler, 100);
    return () => clearTimeout(timer);
  }, [selectedTagKey, selectedTabGroupKey]);

  return (
    <StyledGroupList
      ref={listRef}
      className={`main-content-wrapper main-inner collection-${view}-view`}
    >
      {/* {virtual && (
        <div className="tip">
          <Typography.Text type="warning">{$fmt('home.tip.tooManyTabs')}</Typography.Text>
        </div>
      )} */}
      <header className="page-heading collection-heading workspace-heading">
        <WorkbenchPageTitle
          onBack={
            selectedTabGroupKey
              ? () =>
                  treeDataHook.handleSelect(treeDataHook.treeData, [selectedTagKey!], {
                    node: selectedTag,
                  })
              : undefined
          }
        >
          <h1
            id="page-title"
            className="workspace-title"
            title={selectedTag?.originData?.tagName}
          >
            {selectedTag?.originData?.tagName || $fmt('home.tabGroupList')}
          </h1>
        </WorkbenchPageTitle>
        <div className="collection-toolbar-row collection-icon-toolbar">
          <div className="collection-search">
            <Input
              className="workspace-search search-field global-search"
              prefix={<WorkbenchIcon name="search" />}
              allowClear
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={$fmt('workspace.search')}
              aria-label={$fmt('workspace.search')}
            />
          </div>
          <div className="collection-tools collection-icon-tools">
            <Button
              type="text"
              className="workspace-row-control icon-btn sort-button"
              icon={<WorkbenchIcon name="sort" />}
              title={$fmt(
                alphabetical ? 'workspace.nameOrder' : 'workspace.defaultOrder',
              )}
              aria-label={$fmt(
                alphabetical ? 'workspace.nameOrder' : 'workspace.defaultOrder',
              )}
              aria-pressed={alphabetical}
              onClick={() => setAlphabetical(value => !value)}
            />
            <Button
              type="text"
              className="workspace-row-control icon-btn tabs-panel-trigger"
              icon={<WorkbenchIcon name="panel" />}
              onClick={onToggleOpenedTabs}
              aria-label={$fmt('common.openedTabs')}
              title={$fmt('common.openedTabs')}
              aria-expanded={!openedTabsCollapsed}
            />
            <ViewSwitcher value={view} onChange={setView} />
            <Dropdown
              menu={{
                selectedKeys: [filter],
                items: (['all', 'starred', 'locked'] as const).map(value => ({
                  key: value,
                  label: $fmt(
                    value === 'all'
                      ? 'workspace.allGroups'
                      : value === 'starred'
                        ? 'workspace.starred'
                        : 'workspace.locked',
                  ),
                })),
                onClick: ({ key }) => setFilter(key as typeof filter),
              }}
              trigger={['click']}
            >
              <Button
                type="text"
                className="workspace-row-control icon-btn collection-filter-trigger"
                icon={<WorkbenchIcon name="star" />}
                aria-label={$fmt('common.filter')}
                title={$fmt('common.filter')}
              />
            </Dropdown>
            <Button
              type="text"
              className="workspace-row-control icon-btn create-icon primary compact-create-icon"
              icon={<WorkbenchIcon name="plus-square" />}
              disabled={!selectedTagKey || selectedTag?.originData?.isLocked}
              title={$fmt('workspace.newGroup')}
              aria-label={$fmt('workspace.newGroup')}
              onClick={() => treeDataHook.handleTabGroupCreate(selectedTagKey!)}
            />
          </div>
        </div>
      </header>
      <div
        id="groups"
        className={`groups folder-groups ${view === 'list' ? 'list-view' : ''}`}
      >
        {!groups.length && <Empty description={$fmt('common.noData')} />}

        {virtual && scrollParent ? (
          <Virtuoso
            key={`${selectedTagKey}:${filter}:${view}:${alphabetical}`}
            ref={virtuosoRef}
            customScrollParent={scrollParent}
            initialTopMostItemIndex={initialConfig}
            overscan={12}
            increaseViewportBy={{ top: 1200, bottom: 1200 }}
            data={groups}
            itemContent={(_, tabGroup) => (
              <ListItem
                tabGroup={tabGroup}
                onAddTab={onAddTab}
                view={view}
                searching={!!query.trim()}
              />
            )}
          />
        ) : (
          (groups as TreeDataNodeTabGroup[])?.map(
            (tabGroup: TreeDataNodeTabGroup) =>
              tabGroup?.originData && (
                <div
                  ref={tabGroup.key === selectedTabGroupKey ? selectedTabGroupRef : null}
                  key={tabGroup.key}
                >
                  <ListItem
                    tabGroup={tabGroup}
                    onAddTab={onAddTab}
                    view={view}
                    searching={!!query.trim()}
                  />
                </div>
              ),
          )
        )}
      </div>
    </StyledGroupList>
  );
}
