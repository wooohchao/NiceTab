import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { browser, Tabs } from 'wxt/browser';
import { Empty, Checkbox, Button, Alert, Tooltip, Typography, theme } from 'antd';
import {
  CloseOutlined,
  CoffeeOutlined,
  PlusOutlined,
  LayoutOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { debounce } from 'lodash-es';
import type { SendTargetProps } from '~/entrypoints/types';
import { tabListUtils } from '~/entrypoints/common/storage';
import { isGroupSupported, sendRuntimeMessage } from '~/entrypoints/common/utils';
import { getAdminTabInfo } from '~/entrypoints/common/tabs';
import {
  TAB_EVENTS,
  TAB_GROUP_EVENTS,
  ENUM_COLORS,
} from '~/entrypoints/common/constants';
import { GlobalContext, useIntlUtls } from '~/entrypoints/common/hooks/global';
import ActionBtnList, {
  type ActionOptionItem,
} from '~/entrypoints/common/components/ActionBtnList';
import { StyledActionIconBtn } from '~/entrypoints/common/style/Common.styled';
import DndComponent, {
  idleState,
  type DraggableStateItem,
  type DragData,
} from '~/entrypoints/common/components/DndComponent';
import type { RightPanelLayoutProps } from '../../components/RightPanelLayout';
import { StyledRightPanelWrapper } from '../Home.styled';
import SendTargetModal from '../SendTargetModal';
import WorkbenchIcon from '../../components/WorkbenchIcon';
import { eventEmitter as homeEventEmitter } from '../hooks/homeCustomEvent';
import { StyledOpenedTabsActions, StyledOpenedTabsHeader } from './OpenedTabs.styled';
import TabGroupItem, { type TabGroupItemProps } from './TabGroupItem';
import type { TabItemProps, QuickSelectFunc } from './TabItem';
import { dndKeys } from '../constants';

const dndKey = dndKeys.tabGroupItem;

export type OpenedGroupDragData = DragData & {
  selectedGroup: TabGroupItemProps;
  selectedTabs: Tabs.Tab[];
};

export default function RightPanel(rightPanelProps: RightPanelLayoutProps) {
  const { token } = theme.useToken();
  const { $fmt } = useIntlUtls();
  const { $message } = useContext(GlobalContext);
  const [tabs, setTabs] = useState<Tabs.Tab[]>([]);
  const [tabGroupList, setTabGroupList] = useState<TabGroupItemProps[]>([]);
  const [selectedTabIds, setSelectedTabIds] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const visibleGroups = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return term
      ? tabGroupList.flatMap(group => {
          const filtered = group.groupName.toLocaleLowerCase().includes(term)
            ? group.tabs
            : group.tabs.filter(tab =>
                `${tab.title || ''} ${tab.url || ''}`.toLocaleLowerCase().includes(term),
              );
          return filtered.length ? [{ ...group, tabs: filtered }] : [];
        })
      : tabGroupList;
  }, [tabGroupList, search]);
  const visibleTabs = useMemo(
    () => visibleGroups.flatMap(group => group.tabs),
    [visibleGroups],
  );
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [collectTabIds, setCollectTabIds] = useState<number[] | null>(null);
  const [collecting, setCollecting] = useState(false);
  const collectingRef = useRef(false);

  const selectedTabs = useMemo(() => {
    return tabs.filter(tab => tab.id && selectedTabIds.includes(tab.id));
  }, [tabs, selectedTabIds]);

  const initTabs = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const allTabs = await browser.tabs.query({ currentWindow: true });
      const { tab: adminTab } = await getAdminTabInfo();
      const _tabs = allTabs.filter(tab => tab.id && tab.id !== adminTab?.id);
      const pinned = _tabs.filter(tab => tab.pinned);
      const unpinned = _tabs.filter(tab => !tab.pinned);

      let groupList: TabGroupItemProps[] = [];
      if (!isGroupSupported()) {
        groupList = unpinned.map(tab => ({
          groupId: -1,
          groupName: '',
          tabs: [tab],
        }));
      } else {
        groupList = unpinned.reduce<TabGroupItemProps[]>((result, tab) => {
          const groupId = tab.groupId ?? -1;
          if (groupId === -1) {
            return result.concat({ groupId: -1, groupName: '', tabs: [tab] });
          }

          const group = result.find(item => item.groupId === groupId);
          if (!group) {
            return result.concat({ groupId, groupName: '', tabs: [tab] });
          }

          group.tabs.push(tab);
          return result;
        }, []);

        if (browser.tabGroups?.get) {
          for (const group of groupList) {
            if (group.groupId === -1) continue;
            const tabGroup = await browser.tabGroups.get(group.groupId);
            group.groupName = tabGroup?.title || group.groupName;
            group.collapsed = tabGroup?.collapsed;
            group.color = tabGroup?.color;
          }
        }
      }

      if (pinned.length)
        groupList.unshift({ groupId: -1, groupName: '', pinned: true, tabs: pinned });
      setTabs(_tabs);
      setSelectedTabIds(ids => ids.filter(id => _tabs.some(tab => tab.id === id)));
      setTabGroupList(groupList);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleCollect = async (target: SendTargetProps) => {
    if (collectingRef.current || !collectTabIds) return;
    collectingRef.current = true;
    setCollecting(true);
    try {
      if (!target.targetTagId) throw new Error('Missing collection target');
      // 面板勾选与 Chrome 高亮互相独立；保存前按浏览器 ID 重读仍打开的页面。
      const current = await Promise.all(
        collectTabIds.map(async id => {
          try {
            return await browser.tabs.get(id);
          } catch {
            // 选择目标期间页面可能已经关闭。
            return undefined;
          }
        }),
      );
      const liveTabs = current.filter(
        (tab): tab is Tabs.Tab => !!tab && !!(tab.pendingUrl || tab.url),
      );
      if (!liveTabs.length) {
        $message.warning($fmt('workspace.panelNoTabs'));
        return;
      }
      const result = await tabListUtils.requestWrite({
        type: 'saveContextTabs',
        tabs: liveTabs.map(tab => ({ ...tab, groupId: -1 })),
        target,
      });
      if (!result.length) throw new Error('Collection target unavailable');
      await tabListUtils.getTagList();
      homeEventEmitter.emit('home:treeDataHook', { action: 'init', params: [] });
      sendRuntimeMessage({
        msgType: 'reloadOtherAdminPage',
        data: {},
        targetPageContexts: ['optionsPage'],
      });
      setCollectTabIds(null);
      setSelectedTabIds([]);
      $message.success($fmt('workspace.panelCollectSuccess'));
    } catch {
      $message.error($fmt('workspace.panelCollectFailed'));
    } finally {
      collectingRef.current = false;
      setCollecting(false);
    }
  };

  const handleTabDiscard = useCallback(
    async (tab: Tabs.Tab) => {
      if (tab.active || tab.discarded) return;

      tab.id && (await browser.tabs.discard(tab.id));
      initTabs();
    },
    [initTabs],
  );

  const handleTabRemove = useCallback(
    async (tab: Tabs.Tab) => {
      if (tab.id) await browser.tabs.remove(tab.id);
      initTabs();
    },
    [initTabs],
  );

  const handleTabAction = useCallback<Required<TabItemProps>['onAction']>(
    (action, tab) => {
      if (!tab.id) return;

      switch (action) {
        case 'active':
          browser.tabs.update(tab.id, { active: true });
          break;
        case 'discard':
          handleTabDiscard(tab);
          break;
        case 'remove':
          handleTabRemove(tab);
          break;
        default:
          break;
      }
    },
    [],
  );

  // 分组操作回调
  const handleGroupAction = useCallback(() => {
    initTabs();
  }, [initTabs]);

  // 批量删除
  const handleBatchRemove = useCallback(async () => {
    if (selectedTabIds.length === 0) return;

    await browser.tabs.remove(selectedTabIds);
    setSelectedTabIds([]);
    initTabs();
  }, [selectedTabIds, initTabs]);

  // 批量休眠
  const handleBatchDiscard = useCallback(async () => {
    if (selectedTabIds.length === 0) return;

    const discardableTabs = selectedTabs.filter(tab => !tab.active && !tab.discarded);
    const discardableTabIds = discardableTabs.map(tab => tab.id!).filter(Boolean);

    if (discardableTabIds.length > 0) {
      await Promise.all(discardableTabIds.map(id => browser.tabs.discard(id)));
      setSelectedTabIds([]);
      initTabs();
    }
  }, [selectedTabs, initTabs]);

  // 全选相关
  const isAllChecked = useMemo(() => {
    return (
      visibleTabs.length > 0 && visibleTabs.every(tab => selectedTabIds.includes(tab.id!))
    );
  }, [visibleTabs, selectedTabIds]);

  const checkAllIndeterminate = useMemo(() => {
    return (
      visibleTabs.some(tab => selectedTabIds.includes(tab.id!)) &&
      !visibleTabs.every(tab => selectedTabIds.includes(tab.id!))
    );
  }, [visibleTabs, selectedTabIds]);

  const handleSelectAll = (e: { target: { checked: boolean } }) => {
    const checked = e.target.checked;
    if (checked) {
      setSelectedTabIds(ids => [
        ...new Set([...ids, ...visibleTabs.map(tab => tab.id!)]),
      ]);
    } else {
      setSelectedTabIds(ids => ids.filter(id => !visibleTabs.some(tab => tab.id === id)));
    }
  };

  // 批量操作按钮配置
  const selectedTabsActions: ActionOptionItem[] = useMemo(() => {
    return [
      {
        key: 'discard',
        label: $fmt('common.hibernate'),
        icon: <CoffeeOutlined />,
        onClick: handleBatchDiscard,
      },
      {
        key: 'remove',
        label: $fmt('common.remove'),
        icon: <CloseOutlined />,
        hoverColor: ENUM_COLORS.red,
        onClick: handleBatchRemove,
      },
    ];
  }, [$fmt, handleBatchRemove, handleBatchDiscard]);

  // 快捷选择，起始位置
  const [quickSelectedTabIds, setQuickSelectedTabIds] = useState<number[]>([]);
  const handleTabQuickSelect: QuickSelectFunc = async (tab, selected) => {
    // 由于快捷选择直接复用了checkbox的选择，onChange 回调中的setSelectedTabIds会覆盖quickSelect的setSelectedTabIds
    // 所以这里延时100ms，等待onChange回调执行完毕，再执行后面的操作
    await new Promise(r => setTimeout(r, 100));

    if (quickSelectedTabIds.length === 0) {
      selected && setQuickSelectedTabIds([tab.id!]);
    } else if (quickSelectedTabIds.length === 1) {
      if (selected) {
        let startIndex = tabs.findIndex(item => item.id === quickSelectedTabIds[0]);
        let endIndex = tabs.findIndex(item => item.id === tab.id);
        if (startIndex > endIndex) {
          [startIndex, endIndex] = [endIndex, startIndex];
        }

        const _selectedTabIds = tabs
          .slice(startIndex, endIndex + 1)
          .map(item => item.id!);

        const newSelectedIds = [...new Set([...selectedTabIds, ..._selectedTabIds])];
        setSelectedTabIds(newSelectedIds);
        setQuickSelectedTabIds([]);
      } else {
        quickSelectedTabIds[0] === tab.id && setQuickSelectedTabIds([]);
      }
    } else {
      setQuickSelectedTabIds([]);
    }
  };

  const [draggableState, setDraggableState] = useState<DraggableStateItem>(idleState);
  const [draggingTabItem, setDraggingTabItem] = useState<Tabs.Tab | null>(null);
  const handleDragStateChange = useCallback(
    (value: DraggableStateItem, tabItem: Tabs.Tab) => {
      setDraggableState(value);
      setDraggingTabItem(tabItem);
    },
    [setDraggableState, setDraggingTabItem],
  );

  const initTabsDebounce = useMemo(() => debounce(initTabs, 300), [initTabs]);

  useEffect(() => {
    TAB_EVENTS.forEach(event => {
      browser.tabs[event]?.addListener(initTabsDebounce);
    });
    TAB_GROUP_EVENTS.forEach(event => {
      browser.tabGroups?.[event]?.addListener(initTabsDebounce);
    });

    return () => {
      TAB_EVENTS.forEach(event => {
        browser.tabs[event]?.removeListener(initTabsDebounce);
      });
      TAB_GROUP_EVENTS.forEach(event => {
        browser.tabGroups?.[event]?.removeListener(initTabsDebounce);
      });
      initTabsDebounce.cancel();
    };
  }, [initTabs, initTabsDebounce]);

  useEffect(() => {
    initTabs();
  }, []);

  return (
    <StyledRightPanelWrapper
      id="open-panel"
      className="open-panel opened-tabs-panel"
      {...rightPanelProps}
      showCollapseBtn={false}
      innerContent={
        <>
          <StyledOpenedTabsHeader className="panel-heading">
            <div className="panel-title">
              <WorkbenchIcon name="windows" />
              <h2 id="open-panel-title" className="workspace-title">
                {$fmt('common.openedTabs')}
              </h2>
              <span className="opened-tabs-total">{tabs.length}</span>
              <Tooltip
                color={token.colorBgElevated}
                destroyTooltipOnHide
                title={
                  <Typography.Text>{$fmt('home.tip.multiSelection')}</Typography.Text>
                }
                styles={{ root: { maxWidth: '300px', width: '300px' } }}
              >
                <StyledActionIconBtn
                  className="btn-tips"
                  title={$fmt('home.tip.multiSelection')}
                >
                  <QuestionCircleOutlined />
                </StyledActionIconBtn>
              </Tooltip>
            </div>
            <Button
              className="icon-btn panel-close opened-tabs-collapse"
              type="text"
              aria-label={$fmt('common.collapse')}
              title={$fmt('common.collapse')}
              icon={<CloseOutlined />}
              onClick={() =>
                rightPanelProps.onCollapseChange?.(!rightPanelProps.collapsed)
              }
            />
            <div className="opened-tabs-caption">
              <i aria-hidden />
              {$fmt('workspace.panelCurrentWindow')}
            </div>
          </StyledOpenedTabsHeader>

          {loadError && (
            <Alert
              type="error"
              showIcon
              message={$fmt('common.requestFailed')}
              action={
                <Button size="small" loading={loading} onClick={initTabs}>
                  {$fmt('common.reload')}
                </Button>
              }
            />
          )}
          <div className="panel-search search-field" role="search">
            <WorkbenchIcon name="search-input" />
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={$fmt('workspace.popupSearchTabs')}
              aria-label={$fmt('workspace.popupSearchTabs')}
            />
            <button
              id="open-search-clear"
              type="button"
              hidden={!search}
              onClick={() => setSearch('')}
              aria-label={$fmt('workspace.clearSearch')}
            >
              <WorkbenchIcon name="close" />
            </button>
          </div>
          <StyledOpenedTabsActions className="opened-tabs-actions panel-tools">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={isAllChecked}
                ref={input => {
                  if (input) input.indeterminate = checkAllIndeterminate;
                }}
                onChange={handleSelectAll}
                disabled={!tabs.length}
              />
              <span>{$fmt('workspace.panelSelectAll')}</span>
            </label>
            <div className="opened-tabs-selection-actions">
              {selectedTabIds.length > 0 && (
                <>
                  <span className="selected-count-text">{selectedTabIds.length}</span>
                  <ActionBtnList
                    actionBtnStyle="icon"
                    outerList={selectedTabsActions}
                    gap={8}
                  />
                </>
              )}
              <Button
                type="text"
                size="small"
                icon={<PlusOutlined />}
                loading={collecting}
                disabled={!selectedTabIds.length}
                onClick={() => setCollectTabIds([...selectedTabIds])}
              >
                {$fmt('workspace.panelCollect')}
              </Button>
            </div>
          </StyledOpenedTabsActions>
          {collectTabIds && (
            <SendTargetModal
              visible
              pageContext="optionsPage"
              onOk={handleCollect}
              onCancel={() => {
                if (!collectingRef.current) setCollectTabIds(null);
              }}
            />
          )}

          <div className="opened-tabs-list open-tabs">
            {visibleGroups.length > 0 || loading ? (
              <Checkbox.Group
                className="tab-list-checkbox-group"
                value={selectedTabIds}
                onChange={setSelectedTabIds}
              >
                {visibleGroups.map((group, index) => (
                  <DndComponent<OpenedGroupDragData>
                    key={`opened-group-${index}`}
                    canDrag={group.groupId !== -1}
                    canDrop={false}
                    dndKey={dndKey}
                    data={{
                      ...group,
                      index,
                      groupId: group.groupId,
                      dndKey,
                      from: 'opened-tab-group',
                      selectedValues: selectedTabIds,
                      selectedGroup: group,
                      selectedTabs,
                    }}
                    mainField="groupId"
                    showDragPreview
                    previewContent={group.groupName}
                  >
                    <TabGroupItem
                      key={~group.groupId || index}
                      group={group}
                      actionTabs={
                        tabGroupList.find(
                          original =>
                            original.groupId === group.groupId &&
                            !!original.pinned === !!group.pinned,
                        )?.tabs || group.tabs
                      }
                      selectedTabs={selectedTabs}
                      quickSelectedTabIds={quickSelectedTabIds}
                      draggableState={draggableState}
                      draggingTabItem={draggingTabItem}
                      onAction={handleTabAction}
                      onQuickSelect={handleTabQuickSelect}
                      onDragStateChange={handleDragStateChange}
                      onGroupAction={handleGroupAction}
                    />
                  </DndComponent>
                ))}
              </Checkbox.Group>
            ) : (
              <div className="no-data">
                <Empty description={$fmt('home.emptyTip')}></Empty>
              </div>
            )}
          </div>
        </>
      }
    />
  );
}
