import { useContext, useCallback, useState, useEffect, useMemo } from 'react';
import {
  createHashRouter,
  createMemoryRouter,
  RouterProvider,
  Outlet,
  Link,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import {
  theme,
  ConfigProvider,
  Dropdown,
  Space,
  Tooltip,
  Typography,
  Button,
  Modal,
  type MenuProps,
} from 'antd';
import {
  AppstoreOutlined,
  BookOutlined,
  SettingOutlined,
  ImportOutlined,
  SyncOutlined,
  TranslationOutlined,
  RestOutlined,
  GithubOutlined,
  MoonOutlined,
  DesktopOutlined,
  SunOutlined,
  SmileOutlined,
  SendOutlined,
  MenuOutlined,
  ReloadOutlined,
  KeyOutlined,
  CoffeeOutlined,
  CameraOutlined,
  RollbackOutlined,
  SearchOutlined,
  ReadOutlined,
  HistoryOutlined,
  ToTopOutlined,
} from '@ant-design/icons';
import styled, { ThemeProvider } from 'styled-components';
import '~/assets/css/reset.css';
import '~/assets/css/index.css';
import { IconTheme } from '~/entrypoints/common/components/icon/CustomIcon';
import ColorList from '~/entrypoints/common/components/ColorList.tsx';
import { pick, sendRuntimeMessage } from '~/entrypoints/common/utils';
import {
  ENUM_ACTION_NAME,
  ENUM_SETTINGS_PROPS,
  SHORTCUTS_PAGE_URL,
} from '~/entrypoints/common/constants';
import { actionHandler } from '../common/contextMenus';
import { GlobalContext, useIntlUtls } from '~/entrypoints/common/hooks/global';
import useMenus from '~/entrypoints/common/hooks/menu';
import { settingsUtils } from '~/entrypoints/common/storage';
import useUpdate from '~/entrypoints/common/hooks/update';
import usePermission from '~/entrypoints/common/hooks/getPermission';
import useUrlParams from '~/entrypoints/common/hooks/urlParams';
import {
  GITHUB_URL,
  LANGUAGE_OPTIONS,
  defaultThemeType,
} from '~/entrypoints/common/constants';
import useThemeColors from '~/entrypoints/common/hooks/themeColors';
import {
  openNewTab,
  discardOtherTabs,
  saveOpenedTabsAsSnapshot,
  openUserGuide,
  openChangelog,
} from '~/entrypoints/common/tabs';
import {
  StyledActionIconBtn,
  GlobalStyle,
} from '~/entrypoints/common/style/Common.styled';
import type {
  StyledThemeProps,
  ColorItem,
  PageModuleNames,
  PageWidthTypes,
  ThemeTypes,
} from '~/entrypoints/types';
import { workspaceStyles } from './components/Workspace.styled';
import { WorkbenchOverlayStyle } from './components/WorkbenchOverlay.styled';
import { WorkbenchNavigationProvider } from '~/entrypoints/common/components/WorkbenchNavigation';
import WorkbenchIcon from './components/WorkbenchIcon';
import Home from './home/index.tsx';
import BookmarksPage from './bookmarks';
import Settings from './settings/index.tsx';
import ImportExport from './importExport/index.tsx';
import SyncPage from './sync/index.tsx';
import RecycleBin from './recycleBin/index.tsx';
import SnapshotsPage from './snapshots/index.tsx';
import SendTargetActionHolder, {
  type SendTargetActionHolderProps,
} from '~/entrypoints/options/home/SendTargetActionHolder';
import { GlobalSearchPanel } from '~/entrypoints/common/components/BaseGlobalSearch';
import { useGlobalSearchPanel } from '~/entrypoints/common/hooks/globalSearch';
import { type LocaleKeys } from '~/entrypoints/common/locale';

import { initFaviconApiData } from '~/entrypoints/common/utils/favicon';
initFaviconApiData();

const { SHOW_SEND_TARGET_MODAL } = ENUM_SETTINGS_PROPS;

const StyledPageContainer = styled.div<{
  theme: StyledThemeProps;
  $widthType: PageWidthTypes;
}>`
  @layer woootab-legacy {
    ${workspaceStyles}
    .float-button-box {
      display: none;
    }
  }
`;

interface NavProps {
  key: PageModuleNames;
  label: LocaleKeys;
  path: string;
  icon?: JSX.Element;
  element: JSX.Element;
}

const navsTemplate: NavProps[] = [
  {
    key: 'home',
    label: 'common.list',
    path: '/home',
    icon: <WorkbenchIcon name="grid" />,
    element: <Home />,
  },
  {
    key: 'bookmarks',
    label: 'bookmarks.title',
    path: '/bookmarks',
    icon: <WorkbenchIcon name="bookmark" />,
    element: <BookmarksPage />,
  },
  {
    key: 'settings',
    label: 'common.settings',
    path: '/settings',
    icon: <SettingOutlined />,
    element: <Settings />,
  },
  {
    key: 'snapshots',
    label: 'snapshots.title',
    path: '/snapshots',
    icon: <WorkbenchIcon name="camera" />,
    element: <SnapshotsPage />,
  },
  {
    key: 'import-export',
    label: 'common.importExport',
    path: '/import-export',
    icon: <WorkbenchIcon name="import" />,
    element: <ImportExport />,
  },
  {
    key: 'sync',
    label: 'common.sync',
    path: '/sync',
    icon: <SyncOutlined />,
    element: <SyncPage />,
  },
  {
    key: 'recycle-bin',
    label: 'common.recycleBin',
    path: '/recycle',
    icon: <WorkbenchIcon name="trash" />,
    element: <RecycleBin />,
  },
];

const routes = [
  {
    element: <AppLayout />,
    children: [
      {
        path: '/',
        element: <Home />,
      },
      ...navsTemplate.map(item => pick(item, ['path', 'element'])),
    ],
  },
];

const themeTypes: ThemeTypes[] = ['light', 'dark', 'auto'];

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = theme.useToken();
  const NiceGlobalContext = useContext(GlobalContext);
  const { updateDetail, updateReload } = useUpdate();
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const { $fmt, locale } = useIntlUtls();
  const { urlParams, setSearchParams } = useUrlParams();
  const sendTargetActionRef = useRef<SendTargetActionHolderProps>();

  const { isFirefoxTabGroupSupported, hasTabGroupsPermission, getTabGroupsPermission } =
    usePermission();

  const { version, themeTypeConfig, pageWidthType, $message, colorName } =
    NiceGlobalContext;
  const { THEME_COLORS } = useThemeColors();
  const navs = useMemo(() => {
    return navsTemplate.map(item => {
      return { ...item, label: $fmt(item.label) };
    });
  }, [$fmt]);

  const { globalSearchPanelRef, open: openGlobalSearchPanel } = useGlobalSearchPanel();

  useEffect(() => {
    const searchShortcut = (event: KeyboardEvent) => {
      if (
        !event.defaultPrevented &&
        !event.isComposing &&
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault();
        openGlobalSearchPanel();
      }
    };
    window.addEventListener('keydown', searchShortcut);
    return () => window.removeEventListener('keydown', searchShortcut);
  }, [openGlobalSearchPanel]);

  // 导航菜单
  const onSelect = useCallback(
    ({ key }: { key: string }) => {
      const nav = navs.find(item => item.key === key);
      if (nav) {
        nav && navigate(nav.path);
      }
    },
    [navs, navigate],
  );
  const handleThemeTypeChange = () => {
    const currThemeType = NiceGlobalContext.themeType || defaultThemeType;
    let index = themeTypes.indexOf(currThemeType);
    const themeType = themeTypes[(index + 1) % 3];

    NiceGlobalContext.setThemeType(themeType);
    sendRuntimeMessage({ msgType: 'setThemeType', data: { themeType } });
  };
  // 切换主题
  const handleThemeChange = (item: ColorItem) => {
    const themeData = { colorName: item.key };
    NiceGlobalContext.setThemeData(themeData);
    sendRuntimeMessage({ msgType: 'setPrimaryColor', data: themeData });
  };
  // 切换语言
  const handleLocaleChange = useCallback(({ key }: { key: string }) => {
    const option = LANGUAGE_OPTIONS.find(item => item.key === key) || {
      locale: 'zh-CN',
    };
    NiceGlobalContext.setLocale(option.locale);
    sendRuntimeMessage({ msgType: 'setLocale', data: { locale: option.locale } });
  }, []);

  const handleSendAllTabs = useCallback(async () => {
    // 这里之所以没有直接使用 strategyHandler 方法，是因为在 option 页面中发送消息，本页面是不会监听到 runtimeMessage 消息的
    const settings = await settingsUtils.getSettings();
    if (settings[SHOW_SEND_TARGET_MODAL]) {
      sendTargetActionRef.current?.show?.({ actionName: ENUM_ACTION_NAME.SEND_ALL_TABS });
    } else {
      // 该方法会直接发送，不会显示发送目标选择弹窗
      actionHandler(ENUM_ACTION_NAME.SEND_ALL_TABS);
    }
  }, []);

  const { createMenus } = useMenus();
  // 插件操作选项
  const extActionOptions = useMemo(
    () =>
      createMenus([
        { key: 'sendAllTabs', icon: <SendOutlined />, label: $fmt('common.sendAllTabs') },
        {
          key: 'createSnapshot',
          icon: <CameraOutlined />,
          label: $fmt('home.createSnapshot'),
          tip: $fmt('home.createSnapshot.tip'),
        },
        {
          key: 'restoreSnapshot',
          icon: <RollbackOutlined />,
          label: $fmt('home.restoreSnapshot'),
        },
        {
          key: 'userGuide',
          icon: <ReadOutlined />,
          label: $fmt('common.userGuide'),
        },
        {
          key: 'changelog',
          icon: <HistoryOutlined />,
          label: $fmt('common.changelog'),
        },
        {
          key: 'bindShortcuts',
          icon: <KeyOutlined />,
          label: $fmt('common.bindShortcuts'),
          tip: import.meta.env.FIREFOX ? $fmt('common.bindShortcuts.tip') : '',
          disabled: import.meta.env.FIREFOX,
        },
        {
          key: 'hibernateTabs',
          icon: <CoffeeOutlined />,
          label: $fmt('common.hibernateTabs'),
        },
        {
          key: 'startSync',
          icon: <SyncOutlined />,
          label: $fmt('common.startSync'),
        },
        { key: 'reload', icon: <ReloadOutlined />, label: $fmt('common.reload') },
      ]),
    [$fmt],
  );

  const handleExtActionClick: MenuProps['onClick'] = async ({ key }) => {
    if (key === 'sendAllTabs') {
      handleSendAllTabs();
    } else if (key === 'reload') {
      browser.runtime.reload();
    } else if (key === 'userGuide') {
      openUserGuide();
    } else if (key === 'changelog') {
      openChangelog();
    } else if (key === 'bindShortcuts') {
      openNewTab(SHORTCUTS_PAGE_URL, {
        active: true,
        openToNext: true,
      });
    } else if (key === 'hibernateTabs') {
      discardOtherTabs();
    } else if (key === 'createSnapshot') {
      const result = await saveOpenedTabsAsSnapshot('manualSave');
      if (result?.saved) {
        $message.success($fmt('snapshots.created'));
        navigate('/snapshots');
      }
    } else if (key === 'restoreSnapshot') {
      navigate('/snapshots');
    } else if (key === 'startSync') {
      actionHandler(ENUM_ACTION_NAME.START_SYNC);
    }
  };

  useEffect(() => {
    const nav = navs.find(item => item.path === location.pathname);
    setSelectedKeys([nav?.key || 'home']);
  }, [location.pathname]);

  useEffect(() => {
    if (!urlParams.action) return;
    if (urlParams.action === 'globalSearch') {
      openGlobalSearchPanel();
      setSearchParams({});
    }
  }, [urlParams.action, setSearchParams, openGlobalSearchPanel]);

  useEffect(() => {
    document.body.classList.add('workbench-shell', 'card-actions-aligned');
    document.body.dataset.theme = themeTypeConfig.type;
    document.body.dataset.page = location.pathname.slice(1) || 'home';
    return () => {
      document.body.classList.remove('workbench-shell', 'card-actions-aligned');
    };
  }, [themeTypeConfig.type, location.pathname]);

  return (
    <ThemeProvider theme={{ ...themeTypeConfig, ...token }}>
      <WorkbenchOverlayStyle />
      <SendTargetActionHolder ref={sendTargetActionRef}></SendTargetActionHolder>
      <GlobalSearchPanel
        ref={globalSearchPanelRef}
        pageContext="optionsPage"
      ></GlobalSearchPanel>

      <StyledPageContainer
        $widthType={pageWidthType}
        className={`opendesign-app page-container ${['/', '/home', '/bookmarks'].includes(location.pathname) ? 'home-page' : ''}`}
      >
        <GlobalStyle />
        <div className="topbar topbar-edge-actions topbar-tinted select-none">
          <Link className="brand" to="/home" aria-label="woootab">
            <span className="brand-wordmark">
              <span className="brand-wordmark-text">
                {$fmt('workspace.workbenchTitle')}
              </span>
              <svg
                className="brand-wordmark-flourish"
                aria-hidden
                viewBox="0 0 160 12"
                fill="none"
              >
                <path d="M2 9C35 5 88 5 130 7" />
                <path d="M137 3v7l5-2 5 2V2h-10" />
                <path d="m153 4 4-2" />
              </svg>
            </span>
          </Link>
          <div className="workarea-topbar">
            <nav className="topnav" aria-label={$fmt('common.more')}>
              {navs
                .filter(item => !['settings', 'sync'].includes(item.key))
                .map(item => (
                  <button
                    type="button"
                    key={item.key}
                    className={`nav-item ${selectedKeys.includes(item.key) ? 'active' : ''}`}
                    aria-current={selectedKeys.includes(item.key) ? 'page' : undefined}
                    onClick={() => onSelect({ key: item.key })}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
            </nav>

            {isFirefoxTabGroupSupported && !hasTabGroupsPermission && (
              <Space className="header-tip select-none" style={{ margin: '0 12px' }}>
                <a className="link" onClick={getTabGroupsPermission}>
                  {$fmt('home.getPermission.tabGroups')}
                </a>
              </Space>
            )}
            {updateDetail?.updateAvailable && (
              <Space className="header-tip select-none" style={{ margin: '0 12px' }}>
                <Typography.Text type="warning">
                  {$fmt({
                    id: 'common.update.available',
                    values: { version: updateDetail?.version || <SmileOutlined /> },
                  })}
                  :
                </Typography.Text>
                <a className="link" onClick={updateReload}>
                  {$fmt('common.update.upgradeNow')}
                </a>
              </Space>
            )}

            <div className="top-actions select-none">
              <button
                type="button"
                className="icon-btn"
                onClick={openGlobalSearchPanel}
                aria-label={$fmt('common.search')}
                title={$fmt('common.search')}
              >
                <WorkbenchIcon name="header-search" className="header-action-icon" />
              </button>
              <span className="workspace-status">{$fmt('workspace.localStatus')}</span>
              <Link
                className={`icon-btn ${location.pathname === '/sync' ? 'active' : ''}`}
                to="/sync"
                aria-label={$fmt('common.sync')}
                title={$fmt('common.sync')}
              >
                <WorkbenchIcon name="header-sync" className="header-action-icon" />
              </Link>
              <Link
                className={`icon-btn ${location.pathname === '/settings' ? 'active' : ''}`}
                to="/settings"
                aria-label={$fmt('common.settings')}
                title={$fmt('common.settings')}
              >
                <WorkbenchIcon name="header-settings" className="header-action-icon" />
              </Link>
              <div className="header-version">
                {$fmt('common.version')}: {version}
              </div>
              {/* theme */}
              <Tooltip
                placement="bottom"
                color={token.colorBgElevated}
                title={
                  <ColorList
                    colors={THEME_COLORS}
                    activeKey={colorName}
                    gap={12}
                    style={{ padding: '6px' }}
                    onItemClick={handleThemeChange}
                  />
                }
                arrow={false}
                fresh
              >
                <StyledActionIconBtn className="header-theme" $size={18}>
                  <IconTheme></IconTheme>
                </StyledActionIconBtn>
              </Tooltip>
              {/* theme type */}
              <StyledActionIconBtn
                className="header-theme-type"
                $size={18}
                title={$fmt('common.toggleThemeType')}
                onClick={handleThemeTypeChange}
              >
                {NiceGlobalContext.themeType === 'light' && <SunOutlined />}
                {NiceGlobalContext.themeType === 'dark' && <MoonOutlined />}
                {NiceGlobalContext.themeType === 'auto' && <DesktopOutlined />}
              </StyledActionIconBtn>
              {/* language */}
              <Dropdown
                menu={{
                  items: LANGUAGE_OPTIONS,
                  selectedKeys: [locale],
                  onClick: handleLocaleChange,
                }}
                placement="bottomRight"
              >
                <StyledActionIconBtn className="header-language" $size={18}>
                  <TranslationOutlined />
                </StyledActionIconBtn>
              </Dropdown>
              {/* ext actions */}
              <Dropdown
                menu={{
                  items: extActionOptions,
                  onClick: handleExtActionClick,
                }}
              >
                <StyledActionIconBtn
                  as="button"
                  type="button"
                  aria-label={$fmt('common.more')}
                  className="header-actions icon-btn"
                  $size={18}
                >
                  <WorkbenchIcon name="header-more" className="header-action-icon" />
                </StyledActionIconBtn>
              </Dropdown>
              {/* github */}
              <StyledActionIconBtn
                className="header-github"
                $size={18}
                title={$fmt('common.goToGithub')}
                onClick={() => openNewTab(GITHUB_URL, { active: true, openToNext: true })}
              >
                <GithubOutlined />
              </StyledActionIconBtn>
            </div>
          </div>
        </div>
        <div className="main-content">
          <WorkbenchNavigationProvider>
            <Outlet />
          </WorkbenchNavigationProvider>
        </div>

        <footer className="app-footer">
          <span className="footer-brand">
            woootab · {$fmt('common.version')} {version}
          </span>
          <div className="footer-actions">
            <button type="button" className="footer-link" onClick={openUserGuide}>
              <ReadOutlined />
              {$fmt('common.userGuide')}
            </button>
            <button
              type="button"
              className="footer-link"
              onClick={() => navigate('/settings')}
            >
              <SettingOutlined />
              {$fmt('common.settings')}
            </button>
          </div>
        </footer>
        <div className="float-button-box">
          {/* 回到顶部 */}
          <Button
            shape="circle"
            icon={<ToTopOutlined />}
            title={$fmt('common.backToTop')}
            onClick={() => {
              const scroller =
                document.getElementById('main') ||
                document.querySelector<HTMLElement>('.bookmarks-content');
              if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
              else window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          <Button
            shape="circle"
            icon={<SearchOutlined />}
            title={$fmt('home.searchTabAndUrl')}
            onClick={openGlobalSearchPanel}
          />

          <Button
            shape="circle"
            icon={<SendOutlined />}
            title={$fmt('common.sendAllTabs')}
            onClick={handleSendAllTabs}
          />
        </div>
      </StyledPageContainer>
    </ThemeProvider>
  );
}

/** Native new tabs keep navigation in memory so the omnibox stays a new-tab field. */
export default function AppRoute({ nativeNewTab = false }: { nativeNewTab?: boolean }) {
  const [router] = useState(() =>
    nativeNewTab
      ? createMemoryRouter(routes, { initialEntries: ['/home'] })
      : createHashRouter(routes),
  );
  const { themeTypeConfig } = useContext(GlobalContext);
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: themeTypeConfig.type === 'dark' ? '#8150c4' : '#673ab7',
          controlHeight: 40,
          colorBorder: '#d8d3e0',
          borderRadius: 8,
          fontFamily: "Lexend, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif",
        },
        components: {
          Modal: { borderRadiusLG: 12 },
          Drawer: { paddingLG: 24 },
        },
      }}
    >
      <RouterProvider router={router} />
    </ConfigProvider>
  );
}
