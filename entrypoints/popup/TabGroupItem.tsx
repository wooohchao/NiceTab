import { useEffect, useState } from 'react';
import { browser, type Tabs } from 'wxt/browser';
import WorkbenchIcon from '../options/components/WorkbenchIcon';
import { classNames } from '~/entrypoints/common/utils';
import RowActions from './RowActions';
import TabItem, { type TabActions } from './TabItem';
import { StyledGroupWrapper } from './App.styled';
export interface GroupListItem {
  groupId: number;
  groupName: string;
  tabs: Tabs.Tab[];
  collapsed?: boolean;
  color?: string;
}
export interface GroupItemProps {
  group: GroupListItem;
  originalTabs?: Tabs.Tab[];
  searchActive?: boolean;
  onAction: (action: TabActions, tab: Tabs.Tab) => void;
  onGroupAction?: (action: TabActions, group: GroupListItem) => void;
  onError?: () => void;
}
export default function TabGroupItem({
  group,
  originalTabs,
  searchActive,
  onAction,
  onGroupAction,
  onError,
}: GroupItemProps) {
  const [collapsed, setCollapsed] = useState(
    group.collapsed && !group.tabs.some(tab => tab.active),
  );
  const actionTabs = originalTabs || group.tabs;
  const expanded = !!searchActive || !collapsed;
  useEffect(() => {
    if (group.tabs.some(tab => tab.active)) setCollapsed(false);
  }, [group.tabs]);
  const handleGroup = async (action: 'discard' | 'remove') => {
    try {
      if (action === 'discard') {
        const current = await Promise.all(
          actionTabs
            .filter(tab => tab.id !== undefined)
            .map(tab => browser.tabs.get(tab.id!)),
        );
        await Promise.all(
          current
            .filter(tab => !tab.active && !tab.discarded)
            .map(tab => browser.tabs.discard(tab.id!)),
        );
      } else {
        await browser.tabs.remove(
          actionTabs.map(tab => tab.id!).filter(id => id !== undefined),
        );
      }
      await onGroupAction?.(action, { ...group, tabs: actionTabs });
    } catch {
      onError?.();
    }
  };
  if (group.groupId === -1)
    return (
      <div className="popup-ungrouped">
        {group.tabs.map(tab => (
          <TabItem key={tab.id} tab={tab} onAction={onAction} />
        ))}
      </div>
    );
  return (
    <StyledGroupWrapper className={classNames('popup-group', !expanded && 'collapsed')}>
      <div className="group-title popup-group-heading">
        <button
          type="button"
          className="group-toggle popup-group-toggle"
          aria-expanded={expanded}
          title={group.groupName}
          onClick={() => setCollapsed(value => !value)}
        >
          <WorkbenchIcon name="folder" className="popup-folder-icon" />
          <span className="group-name">{group.groupName}</span>
          <small>{group.tabs.length}</small>
        </button>
        <RowActions
          onToggle={() => setCollapsed(value => !value)}
          expanded={expanded}
          onDiscard={() => handleGroup('discard')}
          discardDisabled={!actionTabs.some(tab => !tab.active && !tab.discarded)}
          onRemove={() => handleGroup('remove')}
        />
      </div>
      <div className="tab-list">
        {group.tabs.map(tab => (
          <TabItem key={tab.id} tab={tab} onAction={onAction} />
        ))}
      </div>
    </StyledGroupWrapper>
  );
}
