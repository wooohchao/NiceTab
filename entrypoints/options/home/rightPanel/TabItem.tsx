import React, { useRef, useCallback, useEffect } from 'react';
import { Tabs } from 'wxt/browser';
import { Checkbox } from 'antd';
import type { CheckboxProps } from 'antd';
import { CloseOutlined, CoffeeOutlined } from '@ant-design/icons';
import { classNames } from '~/entrypoints/common/utils';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import Favicon from '~/entrypoints/common/components/Favicon';
import { StyledActionIconBtn } from '~/entrypoints/common/style/Common.styled';
import { StyledTabItem } from './OpenedTabs.styled';

export type QuickSelectFunc = (tab: Tabs.Tab, selected?: boolean) => void;
export type TabActions = 'active' | 'discard' | 'remove';
export interface TabItemProps {
  tab: Tabs.Tab;
  highlighted?: boolean;
  onAction: (action: TabActions, tab: Tabs.Tab) => void;
  onQuickSelect?: QuickSelectFunc;
}

export default function TabItem({
  tab,
  highlighted,
  onAction,
  onQuickSelect,
}: TabItemProps) {
  const { $fmt } = useIntlUtls();
  const tabRef = useRef<HTMLDivElement>(null);
  const handleAction = useCallback(
    (event: React.MouseEvent<HTMLElement, MouseEvent>, action: TabActions) => {
      if (action === 'discard' || action === 'remove') {
        event.stopPropagation();
      }
      onAction(action, tab);
    },
    [tab],
  );

  const handleSelectChange = useCallback<Required<CheckboxProps>['onChange']>(
    e => {
      const { shiftKey } = e.nativeEvent || {};
      if (e.target.checked) {
        shiftKey && onQuickSelect?.(tab, e.target.checked);
      } else {
        onQuickSelect?.(tab, e.target.checked);
      }
    },
    [onQuickSelect],
  );

  useEffect(() => {
    if (tab.active) {
      tabRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [tab.active]);

  return (
    <StyledTabItem
      ref={tabRef}
      className={classNames(
        'tab-item open-tab',
        tab.active && 'active',
        tab.discarded && 'discarded',
        highlighted && 'highlighted',
      )}
      title={tab.title}
    >
      <Checkbox
        className="open-tab-selection"
        value={tab.id}
        onChange={handleSelectChange}
      />

      <button
        type="button"
        className="open-tab-button"
        onClick={event => handleAction(event, 'active')}
        title={tab.title}
      >
        <Favicon pageUrl={tab.url!} favIconUrl={tab.favIconUrl} size={24} />
        <span className="tab-item-title open-tab-name">{tab.title}</span>
      </button>

      {!tab.active && (
        <StyledActionIconBtn
          as="button"
          type="button"
          disabled={tab.discarded}
          aria-label={$fmt(tab.discarded ? 'common.hibernated' : 'common.hibernate')}
          className={classNames('action-icon-btn', tab.discarded && 'disabled')}
          $size={16}
          title={$fmt(tab.discarded ? 'common.hibernated' : 'common.hibernate')}
          onClick={event => handleAction(event, 'discard')}
        >
          <CoffeeOutlined />
        </StyledActionIconBtn>
      )}

      <StyledActionIconBtn
        as="button"
        type="button"
        aria-label={$fmt('common.remove')}
        className="action-icon-btn icon-btn close-tab"
        $size={16}
        $hoverColor="red"
        title={$fmt('common.remove')}
        onClick={event => handleAction(event, 'remove')}
      >
        <CloseOutlined />
      </StyledActionIconBtn>
    </StyledTabItem>
  );
}
