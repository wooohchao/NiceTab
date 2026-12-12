import WorkbenchIcon from '../components/WorkbenchIcon';
import WorkbenchPageTitle from '../components/WorkbenchPageTitle';
import { useEffect, useState, Fragment } from 'react';
import { Alert, Button, Input, Modal, message } from 'antd';
import { PlusOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import useUrlParams from '~/entrypoints/common/hooks/urlParams';
import { useIntlUtls, eventEmitter } from '~/entrypoints/common/hooks/global';
import type { LocaleKeys } from '~/entrypoints/common/locale';
import {
  syncUtils,
  syncWebDAVUtils,
  initSyncStorageListener,
} from '~/entrypoints/common/storage';
import type {
  SyncConfigProps,
  SyncConfigWebDAVProps,
  SyncResultProps,
  SyncType,
  SyncRemoteType,
  SyncStatusProps,
} from '~/entrypoints/types';
import { SUCCESS_KEY, syncTypeMap } from '~/entrypoints/common/constants';
import {
  BOOKMARK_SYNC_BACKUP_KEY,
  type BookmarkSyncBackup,
} from '~/entrypoints/common/storage/bookmarkSync';
import githubIcon from '../opendesign/assets/icons/github.png';
import { StyledMainWrapper } from './Sync.styled';
import GistConfigForm from './components/gist/SyncConfigForm';
import WebDAVConfigForm from './components/webdav/SyncConfigForm';
import BookmarkSyncSettings from './components/BookmarkSyncSettings';
import { useSyncResult } from './hooks/syncResult';
import { collectSyncHistory } from './history';

export default function SyncPage() {
  const { $fmt } = useIntlUtls();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => window.innerWidth < 760);
  const fmt = (id: string) => $fmt(id as LocaleKeys);
  const [modal, modalContext] = Modal.useModal();
  const [messageApi, messageContext] = message.useMessage();
  const [selected, setSelected] = useState('github');
  const { urlParams, setSearchParams } = useUrlParams();
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [config, setConfig] = useState<SyncConfigProps>(syncUtils.initialConfig);
  const [webdav, setWebdav] = useState<SyncConfigWebDAVProps>({ configList: [] });
  const [results, setResults] = useState<SyncResultProps>({});
  const [busy, setBusy] = useState(false);
  const [remoteStatus, setRemoteStatus] = useState<SyncStatusProps>({
    github: 'idle',
    gitee: 'idle',
  });
  const [failed, setFailed] = useState(false);
  const [configEditor, setConfigEditor] = useState<'gist' | 'webdav'>();
  const [newWebDAV, setNewWebDAV] = useState(false);
  const [editorTarget, setEditorTarget] = useState('github');
  const [protectedBackup, setProtectedBackup] = useState(false);
  const { syncTypeTextMap } = useSyncResult();
  const refresh = async () => {
    try {
      const [gistConfig, webdavConfig, gistResults, backup, status] = await Promise.all([
        syncUtils.getConfig(),
        syncWebDAVUtils.getConfig(),
        syncUtils.getSyncResult(),
        storage.getItem<BookmarkSyncBackup>(BOOKMARK_SYNC_BACKUP_KEY),
        syncUtils.getSyncStatus(),
      ]);
      setRemoteStatus(status);
      setConfig(gistConfig);
      setWebdav(webdavConfig);
      setResults(gistResults);
      setProtectedBackup(!!backup?.recoveryRequired);
      setFailed(false);
      setLoaded(true);
    } catch {
      setFailed(true);
    }
  };
  useEffect(() => {
    void refresh();
    const unwatch = initSyncStorageListener(() => {
      void refresh();
    });
    const unwatchBackup = storage.watch<BookmarkSyncBackup>(
      BOOKMARK_SYNC_BACKUP_KEY,
      value => setProtectedBackup(!!value?.recoveryRequired),
    );
    const updated = () => {
      void refresh();
    };
    const runtimeUpdate = (value: unknown) => {
      const type = (value as { msgType?: string })?.msgType;
      if (
        type === 'sync:sync-status-change--gist' ||
        type === 'sync:sync-status-change--webdav'
      )
        updated();
    };
    eventEmitter.on('sync:sync-status-change--gist', updated);
    eventEmitter.on('sync:sync-status-change--webdav', updated);
    browser.runtime.onMessage.addListener(runtimeUpdate);
    return () => {
      unwatch();
      unwatchBackup();
      eventEmitter.off('sync:sync-status-change--gist', updated);
      eventEmitter.off('sync:sync-status-change--webdav', updated);
      browser.runtime.onMessage.removeListener(runtimeUpdate);
    };
  }, []);
  useEffect(() => {
    const key = urlParams.module || 'github';
    if (
      ['github', 'gitee', 'bookmarks', 'history', 'webdav'].includes(key) ||
      webdav.configList.some(item => item.key === key)
    )
      setSelected(key);
    else if (loaded) setSelected('github');
  }, [urlParams.module, loaded, webdav.configList]);
  const selectSection = (key: string) => {
    setSelected(key);
    setSearchParams({ ...urlParams, module: key });
  };
  const history = collectSyncHistory(results, webdav);
  const currentWebDAV = webdav.configList?.find(item => item.key === selected);
  const gist =
    selected === 'github' || selected === 'gitee' ? config[selected] : undefined;
  const providerName =
    selected === 'github'
      ? 'GitHub Gist'
      : selected === 'gitee'
        ? 'Gitee Gist'
        : currentWebDAV?.label || 'WebDAV';
  const ready = !!(gist?.accessToken || currentWebDAV?.webdavConnectionUrl);
  const syncing =
    busy ||
    (selected === 'github' || selected === 'gitee'
      ? remoteStatus[selected] === 'syncing'
      : currentWebDAV?.syncStatus === 'syncing');
  const connections = [
    { key: 'github', label: 'GitHub Gist' },
    { key: 'gitee', label: 'Gitee Gist' },
    ...(webdav.configList || []).map(item => ({
      key: item.key,
      label: item.label || 'WebDAV',
    })),
  ];
  if (!webdav.configList?.length) connections.push({ key: 'webdav', label: 'WebDAV' });
  const navigation = [
    ...connections.map(item => ({ ...item, icon: <WorkbenchIcon name="cloud" /> })),
    {
      key: 'bookmarks',
      label: fmt('sync.bookmarks.title'),
      icon: <WorkbenchIcon name="bookmark" />,
    },
    {
      key: 'history',
      label: fmt('sync.syncHistory'),
      icon: <WorkbenchIcon name="clock" />,
    },
  ];
  const openConfig = () => {
    setEditorTarget(selected);
    setConfigEditor(selected === 'github' || selected === 'gitee' ? 'gist' : 'webdav');
  };
  const editorWebDAV = webdav.configList.find(item => item.key === editorTarget);
  const editorName =
    editorTarget === 'github'
      ? 'GitHub Gist'
      : editorTarget === 'gitee'
        ? 'Gitee Gist'
        : editorWebDAV?.label || 'WebDAV';
  const runSync = async (syncType: SyncType) => {
    if (busy || !ready) return;
    const statuses = await syncUtils.getSyncStatus();
    const status =
      selected === 'github' || selected === 'gitee'
        ? statuses[selected]
        : (await syncWebDAVUtils.getConfig()).configList.find(
            item => item.key === selected,
          )?.syncStatus;
    if (status === 'syncing') {
      messageApi.info(fmt('sync.syncing'));
      return;
    }
    if (syncType === syncTypeMap.MANUAL_PULL_FORCE && protectedBackup) {
      messageApi.warning(fmt('sync.bookmarks.recoveryProtected'));
      return;
    }
    if (
      syncType === syncTypeMap.MANUAL_PULL_FORCE ||
      syncType === syncTypeMap.MANUAL_PUSH_FORCE
    ) {
      if (
        !(await modal.confirm({
          title: fmt('sync.actionTip'),
          content: fmt(
            syncType === syncTypeMap.MANUAL_PULL_FORCE
              ? 'sync.actionTip.manualPullForce'
              : 'sync.actionTip.manualPushForce',
          ),
        }))
      )
        return;
    }
    setBusy(true);
    try {
      if (selected === 'github' || selected === 'gitee') {
        await syncUtils.syncStart(selected as SyncRemoteType, syncType);
        const latest = (await syncUtils.getSyncResult())[selected]?.[0];
        if (!latest || latest.syncType !== syncType || latest.syncResult !== SUCCESS_KEY)
          throw new Error(latest?.reason || fmt('common.failed'));
      } else if (currentWebDAV) {
        await syncWebDAVUtils.syncStart(currentWebDAV, syncType);
        const latest = (await syncWebDAVUtils.getConfig()).configList.find(
          item => item.key === selected,
        )?.syncResult?.[0];
        if (!latest || latest.syncType !== syncType || latest.syncResult !== SUCCESS_KEY)
          throw new Error(latest?.reason || fmt('common.failed'));
      }
      messageApi.success(fmt('common.success'));
    } catch (error) {
      messageApi.error(error instanceof Error ? error.message : fmt('common.failed'));
    } finally {
      setBusy(false);
      await refresh();
    }
  };
  const clearHistory = async () => {
    if (
      !(await modal.confirm({
        title: fmt('sync.frozen.clearHistory'),
        content: fmt('sync.frozen.clearHistoryConfirm'),
      }))
    )
      return;
    try {
      await syncUtils.clearSyncResult('github');
      await syncUtils.clearSyncResult('gitee');
      for (const item of webdav.configList || [])
        await syncWebDAVUtils.clearSyncResult(item.key);
      await refresh();
    } catch {
      messageApi.error(fmt('common.failed'));
    }
  };
  const renderHistory = () => (
    <section className="admin-card sync-history-card">
      <header className="admin-card-header">
        <div>
          <h2 className="sidebar-caption">{fmt('sync.syncHistory')}</h2>
          <p>{fmt('sync.frozen.historyDescription')}</p>
        </div>
        <Button
          className="button secondary"
          icon={<WorkbenchIcon name="trash" />}
          disabled={!history.length || busy}
          onClick={clearHistory}
        >
          {fmt('sync.frozen.clearHistory')}
        </Button>
      </header>
      {history.length ? (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{fmt('sync.syncTime')}</th>
                <th>{fmt('sync.frozen.provider')}</th>
                <th>{fmt('sync.syncType')}</th>
                <th>{fmt('sync.lastSyncResult')}</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row, index) => (
                <tr key={`${row.providerKey}-${row.syncTime}-${index}`}>
                  <td>{row.syncTime}</td>
                  <td>{row.provider}</td>
                  <td>{syncTypeTextMap[row.syncType]}</td>
                  <td>
                    <span
                      className={`state-label ${row.syncResult === SUCCESS_KEY ? 'success' : 'danger'}`}
                    >
                      {fmt(
                        row.syncResult === SUCCESS_KEY
                          ? 'common.success'
                          : 'common.failed',
                      )}
                    </span>
                    {row.reason && <p className="history-error">{row.reason}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="admin-empty history-empty">
          <WorkbenchIcon name="clock" />
          <h2>{fmt('sync.noSyncHistory')}</h2>
          <p>{fmt('sync.frozen.historyDescription')}</p>
        </div>
      )}
    </section>
  );
  const actions = [
    {
      type: syncTypeMap.MANUAL_PULL_MERGE,
      name: 'pullMerge',
      icon: <WorkbenchIcon name="import" />,
    },
    {
      type: syncTypeMap.MANUAL_PUSH_MERGE,
      name: 'pushMerge',
      icon: <WorkbenchIcon name="sync" />,
    },
    {
      type: syncTypeMap.MANUAL_PULL_FORCE,
      name: 'pullForce',
      icon: <WorkbenchIcon name="import" />,
    },
    {
      type: syncTypeMap.MANUAL_PUSH_FORCE,
      name: 'pushForce',
      icon: <WorkbenchIcon name="open" />,
    },
  ];
  return (
    <>
      {modalContext}
      {messageContext}
      <StyledMainWrapper
        id="admin-workspace"
        className={`workspace admin-workspace frozen-sync ${!sidebarCollapsed ? 'sidebar-open' : ''}`}
        data-sidebar-collapsed={sidebarCollapsed}
      >
        <aside className="sidebar admin-sidebar" hidden={sidebarCollapsed}>
          <div className="sidebar-intro">
            <div className="sidebar-top">
              <h2 className="sidebar-caption">
                <WorkbenchIcon name="sync" />
                <span>{fmt('sync.frozen.sidebarTitle')}</span>
              </h2>
            </div>
            <Input
              className="sidebar-search search-field admin-sidebar-search"
              prefix={<WorkbenchIcon name="search" />}
              allowClear
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder={fmt('sync.frozen.search')}
              aria-label={fmt('sync.frozen.search')}
            />
          </div>
          <nav
            className="admin-side-nav sidebar-scroll"
            aria-label={fmt('sync.frozen.sidebarTitle')}
          >
            {navigation
              .filter(item =>
                item.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
              )
              .map(item => (
                <Fragment key={item.key}>
                  {(item.key === 'github' || item.key === 'bookmarks') && (
                    <span className="admin-side-label">
                      {fmt(
                        item.key === 'github'
                          ? 'sync.frozen.gistGroup'
                          : 'sync.frozen.management',
                      )}
                    </span>
                  )}
                  <button
                    type="button"
                    className={`admin-side-link ${selected === item.key ? 'active' : ''}`}
                    aria-current={selected === item.key ? 'page' : undefined}
                    onClick={() => selectSection(item.key)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                </Fragment>
              ))}
            <button
              type="button"
              className="admin-side-link sync-add-connection"
              onClick={() => {
                setNewWebDAV(true);
                setConfigEditor('webdav');
              }}
            >
              <WorkbenchIcon name="plus" />
              <span>{fmt('sync.frozen.newWebDAV')}</span>
            </button>
          </nav>
          <footer>
            {$fmt({
              id: 'sync.frozen.connectionCount' as LocaleKeys,
              values: { count: connections.length },
            })}
          </footer>
        </aside>
        <main className="main admin-main">
          <div className="main-inner admin-inner">
            <header className="page-heading admin-heading">
              <WorkbenchPageTitle>
                <h1>{fmt('common.sync')}</h1>
              </WorkbenchPageTitle>
              <Link
                className="button secondary sync-settings-link"
                to="/settings?module=sync"
              >
                <WorkbenchIcon name="settings" />
                <span>{fmt('sync.settings')}</span>
              </Link>
            </header>
            {failed && (
              <Alert
                type="error"
                showIcon
                message={fmt('sync.frozen.historyLoadFailed')}
                action={<Button onClick={refresh}>{fmt('common.reload')}</Button>}
              />
            )}
            {selected === 'bookmarks' ? (
              <BookmarkSyncSettings />
            ) : selected === 'history' ? (
              renderHistory()
            ) : (
              <>
                {!currentWebDAV && selected !== 'github' && selected !== 'gitee' ? (
                  <section className="admin-card admin-empty">
                    <WorkbenchIcon name="cloud" />
                    <h2>{fmt('sync.frozen.emptyWebDAV')}</h2>
                    <p>{fmt('sync.frozen.emptyWebDAVDescription')}</p>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => {
                        setNewWebDAV(false);
                        openConfig();
                      }}
                    >
                      {fmt('sync.frozen.newWebDAV')}
                    </Button>
                  </section>
                ) : (
                  <>
                    <section className="connection-summary">
                      <span className="connection-symbol">
                        {selected === 'github' ? (
                          <img className="site-icon" src={githubIcon} alt="" />
                        ) : (
                          <WorkbenchIcon name="cloud" />
                        )}
                      </span>
                      <div className="connection-info">
                        <h2>{providerName}</h2>
                        <p>
                          {currentWebDAV?.webdavConnectionUrl ||
                            $fmt({
                              id: 'sync.frozen.connectionDescription' as LocaleKeys,
                              values: {
                                provider: selected === 'github' ? 'GitHub' : 'Gitee',
                              },
                            })}
                        </p>
                      </div>
                      <span className={`state-label ${ready ? 'success' : ''}`}>
                        {fmt(
                          ready ? 'sync.frozen.configured' : 'sync.frozen.notConfigured',
                        )}
                      </span>
                      <Button
                        type={ready ? 'default' : 'primary'}
                        onClick={() => {
                          setNewWebDAV(false);
                          openConfig();
                        }}
                      >
                        {fmt(
                          ready
                            ? 'sync.frozen.editConnection'
                            : 'sync.frozen.configureConnection',
                        )}
                      </Button>
                    </section>
                    <section className="admin-card">
                      <header className="admin-card-header">
                        <div>
                          <h2>{fmt('sync.frozen.actions')}</h2>
                          <p>{fmt('sync.frozen.actionsDescription')}</p>
                        </div>
                      </header>
                      <div className="sync-action-grid">
                        {actions.map(action => (
                          <button
                            className="sync-action-card"
                            key={action.type}
                            disabled={
                              !ready ||
                              syncing ||
                              (action.type === syncTypeMap.MANUAL_PULL_FORCE &&
                                protectedBackup)
                            }
                            onClick={() => runSync(action.type)}
                          >
                            {action.icon}
                            <div>
                              <strong>{fmt(`sync.frozen.${action.name}`)}</strong>
                              <span>{fmt(`sync.frozen.${action.name}Description`)}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>
                  </>
                )}
                <BookmarkSyncSettings />
                {renderHistory()}
              </>
            )}
          </div>
        </main>
        <Button
          className="secondary-sidebar-toggle mobile-groups icon-btn"
          type="text"
          aria-label={fmt(sidebarCollapsed ? 'common.expand' : 'common.collapse')}
          aria-expanded={!sidebarCollapsed}
          icon={<UnorderedListOutlined />}
          onClick={() => setSidebarCollapsed(value => !value)}
        />
      </StyledMainWrapper>
      <Modal
        className={`sync-config-modal ${configEditor === 'webdav' ? 'workbench-wide-modal' : ''}`}
        title={`${editorName} ${fmt('sync.settings')}`}
        open={!!configEditor}
        onCancel={() => setConfigEditor(undefined)}
        footer={null}
        width={640}
        destroyOnClose
      >
        {configEditor === 'gist' ? (
          <GistConfigForm
            remoteType={
              editorTarget === 'github' || editorTarget === 'gitee'
                ? editorTarget
                : undefined
            }
            onChange={() => {
              setConfigEditor(undefined);
              void refresh();
            }}
          />
        ) : configEditor === 'webdav' ? (
          <WebDAVConfigForm
            selectedKey={
              !newWebDAV && editorTarget !== 'webdav' ? editorTarget : undefined
            }
            createNew={newWebDAV || editorTarget === 'webdav'}
            onChange={() => {
              setConfigEditor(undefined);
              void refresh();
            }}
          />
        ) : null}
      </Modal>
    </>
  );
}
