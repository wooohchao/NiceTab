import WorkbenchIcon from '../../components/WorkbenchIcon';
import { useState, useCallback, useEffect, useContext } from 'react';
import { browser, Tabs } from 'wxt/browser';
import { CloseOutlined, CoffeeOutlined } from '@ant-design/icons';
import { classNames } from '~/entrypoints/common/utils';
import { ENUM_COLORS } from '~/entrypoints/common/constants';
import { GlobalContext, useIntlUtls } from '~/entrypoints/common/hooks/global';
import DndComponent, {
  idleState,
  type DraggableStateItem,
  type DragData,
} from '~/entrypoints/common/components/DndComponent';
import ActionBtnList, {
  type ActionOptionItem,
} from '~/entrypoints/common/components/ActionBtnList';
import TabItem, { type TabItemProps, type TabActions, QuickSelectFunc } from './TabItem';
import { StyledGroupWrapper } from './OpenedTabs.styled';
import { dndKeys } from '../constants';

const dndKey = dndKeys.tabItem;

export type TabGroupItemProps = {
  groupId: number;
  groupName: string;
  pinned?: boolean;
  color?: string;
  collapsed?: boolean;
  tabs: Tabs.Tab[];
};

export type TabGroupItemParams = {
  group: TabGroupItemProps;
  actionTabs?: Tabs.Tab[];
  selectedTabs: Tabs.Tab[];
  quickSelectedTabIds?: number[];
  draggableState?: DraggableStateItem;
  draggingTabItem?: Tabs.Tab | null;
  onAction: TabItemProps['onAction'];
  onDragStateChange?: (value: DraggableStateItem, tab: Tabs.Tab) => void;
  onQuickSelect?: QuickSelectFunc;
  onGroupAction?: (action: TabActions, group: TabGroupItemProps) => void;
};

export type OpenedTabsDragData = DragData & {
  id?: Tabs.Tab['id'];
  selectedTabs: Tabs.Tab[];
};

export default function TabGroupItem({
  group,
  actionTabs = group.tabs,
  selectedTabs = [],
  quickSelectedTabIds = [],
  draggableState,
  draggingTabItem,
  onAction,
  onDragStateChange,
  onQuickSelect,
  onGroupAction,
}: TabGroupItemParams) {
  const { $fmt } = useIntlUtls();
  const { $message } = useContext(GlobalContext);
  const [collapsed, setCollapsed] = useState(group.collapsed);

  const selectedTabIds = selectedTabs.map(tab => tab.id!);

  const onToggle = useCallback(() => {
    setCollapsed(value => !value);
  }, []);

  const autoFocus = useCallback(() => {
    const hasActiveTab = group.tabs?.find(tab => tab.active);
    if (hasActiveTab) {
      setCollapsed(false);
    }
  }, [group.tabs]);

  useEffect(() => {
    setTimeout(() => {
      autoFocus();
    }, 30);
  }, [autoFocus]);

  // Search controls visible rows; native group actions retain the full original group.
  const handleGroupDiscard = useCallback(async () => {
    try {
      const current = await Promise.all(
        actionTabs
          .filter(tab => tab.id !== undefined)
          .map(tab => browser.tabs.get(tab.id!)),
      );
      const ids = current
        .filter(tab => !tab.active && !tab.discarded)
        .map(tab => tab.id!);
      if (ids.length) await Promise.all(ids.map(id => browser.tabs.discard(id)));
      onGroupAction?.('discard', { ...group, tabs: actionTabs });
    } catch {
      $message.error($fmt('common.operationFailed'));
    }
  }, [group, actionTabs, onGroupAction, $message, $fmt]);

  const handleGroupRemove = useCallback(async () => {
    try {
      const ids = actionTabs.map(tab => tab.id!).filter(Boolean);
      if (ids.length) await browser.tabs.remove(ids);
      onGroupAction?.('remove', { ...group, tabs: actionTabs });
    } catch {
      $message.error($fmt('common.operationFailed'));
    }
  }, [group, actionTabs, onGroupAction, $message, $fmt]);

  const groupActions: ActionOptionItem[] = useMemo(() => {
    const discardableTabs = actionTabs.filter(tab => !tab.active && !tab.discarded);

    return [
      {
        key: 'discard',
        label: $fmt('common.hibernate'),
        icon: <CoffeeOutlined />,
        disabled: !discardableTabs?.length,
        onClick: handleGroupDiscard,
      },
      {
        key: 'remove',
        label: $fmt('common.remove'),
        icon: <CloseOutlined />,
        hoverColor: ENUM_COLORS.red,
        onClick: handleGroupRemove,
      },
    ];
  }, [group]);

  // 如果是未分组的标签（groupId === -1），直接渲染标签项列表
  if (group.groupId === -1 && !group.pinned) {
    return (
      <>
        {group.tabs?.map((tab, index) => {
          return (
            <DndComponent<OpenedTabsDragData>
              key={tab.id || index}
              canDrag={true}
              canDrop={false}
              dndKey={dndKey}
              data={{
                ...tab,
                index,
                groupId: group.groupId,
                dndKey,
                from: 'opened-tabs',
                selectedValues: selectedTabIds,
                selectedTabs,
                draggingTabItem: { ...tab },
                isDragging:
                  draggableState?.type !== idleState.type &&
                  selectedTabIds.includes(tab.id!) &&
                  selectedTabIds.includes(draggingTabItem?.id!),
              }}
              mainField="id"
              onDragStateChange={value => onDragStateChange?.(value, tab)}
            >
              <TabItem
                key={tab.id}
                tab={tab}
                highlighted={tab.id != undefined && quickSelectedTabIds.includes(tab.id)}
                onAction={onAction}
                onQuickSelect={onQuickSelect}
              ></TabItem>
            </DndComponent>
          );
        })}
      </>
    );
  }

  return (
    <StyledGroupWrapper
      className={classNames('open-section', collapsed && 'collapsed')}
      $color={group.color}
    >
      <button
        type="button"
        className="open-section-heading"
        onClick={onToggle}
        aria-expanded={!collapsed}
        aria-label={group.pinned ? $fmt('workspace.panelPinned') : group.groupName}
      >
        <WorkbenchIcon name="folder" className="group-folder-icon" />
        <span className="open-section-name">
          {group.pinned ? $fmt('workspace.panelPinned') : group.groupName}
        </span>
        <span className="open-count">{group.tabs.length}</span>
        <WorkbenchIcon name="chevron" />
      </button>
      <div className="group-actions" onClick={e => e.stopPropagation()}>
        <ActionBtnList actionBtnStyle="icon" outerList={groupActions} gap={8} />
      </div>
      <div className="tab-list">
        {group.tabs?.map((tab, index) => {
          const tabKey = String(tab.id ?? `opened-${group.groupId}-${index}`);
          const tabTitle = tab.title || tab.url || '';

          return (
            <DndComponent<OpenedTabsDragData>
              key={tabKey}
              canDrag={true}
              canDrop={false}
              dndKey={dndKey}
              data={{
                ...tab,
                index,
                groupId: group.pinned ? -1 : String(group.groupId),
                dndKey,
                from: 'opened-tabs',
                selectedValues: selectedTabIds,
                selectedTabs,
                draggingTabItem: { ...tab },
                isDragging:
                  draggableState?.type !== idleState.type &&
                  selectedTabIds.includes(tab.id!) &&
                  selectedTabIds.includes(draggingTabItem?.id!),
              }}
              mainField="id"
              onDragStateChange={value => onDragStateChange?.(value, tab)}
            >
              <div className="tab-list-item" title={tabTitle}>
                <i className="group-color-flag"></i>
                <TabItem
                  key={tab.id}
                  tab={tab}
                  highlighted={
                    tab.id != undefined && quickSelectedTabIds.includes(tab.id)
                  }
                  onAction={onAction}
                  onQuickSelect={onQuickSelect}
                ></TabItem>
              </div>
            </DndComponent>
          );
        })}
      </div>
    </StyledGroupWrapper>
  );
}
