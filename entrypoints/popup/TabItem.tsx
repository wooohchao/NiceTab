import { useEffect, useRef } from 'react';
import type { Tabs } from 'wxt/browser';
import { classNames } from '~/entrypoints/common/utils';
import Favicon from '~/entrypoints/common/components/Favicon';
import { canCustomizePageUrl } from '~/entrypoints/common/siteIcons';
import RowActions from './RowActions';
import { StyledTabItem } from './App.styled';

export type TabActions = 'active' | 'discard' | 'remove' | 'icon';
interface TabItemProps {
  tab: Tabs.Tab;
  onAction: (action: TabActions, tab: Tabs.Tab) => void;
}
export default function TabItem({ tab, onAction }: TabItemProps) {
  const tabRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (tab.active) tabRef.current?.scrollIntoView({ block: 'nearest' });
  }, [tab.active]);
  return (
    <StyledTabItem
      ref={tabRef}
      className={classNames(
        'tab-item popup-tab',
        tab.active && 'active',
        tab.discarded && 'discarded',
      )}
      data-tab-id={tab.id}
    >
      <button
        type="button"
        className="tab-item-title popup-tab-main"
        title={tab.title || tab.url}
        aria-current={tab.active ? 'true' : undefined}
        onClick={() => onAction('active', tab)}
      >
        <Favicon pageUrl={tab.url || ''} favIconUrl={tab.favIconUrl} size={24} />
        <span className="popup-tab-name">{tab.title || tab.url}</span>
      </button>
      <RowActions
        onChangeIcon={() => onAction('icon', tab)}
        iconDisabled={!canCustomizePageUrl(tab.url || '')}
        onDiscard={() => onAction('discard', tab)}
        discardDisabled={tab.active || tab.discarded}
        onRemove={() => onAction('remove', tab)}
      />
    </StyledTabItem>
  );
}
