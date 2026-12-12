import React, { useCallback, useState, memo, useRef, useContext } from 'react';
import { theme, Checkbox, Popover, Modal, QRCode, Typography } from 'antd';
import type { MenuProps, CheckboxProps } from 'antd';
import { CloseOutlined, QrcodeOutlined, CopyOutlined } from '@ant-design/icons';

import { tabTarget, type OpenMode } from '~/entrypoints/common/openUtils';
import {
  openModeItems,
  useOpenSavedTabs,
} from '~/entrypoints/common/components/OpenModeMenu';
import { TagItem, GroupItem, TabItem } from '~/entrypoints/types';
import type { ModifierKeys } from '~/entrypoints/common/utils/click';
import { classNames, getOSInfo } from '~/entrypoints/common/utils';
import { settingsUtils } from '~/entrypoints/common/storage';
import { StyledActionIconBtn } from '~/entrypoints/common/style/Common.styled';
import { ENUM_COLORS, ENUM_SETTINGS_PROPS } from '~/entrypoints/common/constants';
import {
  eventEmitter,
  GlobalContext,
  useIntlUtls,
} from '~/entrypoints/common/hooks/global';
import ActionDropdown from '~/entrypoints/common/components/ActionDropdown';
import Favicon from '~/entrypoints/common/components/Favicon';

import {
  StyledTabItemWrapper,
  StyledTabTitle,
  StyledTabItemTooltip,
} from './TabListItem.styled';
import WorkbenchIcon from '../components/WorkbenchIcon';
import TabItemEditModal from './TabItemEditModal';

export type QuickSelectFunc = (tab: TabItem, selected?: boolean) => void;

type TabItemProps = TabItem & {
  tag: Pick<TagItem, 'isLocked' | 'isStarred'>;
  group: Pick<GroupItem, 'groupId' | 'isLocked' | 'isStarred'>;
  highlight?: boolean;
  card?: boolean;
  selected?: boolean;
  onRemove?: (tabs: TabItem[], afterOpen?: boolean) => void;
  onChange?: (data: TabItem) => void;
  onCopy?: (tabs: TabItem[]) => void;
  onMoveTo?: (tab: TabItem) => void;
  onQuickSelect?: QuickSelectFunc;
};

const {
  DELETE_AFTER_RESTORE,
  CONFIRM_BEFORE_DELETING_TABS,
  SILENT_OPEN_TAB_MODIFIER_KEY,
  OPEN_TAB_MODIFIER_KEY,
  // SHOW_TAB_TITLE_TOOLTIP,
} = ENUM_SETTINGS_PROPS;
const osInfo = getOSInfo();

// 标签页tooltip内容
const TabItemTooltipMarkup = memo(function TabItemTooltipMarkup({
  tab,
}: {
  tab: TabItem;
}) {
  const { $fmt } = useIntlUtls();
  return (
    <StyledTabItemTooltip>
      <div className="tooltip-item tooltip-title">
        <span className="label">{$fmt('common.name')}:</span>
        <span className="name" title={tab.title}>
          {tab.title}
        </span>
      </div>
      <div className="tooltip-item tooltip-url">
        <span className="label">{$fmt('common.url')}:</span>
        <a className="link site-name" href={tab.url} target="_blank" title={tab.url}>
          {tab.url}
        </a>
      </div>
    </StyledTabItemTooltip>
  );
});

export default memo(function TabListItem({
  tabId,
  title,
  url,
  favIconUrl,
  tag,
  group,
  highlight,
  card = false,
  selected = false,
  onRemove,
  onChange,
  onCopy,
  onMoveTo,
  onQuickSelect,
}: TabItemProps) {
  const { token } = theme.useToken();
  const { themeTypeConfig } = useContext(GlobalContext);
  const { $fmt } = useIntlUtls();
  const [removeModal, removeContextHolder] = Modal.useModal();
  const [tooltipSwitch, setTooltipSwitch] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const tabRef = useRef<HTMLDivElement>(null);

  const tab = useMemo(
    () => ({ tabId, title, url, favIconUrl }),
    [tabId, title, url, favIconUrl],
  );

  // 确认编辑
  const handleModalConfirm = useCallback(
    (newData: TabItem) => {
      onChange?.(newData);
      setModalVisible(false);
    },
    [onChange],
  );

  const handleTabRemove = useCallback(async () => {
    const settings = settingsUtils.settings || {};
    if (!settings[CONFIRM_BEFORE_DELETING_TABS]) {
      onRemove?.([tab]);
      return;
    }

    const removeDesc = $fmt({
      id: 'home.removeDesc',
      values: {
        type: `${$fmt(
          'home.tab',
        )}${` <div style="display: inline-flex; align-items: center; font-weight: bold;">
          [<strong style="display: inline-block; max-width: 280px" class="ellipsis">
            ${tab.title}</strong>
          ]</div>
        `}`,
      },
    });
    const confirmed = await removeModal.confirm({
      title: $fmt('home.removeTitle'),
      content: <div dangerouslySetInnerHTML={{ __html: removeDesc }}></div>,
    });
    console.log('tab-remove-confirmed', confirmed);
    if (confirmed) {
      onRemove?.([tab]);
    }
  }, [$fmt, tab, onRemove]);

  const openSaved = useOpenSavedTabs();
  // 执行打开标签页
  const handleTabOpen = useCallback(
    async (active: boolean, mode?: OpenMode) => {
      const settings = settingsUtils.settings;
      // 如果直接单击未按下alt键，则打开新标签页并激活(active: true)，如果按下了alt键，则后台静默打开新标签页(active: false)
      const result = await openSaved([tabTarget(tab, { active })], mode);

      if (
        result.processedIds.length &&
        settings[DELETE_AFTER_RESTORE] &&
        !tag?.isLocked &&
        !group?.isLocked
      ) {
        onRemove?.([tab], true);
      }
      setTooltipVisible(false);
    },
    [tab, tag?.isLocked, group.isLocked, onRemove, openSaved],
  );

  // 鼠标点击标签页
  const onTabOpen = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault();
      const settings = settingsUtils.settings;
      let silentModifierKey = settings[SILENT_OPEN_TAB_MODIFIER_KEY] || '';
      let defaultModifierKey = settings[OPEN_TAB_MODIFIER_KEY] || '';
      if (silentModifierKey === 'cmdOrCtrl') {
        silentModifierKey = osInfo.isMac ? 'meta' : 'ctrl';
      }
      if (defaultModifierKey === 'cmdOrCtrl') {
        defaultModifierKey = osInfo.isMac ? 'meta' : 'ctrl';
      }

      const defaultFlag = event?.[`${defaultModifierKey as ModifierKeys}Key`];
      const silentFlag = event?.[`${silentModifierKey as ModifierKeys}Key`];

      // 前台打开方式优先级高于静默打开方式
      if (defaultModifierKey && defaultFlag) {
        handleTabOpen(true);
      } else if (silentModifierKey && silentFlag) {
        handleTabOpen(false);
      } else if (!defaultModifierKey) {
        handleTabOpen(true);
      } else if (!silentModifierKey) {
        handleTabOpen(false);
      } else {
        // 兜底使用前台打开方式 (正常不会走到这一步)
        handleTabOpen(true);
      }
    },
    [handleTabOpen],
  );

  const moreItems: MenuProps['items'] = useMemo(
    () => [
      ...openModeItems($fmt, mode => handleTabOpen(true, mode)),
      {
        key: 'edit',
        label: $fmt('common.edit'),
        icon: <WorkbenchIcon name="edit" />,
        onClick: () => setModalVisible(true),
        disabled: tag?.isLocked || group.isLocked,
      },
      {
        key: 'copy',
        label: $fmt('common.copy'),
        icon: <CopyOutlined />,
        onClick: () => onCopy?.([tab]),
        disabled: tag?.isLocked || group.isLocked,
      },
      ...(onMoveTo
        ? [
            {
              key: 'move',
              label: $fmt('bookmarks.move'),
              icon: <WorkbenchIcon name="import" />,
              disabled: tag?.isLocked || group.isLocked,
              onClick: () => onMoveTo(tab),
            },
          ]
        : []),
      {
        key: 'delete',
        label: $fmt('common.remove'),
        icon: <WorkbenchIcon name="trash" />,
        danger: true,
        disabled: tag?.isLocked || group.isLocked,
        onClick: handleTabRemove,
      },
      {
        key: 'qrcode',
        icon: <QrcodeOutlined />,
        label: (
          <Popover
            color="#fbfbfb"
            destroyTooltipOnHide
            content={<QRCode value={tab.url!} color="#000" bordered={false} />}
          >
            <Typography.Text>{$fmt('common.qrcode')}</Typography.Text>
          </Popover>
        ),
      },
    ],
    [
      $fmt,
      tag?.isLocked,
      group.isLocked,
      tab,
      handleTabOpen,
      handleTabRemove,
      onCopy,
      onMoveTo,
    ],
  );

  const handleSelectChange = useCallback<Required<CheckboxProps>['onChange']>(
    e => {
      // console.log('handleSelectChange--e', e);
      const { shiftKey } = e.nativeEvent || {};
      if (e.target.checked) {
        shiftKey && onQuickSelect?.(tab, e.target.checked);
      } else {
        onQuickSelect?.(tab, e.target.checked);
      }
    },
    [onQuickSelect],
  );

  const draggingListener = (value: boolean) => {
    setIsDragging(value);
    if (value) setTooltipVisible(false);
  };

  const scrollToTab = useCallback(() => {
    if (highlight && tabRef.current) {
      setTimeout(() => {
        tabRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }, [highlight]);
  useEffect(() => {
    scrollToTab();
  }, []);

  // 标签页 tooltip （已弃用-代码暂时保留）
  // useEffect(() => {
  //   const _toolTipswitch = !!settingsUtils?.settings?.[SHOW_TAB_TITLE_TOOLTIP];
  //   setTooltipSwitch(_toolTipswitch);
  //   if (_toolTipswitch) {
  //     eventEmitter.on('home:is-dragging', draggingListener);
  //   }
  //   return () => {
  //     eventEmitter.off('home:is-dragging', draggingListener);
  //   };
  // }, []);

  const cardActions = (
    <div
      className={card ? 'tab-card-actions' : 'tab-row-actions'}
      style={card ? undefined : { display: 'contents' }}
    >
      {!card && (
        <>
          {/* icon tab remove */}
          <StyledActionIconBtn
            as="button"
            type="button"
            aria-label={$fmt('common.remove')}
            disabled={tag?.isLocked || group?.isLocked}
            className="tab-item-btn btn-remove"
            $size="16"
            title={$fmt('common.remove')}
            $hoverColor={ENUM_COLORS.red}
            onClick={handleTabRemove}
          >
            <CloseOutlined />
          </StyledActionIconBtn>
          {/* checkbox */}
          <Checkbox
            aria-label={`${$fmt('common.select')} ${title || url}`}
            className="checkbox-item card-check"
            value={tab.tabId}
            onChange={handleSelectChange}
          ></Checkbox>
        </>
      )}
      <ActionDropdown
        items={moreItems || []}
        label={$fmt('common.more')}
        className="icon-btn tab-item-btn btn-more"
      >
        <WorkbenchIcon name="more" />
      </ActionDropdown>
    </div>
  );
  const cardContent = (
    <div className={card ? 'card-main' : undefined}>
      {/* icon tab favicon */}
      <Favicon
        pageUrl={tab.url!}
        favIconUrl={tab.favIconUrl}
        size={card ? 32 : 24}
        backdrop={false}
      ></Favicon>
      {/* tab title */}
      <StyledTabTitle className="tab-item-title site-copy">
        <a
          className="link site-name"
          href={tab.url}
          title={tab.title}
          draggable={false}
          onClick={onTabOpen}
        >
          {tab.title}
        </a>
        {card && (
          <small className="tab-item-domain site-domain">
            {(() => {
              try {
                return new URL(url || '').hostname || url;
              } catch {
                return url;
              }
            })()}
          </small>
        )}
      </StyledTabTitle>
    </div>
  );

  return (
    <>
      <StyledTabItemWrapper
        className={classNames(
          'tab-list-item select-none',
          card && 'tab-card organizable-card',
          selected && 'selected',
          (tag?.isLocked || group?.isLocked) && 'locked',
        )}
        ref={tabRef}
        style={
          card
            ? ({
                '--tile-fill': (themeTypeConfig.type === 'dark'
                  ? [
                      '#33313a',
                      '#2d3546',
                      '#2e3a33',
                      '#40342e',
                      '#402f39',
                      '#393044',
                      '#2b3a40',
                    ]
                  : [
                      '#f4f3f6',
                      '#eff3fb',
                      '#f0f6f0',
                      '#fbf3ed',
                      '#fcf1f5',
                      '#f4effb',
                      '#eef6f8',
                    ])[
                  Array.from(url || '').reduce(
                    (hash, letter) => (hash * 31 + letter.charCodeAt(0)) >>> 0,
                    0,
                  ) % 7
                ],
              } as React.CSSProperties)
            : undefined
        }
        onClick={
          card
            ? event => {
                if (
                  event.defaultPrevented ||
                  !event.currentTarget.contains(event.target as Node) ||
                  (event.target as Element).closest(
                    'a, button, input, label, .tab-card-actions',
                  )
                )
                  return;
                onTabOpen(event);
              }
            : undefined
        }
        data-id={tabId}
        $bgColor={highlight ? token.colorWarningHover : ''}
      >
        {card ? (
          <>
            {cardContent}
            {cardActions}
          </>
        ) : (
          <>
            {cardActions}
            {cardContent}
          </>
        )}
      </StyledTabItemWrapper>

      {/* 删除确认弹窗holder */}
      {removeContextHolder}

      {modalVisible && (
        <TabItemEditModal
          data={tab}
          visible={modalVisible}
          onOk={handleModalConfirm}
          onCancel={() => setModalVisible(false)}
        />
      )}
    </>
  );
});
