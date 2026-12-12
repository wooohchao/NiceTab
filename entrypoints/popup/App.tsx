import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { browser, type Tabs } from 'wxt/browser';
import { ThemeProvider } from 'styled-components';
import { Alert, Button, Empty, Input, Switch, theme } from 'antd';
import type { InputRef } from 'antd';
import {
  CloseOutlined,
  CoffeeOutlined,
  CompressOutlined,
  ExpandOutlined,
  GithubOutlined,
  HomeOutlined,
  KeyOutlined,
  PictureOutlined,
  ReadOutlined,
  ReloadOutlined,
  SearchOutlined,
  SendOutlined,
  SettingOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { isGroupSupported, sendRuntimeMessage } from '~/entrypoints/common/utils';
import { GlobalContext, useIntlUtls } from '~/entrypoints/common/hooks/global';
import {
  getAdminTabInfo,
  discardOtherTabs,
  openNewTab,
  openUserGuide,
} from '~/entrypoints/common/tabs';
import { getMenus } from '~/entrypoints/common/contextMenus';
import { settingsUtils, stateUtils } from '~/entrypoints/common/storage';
import {
  ENUM_ACTION_NAME,
  ENUM_SETTINGS_PROPS,
  GITHUB_URL,
  POPUP_MODULE_NAMES,
  SHORTCUTS_PAGE_URL,
  TAB_EVENTS,
} from '~/entrypoints/common/constants';
import type { PopupModuleNames } from '~/entrypoints/types';
import ColorList from '~/entrypoints/common/components/ColorList';
import useThemeColors from '~/entrypoints/common/hooks/themeColors';
import { GlobalStyle } from '~/entrypoints/common/style/Common.styled';
import Brand from '~/entrypoints/common/components/Brand';
import SiteIconEditor from '~/entrypoints/common/components/SiteIconEditor';
import WorkbenchBackButton from '~/entrypoints/common/components/WorkbenchBackButton';
import { canCustomizePageUrl } from '~/entrypoints/common/siteIcons';
import { initFaviconApiData } from '~/entrypoints/common/utils/favicon';
import TabGroupItem, { type GroupListItem } from './TabGroupItem';
import { type TabActions } from './TabItem';
import { StyledContainer } from './App.styled';
import '~/assets/css/reset.css';
import '~/assets/css/index.css';

initFaviconApiData();

function jump(path: string) {
  sendRuntimeMessage({
    msgType: 'openAdminRoutePage',
    data: { path },
    targetPageContexts: ['background'],
  });
}

export default function App() {
  const { token } = theme.useToken();
  const context = useContext(GlobalContext);
  const { $fmt } = useIntlUtls();
  const { THEME_COLORS } = useThemeColors();
  const [tabs, setTabs] = useState<Tabs.Tab[]>([]);
  const [groups, setGroups] = useState<GroupListItem[]>([]);
  const [activeTab, setActiveTab] = useState<Tabs.Tab | null>(null);
  const [modules, setModules] = useState<PopupModuleNames[]>([]);
  const [sendMenus, setSendMenus] = useState<
    { id?: string | number; title?: string; enabled?: boolean }[]
  >([]);
  const [isCompact, setIsCompact] = useState(true);
  const [showPinned, setShowPinned] = useState(false);
  const [iconTarget, setIconTarget] = useState<Tabs.Tab | null>(null);
  const [collecting, setCollecting] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const searchRef = useRef<InputRef>(null);

  const refresh = useCallback(async () => {
    try {
      const [settings, popupState, allTabs, menus, admin] = await Promise.all([
        settingsUtils.getSettings(),
        stateUtils.getState('popup'),
        browser.tabs.query({ currentWindow: true }),
        getMenus(),
        getAdminTabInfo(),
      ]);
      setModules(
        settings[ENUM_SETTINGS_PROPS.POPUP_MODULE_DISPLAYS] || POPUP_MODULE_NAMES,
      );
      setIsCompact(popupState?.isCompact ?? true);
      setShowPinned(!!popupState?.isShowPinnedTabs);
      setActiveTab(allTabs.find(tab => tab.active) || null);
      const visible = allTabs.filter(tab => tab.id !== admin.tab?.id);
      setTabs(visible);
      setSendMenus(menus.filter(menu => menu.tag === 'sendTabs'));
      const result: GroupListItem[] = [];
      for (const tab of visible) {
        const groupId = isGroupSupported() ? (tab.groupId ?? -1) : -1;
        let group = result.find(item => item.groupId === groupId);
        if (!group) {
          group = { groupId, groupName: '', tabs: [] };
          result.push(group);
        }
        group.tabs.push(tab);
      }
      if (browser.tabGroups?.get) {
        await Promise.all(
          result
            .filter(group => group.groupId !== -1)
            .map(async group => {
              const nativeGroup = await browser.tabGroups.get(group.groupId);
              group.groupName = nativeGroup.title || '';
              group.collapsed = nativeGroup.collapsed;
              group.color = nativeGroup.color;
            }),
        );
      }
      setGroups(result);
    } catch {
      setError(
        $fmt({ id: 'common.actionFailed', values: { action: $fmt('common.reload') } }),
      );
    }
  }, []);

  useEffect(() => {
    refresh();
    TAB_EVENTS.forEach(event => browser.tabs[event]?.addListener(refresh));
    return () =>
      TAB_EVENTS.forEach(event => browser.tabs[event]?.removeListener(refresh));
  }, [refresh]);

  const run = async (action: () => Promise<unknown>) => {
    setError('');
    try {
      await action();
      await refresh();
    } catch {
      setError(
        $fmt({ id: 'common.actionFailed', values: { action: $fmt('common.actions') } }),
      );
    }
  };
  const handleTabAction = async (action: TabActions, tab: Tabs.Tab) => {
    if (action === 'icon') {
      setIconTarget(tab);
      return;
    }
    await run(async () => {
      if (tab.id === undefined) return;
      const current = await browser.tabs.get(tab.id);
      if (action === 'active')
        await browser.tabs.highlight({
          windowId: current.windowId,
          tabs: [current.index],
        });
      if (action === 'discard' && !current.active && !current.discarded)
        await browser.tabs.discard(current.id!);
      if (action === 'remove') await browser.tabs.remove(current.id!);
    });
  };
  const setPinned = async (checked: boolean) => {
    setError('');
    try {
      await stateUtils.setStateByModule('popup', { isShowPinnedTabs: checked });
      setShowPinned(checked);
    } catch {
      setError(
        $fmt({ id: 'common.actionFailed', values: { action: $fmt('common.actions') } }),
      );
    }
  };
  const toggleCompact = async () => {
    setError('');
    try {
      await stateUtils.setStateByModule('popup', { isCompact: !isCompact });
      setIsCompact(!isCompact);
    } catch {
      setError(
        $fmt({ id: 'common.actionFailed', values: { action: $fmt('common.actions') } }),
      );
    }
  };
  const openSearch = () => {
    setSearchOpen(true);
    requestAnimationFrame(() => searchRef.current?.focus());
  };
  const visibleGroups = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return groups
      .map(group => ({
        ...group,
        tabs: group.tabs.filter(
          tab =>
            (showPinned || !tab.pinned) &&
            (!term ||
              `${tab.title || ''} ${tab.url || ''}`.toLocaleLowerCase().includes(term)),
        ),
      }))
      .filter(group => group.tabs.length);
  }, [groups, query, showPinned]);
  const tools = [
    {
      key: 'icon',
      icon: <PictureOutlined />,
      label: $fmt('workspace.popupIcons'),
      title: $fmt('siteIcons.change'),
      onClick: () => activeTab && setIconTarget(activeTab),
      disabled: !activeTab || !canCustomizePageUrl(activeTab.url || ''),
    },
    {
      key: 'github',
      icon: <GithubOutlined />,
      label: 'GitHub',
      title: $fmt('common.goToGithub'),
      onClick: () => openNewTab(GITHUB_URL, { active: true, openToNext: true }),
    },
    ...(modules.includes('goto')
      ? [
          {
            key: 'home',
            icon: <HomeOutlined />,
            label: $fmt('workspace.popupWorkbench'),
            title: $fmt('common.adminPage'),
            onClick: () => jump('/home'),
          },
          {
            key: 'shortcuts',
            icon: <KeyOutlined />,
            label: $fmt('common.shortcuts'),
            title: $fmt('common.bindShortcuts'),
            onClick: () =>
              openNewTab(SHORTCUTS_PAGE_URL, { active: true, openToNext: true }),
            disabled: import.meta.env.FIREFOX,
          },
          {
            key: 'guide',
            icon: <ReadOutlined />,
            label: $fmt('workspace.popupHelp'),
            title: $fmt('common.userGuide'),
            onClick: () => openUserGuide(),
          },
        ]
      : []),
    ...(modules.includes('actions')
      ? [
          {
            key: 'collect',
            icon: <SendOutlined />,
            label: $fmt('workspace.popupCollect'),
            title: $fmt('common.sendTabs'),
            onClick: () => setCollecting(true),
          },
          {
            key: 'search',
            icon: <SearchOutlined />,
            label: $fmt('common.search'),
            title: $fmt(
              modules.includes('openedTabs')
                ? 'workspace.popupSearchTabs'
                : 'workspace.popupSearchUnavailable',
            ),
            disabled: !modules.includes('openedTabs'),
            onClick: openSearch,
          },
          {
            key: 'hibernate',
            icon: <CoffeeOutlined />,
            label: $fmt('workspace.popupHibernate'),
            title: $fmt('common.hibernateTabs'),
            onClick: () => run(() => discardOtherTabs()),
          },
          {
            key: 'sync',
            icon: <SyncOutlined />,
            label: $fmt('common.sync'),
            title: $fmt('common.startSync'),
            onClick: () =>
              sendRuntimeMessage({
                msgType: 'sendTabsActionStart',
                data: { actionName: ENUM_ACTION_NAME.START_SYNC },
                targetPageContexts: ['background'],
              }),
          },
          {
            key: 'refresh',
            icon: <ReloadOutlined />,
            label: $fmt('workspace.popupRefresh'),
            title: $fmt('common.reload'),
            onClick: refresh,
          },
        ]
      : []),
  ];

  useEffect(() => {
    document.body.classList.add('popup-root-page');
    document.body.classList.toggle('popup-wide', !isCompact);
    document.body.dataset.theme = context.themeTypeConfig.type;
    return () => document.body.classList.remove('popup-root-page', 'popup-wide');
  }, [context.themeTypeConfig.type, isCompact]);

  return (
    <ThemeProvider theme={{ ...context.themeTypeConfig, ...token }}>
      <StyledContainer
        id="toolbar-popup-root"
        className={`popup-container popup-surface ${isCompact ? 'compact' : 'popup-wide'}`}
      >
        <GlobalStyle />
        {iconTarget ? (
          <SiteIconEditor target={iconTarget} onClose={() => setIconTarget(null)} />
        ) : (
          <>
            <header className="popup-header">
              {collecting ? (
                <>
                  <WorkbenchBackButton
                    className="popup-icon-button"
                    onBack={() => setCollecting(false)}
                  />
                  <h2>{$fmt('common.sendTabs')}</h2>
                </>
              ) : (
                <>
                  <WorkbenchBackButton className="popup-icon-button" disabled />
                  <Brand />
                </>
              )}
              <div className="popup-header-actions">
                {!collecting && (
                  <Button
                    className="popup-icon-button"
                    type="text"
                    icon={isCompact ? <ExpandOutlined /> : <CompressOutlined />}
                    title={$fmt(isCompact ? 'common.expand' : 'common.collapse')}
                    aria-label={$fmt(isCompact ? 'common.expand' : 'common.collapse')}
                    onClick={toggleCompact}
                  />
                )}
                <Button
                  className="popup-icon-button"
                  type="text"
                  icon={<CloseOutlined />}
                  title={$fmt('common.close')}
                  aria-label={$fmt('common.close')}
                  onClick={() => window.close()}
                />
              </div>
            </header>
            {error && (
              <Alert
                type="error"
                className="popup-error"
                message={error}
                closable
                onClose={() => setError('')}
              />
            )}
            {collecting ? (
              <div className="popup-send-menu">
                {sendMenus.map(menu => (
                  <button
                    type="button"
                    key={menu.id}
                    aria-label={menu.title}
                    disabled={menu.enabled === false}
                    onClick={() => {
                      sendRuntimeMessage({
                        msgType: 'sendTabsActionStart',
                        data: { actionName: String(menu.id) },
                        targetPageContexts: ['background'],
                      });
                      setCollecting(false);
                    }}
                  >
                    <span>{menu.title}</span>
                    <SendOutlined />
                  </button>
                ))}
              </div>
            ) : (
              <>
                <nav className="popup-toolbar" aria-label={$fmt('common.actions')}>
                  {tools.map(tool => (
                    <button
                      className="popup-tool"
                      type="button"
                      key={tool.key}
                      title={tool.title}
                      aria-label={tool.title}
                      disabled={tool.disabled}
                      onClick={tool.onClick}
                    >
                      {tool.icon}
                      <span>{tool.label}</span>
                    </button>
                  ))}
                </nav>
                {modules.includes('openedTabs') && (
                  <>
                    {searchOpen && (
                      <div className="popup-search">
                        <Input
                          ref={searchRef}
                          prefix={<SearchOutlined />}
                          allowClear
                          value={query}
                          onChange={event => setQuery(event.target.value)}
                          placeholder={$fmt('workspace.popupSearchTabs')}
                          aria-label={$fmt('workspace.popupSearchTabs')}
                        />
                        <Button
                          type="text"
                          icon={<SearchOutlined />}
                          title={$fmt('common.globalSearch')}
                          aria-label={$fmt('common.globalSearch')}
                          onClick={() =>
                            sendRuntimeMessage({
                              msgType: 'sendTabsActionStart',
                              data: { actionName: ENUM_ACTION_NAME.GLOBAL_SEARCH },
                              targetPageContexts: ['background'],
                            })
                          }
                        />
                      </div>
                    )}
                    <div className="popup-options">
                      <label className="popup-pinned-toggle">
                        <span>{$fmt('home.displayPinnedTabs')}</span>
                        <Switch checked={showPinned} onChange={setPinned} size="small" />
                      </label>
                      <small className="popup-tab-total">
                        {$fmt({
                          id: 'workspace.popupTabCount',
                          values: {
                            count: tabs.filter(tab => showPinned || !tab.pinned).length,
                          },
                        })}
                      </small>
                    </div>
                    <div className="block-opened-tabs popup-list">
                      {visibleGroups.length ? (
                        visibleGroups.map(group => (
                          <TabGroupItem
                            key={group.groupId}
                            group={group}
                            originalTabs={
                              groups.find(item => item.groupId === group.groupId)?.tabs
                            }
                            searchActive={!!query.trim()}
                            onAction={handleTabAction}
                            onGroupAction={refresh}
                            onError={() =>
                              setError(
                                $fmt({
                                  id: 'common.actionFailed',
                                  values: { action: $fmt('common.actions') },
                                }),
                              )
                            }
                          />
                        ))
                      ) : (
                        <Empty
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                          description={$fmt('common.noData')}
                        />
                      )}
                    </div>
                  </>
                )}
                {!isCompact && modules.includes('theme') && (
                  <div className="popup-theme">
                    <ColorList
                      colors={THEME_COLORS}
                      activeKey={context.colorName}
                      onItemClick={item => {
                        context.setThemeData({ colorName: item.key });
                        sendRuntimeMessage({
                          msgType: 'setPrimaryColor',
                          data: { colorName: item.key },
                        });
                      }}
                    />
                  </div>
                )}
                <footer className="popup-bottom">
                  <button
                    type="button"
                    title={
                      modules.includes('extensionInfo')
                        ? `woootab ${context.version}`
                        : $fmt('common.adminPage')
                    }
                    onClick={() => jump('/home')}
                  >
                    {$fmt('workspace.popupOpenWorkbench')}
                  </button>
                  <Button
                    type="text"
                    icon={<SettingOutlined />}
                    aria-label={$fmt('common.settings')}
                    title={$fmt('common.settings')}
                    onClick={() => jump('/settings')}
                  />
                </footer>
              </>
            )}
          </>
        )}
      </StyledContainer>
    </ThemeProvider>
  );
}
