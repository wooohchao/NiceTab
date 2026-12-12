import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Button, Dropdown, Modal, Space, Input, Alert, type MenuProps } from 'antd';
import {
  DeleteOutlined,
  DownOutlined,
  CloseOutlined,
  MenuOutlined,
} from '@ant-design/icons';
import {
  initSnapshotStorageListener,
  initScheduledSnapshotStorageListener,
  snapshotUtils,
} from '~/entrypoints/common/storage';
import { saveOpenedTabsAsSnapshot } from '~/entrypoints/common/tabs';
import { GlobalContext, useIntlUtls } from '~/entrypoints/common/hooks/global';
import type {
  ScheduledSnapshot,
  SnapshotRecord,
  SnapshotStore,
} from '~/entrypoints/types';
import { requestSnapshotAction } from '~/entrypoints/common/utils/runtimeMsg';
import WorkbenchEmpty from '../components/WorkbenchEmpty';
import WorkbenchSidebarNav from '../components/WorkbenchSidebarNav';
import { useWorkbenchNavigation } from '~/entrypoints/common/components/WorkbenchNavigation';
import WorkbenchIcon from '../components/WorkbenchIcon';
import WorkbenchPageTitle from '../components/WorkbenchPageTitle';
import EditInput from '~/entrypoints/options/components/EditInput';
import Favicon from '~/entrypoints/common/components/Favicon';
import { StyledCollectionLayout } from '../components/CollectionPage.styled';
import SnapshotDetails from './SnapshotDetails';
import { StyledSnapshotContent, StyledSnapshotDrawer } from './Snapshots.styled';

const emptyStore: SnapshotStore = { version: 2, manual: [] };

type ListedSnapshot = SnapshotRecord | ScheduledSnapshot;

function getStats(record: ListedSnapshot) {
  let tabs = 0;
  let groups = 0;
  let pinned = 0;
  record.items.forEach(item => {
    if (item.type === 'group') {
      groups++;
      tabs += item.tabs.length;
    } else {
      tabs++;
      if (item.pinned) pinned++;
    }
  });
  return { tabs, groups, pinned };
}

export default function SnapshotsPage() {
  const { $fmt } = useIntlUtls();
  const { navigate: navigatePage } = useWorkbenchNavigation();
  const { $message } = useContext(GlobalContext);
  const [modal, contextHolder] = Modal.useModal();
  const [store, setStore] = useState<SnapshotStore>(emptyStore);
  const [scheduled, setScheduled] = useState<ScheduledSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [module, setModule] = useState<ListedSnapshot['source']>(() => {
    const value = new URLSearchParams(window.location.hash.split('?')[1]).get('module');
    return value === 'scheduled' || value === 'auto' ? value : 'manual';
  });
  const [query, setQuery] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => window.innerWidth < 760);
  const [scheduledLoadError, setScheduledLoadError] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [detailRecord, setDetailRecord] = useState<ListedSnapshot>();

  useEffect(() => {
    const read = () => {
      const value = new URLSearchParams(window.location.hash.split('?')[1]).get('module');
      setModule(value === 'scheduled' || value === 'auto' ? value : 'manual');
    };
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const recordsBySource = useMemo(
    () => ({
      manual: store.manual,
      scheduled,
      auto: store.auto ? [store.auto] : [],
    }),
    [store, scheduled],
  );

  const loadStore = useCallback(async () => {
    try {
      setStore({ ...(await snapshotUtils.getStore()) });
      setLoadError(false);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStore();
    return initSnapshotStorageListener(loadStore);
  }, [loadStore]);

  useEffect(() => {
    let active = true;
    let updated = false;
    const unwatch = initScheduledSnapshotStorageListener(records => {
      updated = true;
      setScheduled(records);
      setScheduledLoadError(false);
    });
    snapshotUtils
      .getScheduled()
      .then(records => {
        if (active && !updated) setScheduled(records);
      })
      .catch(() => {
        if (active) setScheduledLoadError(true);
      });
    return () => {
      active = false;
      unwatch();
    };
  }, []);

  useEffect(() => {
    if (!detailRecord) return;

    const records = recordsBySource[detailRecord.source];
    const record =
      detailRecord.source === 'auto'
        ? records[0]
        : records.find(item => item.id === detailRecord.id);

    if (!record) {
      setDetailRecord(undefined);
    } else if (record !== detailRecord) setDetailRecord(record);
  }, [recordsBySource, detailRecord]);

  const loadScheduled = useCallback(async () => {
    try {
      setScheduled(await snapshotUtils.getScheduled());
      setScheduledLoadError(false);
    } catch {
      setScheduledLoadError(true);
    }
  }, []);
  const retryLoad = () => Promise.all([loadStore(), loadScheduled()]);

  const createSnapshot = useCallback(async () => {
    try {
      const result = await saveOpenedTabsAsSnapshot('manualSave');
      if (result?.saved) $message.success($fmt('snapshots.created'));
    } catch {
      $message.error(
        $fmt({ id: 'common.actionFailed', values: { action: $fmt('snapshots.create') } }),
      );
    }
  }, [$fmt, $message]);

  const restore = useCallback(
    async (record: ListedSnapshot, mode: 'newWindow' | 'replaceCurrent') => {
      const execute = async () => {
        const action = $fmt('home.restoreSnapshot');
        try {
          const result = await requestSnapshotAction({
            action: 'restore',
            id: record.id,
            source: record.source,
            mode,
          });
          if (result.status === 'success') {
            $message.success($fmt({ id: 'common.actionSuccess', values: { action } }));
            return;
          }
          if (result.status === 'partial') {
            $message.warning($fmt('snapshots.restorePartial'));
            return;
          }
        } catch (error) {
          console.warn('Unable to request snapshot restore', error);
        }
        $message.error($fmt({ id: 'common.actionFailed', values: { action } }));
      };
      if (mode === 'replaceCurrent') {
        modal.confirm({
          title: $fmt('common.confirmReminder'),
          content: $fmt('snapshots.restoreCurrentConfirm'),
          onOk: execute,
        });
      } else {
        await execute();
      }
    },
    [$fmt, $message, modal],
  );

  const remove = useCallback(
    (record: SnapshotRecord) => {
      modal.confirm({
        title: $fmt('common.confirmReminder'),
        content: $fmt('snapshots.deleteConfirm'),
        onOk: async () => {
          try {
            await snapshotUtils.remove(record.id, record.source);
          } catch (error) {
            $message.error(
              $fmt({
                id: 'common.actionFailed',
                values: { action: $fmt('common.delete') },
              }),
            );
            throw error;
          }
        },
      });
    },
    [$fmt, $message, modal],
  );

  const rename = useCallback(
    async (record: SnapshotRecord, newName: string) => {
      const normalized = newName.trim();
      if (!normalized || normalized === record.name) return;
      try {
        await snapshotUtils.update({ ...record, name: normalized });
      } catch (error) {
        $message.error(
          $fmt({ id: 'common.actionFailed', values: { action: $fmt('common.save') } }),
        );
        throw error;
      }
    },
    [$fmt, $message],
  );

  const renderRecord = (record: ListedSnapshot) => {
    const stats = getStats(record);
    const restoreItems: MenuProps['items'] = [
      {
        key: 'newWindow',
        label: $fmt('snapshots.restoreNewWindow'),
        onClick: () => restore(record, 'newWindow'),
      },
      {
        key: 'replaceCurrent',
        label: $fmt('snapshots.restoreCurrentWindow'),
        danger: true,
        onClick: () => restore(record, 'replaceCurrent'),
      },
    ];
    return (
      <article className="snapshot-record snapshot-card" key={record.id}>
        <div className="snapshot-record-top snapshot-card-top">
          <div className="snapshot-name">
            <span className="snapshot-record-icon snapshot-mark" aria-hidden="true">
              <WorkbenchIcon name={record.source === 'scheduled' ? 'clock' : 'camera'} />
            </span>
            <div className="snapshot-heading">
              <h3 title={record.name}>
                {record.source === 'manual' ? (
                  <EditInput
                    value={record.name}
                    fontSize={16}
                    height={24}
                    maxLength={80}
                    onValueChange={value => rename(record, value || '')}
                  />
                ) : (
                  record.name
                )}
              </h3>
              <p className="snapshot-time">
                {record.source === 'scheduled' ? record.createdAt : record.updatedAt}
              </p>
            </div>
          </div>
          <Space className="snapshot-actions">
            <Button
              className="button secondary"
              autoInsertSpace={false}
              onClick={() => setDetailRecord(record)}
            >
              {$fmt('common.view')}
            </Button>
            <Dropdown menu={{ items: restoreItems }}>
              <Button className="button secondary" autoInsertSpace={false}>
                {$fmt('home.restoreSnapshot')} <DownOutlined />
              </Button>
            </Dropdown>
            {record.source === 'manual' && (
              <Dropdown
                trigger={['click']}
                menu={{
                  items: [
                    {
                      key: 'delete',
                      label: $fmt('common.delete'),
                      danger: true,
                      icon: <DeleteOutlined />,
                      onClick: () => remove(record),
                    },
                  ],
                }}
              >
                <Button
                  type="text"
                  className="snapshot-more icon-btn"
                  aria-label={$fmt('common.more')}
                  icon={<WorkbenchIcon name="more" />}
                />
              </Dropdown>
            )}
          </Space>
        </div>
        <div className="snapshot-meta">
          <span>{$fmt({ id: 'snapshots.stats', values: stats })}</span>
          <div className="snapshot-mini-icons">
            {record.items
              .flatMap(item => (item.type === 'group' ? item.tabs : [item]))
              .slice(0, 6)
              .map(tab => (
                <Favicon
                  key={tab.id}
                  pageUrl={tab.url}
                  favIconUrl={tab.favIconUrl}
                  size={20}
                />
              ))}
          </div>
        </div>
      </article>
    );
  };

  const searchTerm = query.trim().toLocaleLowerCase();
  const matches = (record: ListedSnapshot) =>
    !searchTerm ||
    [
      record.name,
      ...record.items.flatMap(item =>
        item.type === 'group'
          ? [item.title, ...item.tabs.flatMap(tab => [tab.title, tab.url])]
          : [item.title, item.url],
      ),
    ]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase()
      .includes(searchTerm);
  const records = recordsBySource[module].filter(matches);
  const sidebarItems = [
    {
      key: 'manual',
      icon: <WorkbenchIcon name="camera" />,
      label: $fmt('snapshots.manual'),
    },
    {
      key: 'scheduled',
      icon: <WorkbenchIcon name="clock" />,
      label: $fmt('snapshots.scheduled'),
    },
    {
      key: 'auto',
      icon: <WorkbenchIcon name="sync" />,
      label: $fmt('snapshots.auto'),
    },
  ].map(item => ({
    ...item,
    count: recordsBySource[item.key as ListedSnapshot['source']].filter(matches).length,
  }));
  const summary = (
    <div className="snapshot-summary">
      <span>
        <strong>{records.length}</strong> {$fmt('snapshots.title')}
      </span>
      <span>
        {$fmt({
          id: 'workspace.tabCount',
          values: { count: records.reduce((n, record) => n + getStats(record).tabs, 0) },
        })}
      </span>
      {module === 'manual' && (
        <span className="snapshot-limit">{$fmt('snapshots.tip.list')}</span>
      )}
    </div>
  );
  return (
    <StyledCollectionLayout
      data-sidebar-collapsed={sidebarCollapsed}
      id="admin-workspace"
      className={`workspace admin-workspace snapshot-page${sidebarCollapsed ? ' sidebar-collapsed' : ' sidebar-open'}`}
    >
      {contextHolder}
      <aside className="sidebar admin-sidebar collection-sidebar">
        <div className="sidebar-top">
          <h2 className="collection-sidebar-title sidebar-caption">
            <WorkbenchIcon name="camera" />
            {$fmt('snapshots.title')}
          </h2>
        </div>
        <Input
          className="collection-sidebar-search sidebar-search search-field admin-sidebar-search"
          prefix={<WorkbenchIcon name="search" />}
          value={query}
          onChange={event => setQuery(event.target.value)}
          allowClear
          aria-label={$fmt('workspace.snapshotSearch')}
          placeholder={$fmt('workspace.snapshotSearch')}
        />
        <WorkbenchSidebarNav
          selectedKey={module}
          items={sidebarItems}
          onSelect={key => {
            setModule(key as ListedSnapshot['source']);
            navigatePage('/snapshots?module=' + key);
          }}
        />
      </aside>
      <div className="collection-body main admin-main">
        <StyledSnapshotContent className="collection-body-inner main-inner admin-inner">
          <header className="collection-page-header page-heading admin-heading">
            <WorkbenchPageTitle>
              <h1 className="collection-page-title">{$fmt('snapshots.title')}</h1>
            </WorkbenchPageTitle>
            {module === 'manual' && (
              <Button
                type="primary"
                icon={<WorkbenchIcon name="camera" />}
                loading={loading}
                onClick={createSnapshot}
              >
                {$fmt('snapshots.create')}
              </Button>
            )}
          </header>
          {(loadError || scheduledLoadError) && (
            <Alert
              type="error"
              showIcon
              message={$fmt({
                id: 'common.actionFailed',
                values: { action: $fmt('common.view') },
              })}
              action={<Button onClick={retryLoad}>{$fmt('common.view')}</Button>}
            />
          )}
          {module === 'manual' ? (
            summary
          ) : (
            <section className="snapshot-overview">
              <div className="snapshot-context">
                <div>
                  <h2>{$fmt(`snapshots.${module}`)}</h2>
                  <p>
                    {$fmt(
                      module === 'scheduled'
                        ? 'workspace.scheduledDescription'
                        : 'workspace.autoSnapshotDescription',
                    )}
                  </p>
                </div>
                <Button onClick={() => navigatePage('/settings?module=snapshot')}>
                  {$fmt('workspace.snapshotSettings')}
                </Button>
              </div>
              {summary}
            </section>
          )}
          <div className="snapshot-list">
            {records.length ? (
              records.map(renderRecord)
            ) : (
              <WorkbenchEmpty
                description={$fmt(
                  module === 'auto' ? 'snapshots.autoEmpty' : 'snapshots.empty',
                )}
              />
            )}
          </div>
        </StyledSnapshotContent>
      </div>
      <Button
        className="collection-sidebar-toggle mobile-groups icon-btn"
        type="text"
        icon={<MenuOutlined />}
        aria-label={$fmt('common.sidebar')}
        aria-expanded={!sidebarCollapsed}
        onClick={() => setSidebarCollapsed(value => !value)}
      />
      <StyledSnapshotDrawer
        id="details-drawer"
        className="snapshot-details-drawer"
        classNames={{ header: 'drawer-heading', body: 'drawer-content' }}
        title={
          <div className="snapshot-drawer-title">
            <span className="snapshot-drawer-eyebrow eyebrow">
              {$fmt('snapshots.details')}
            </span>
            <h2 title={detailRecord?.name}>{detailRecord?.name}</h2>
          </div>
        }
        extra={
          <Button
            type="text"
            className="snapshot-drawer-close"
            icon={<CloseOutlined />}
            aria-label={$fmt('common.close')}
            onClick={() => setDetailRecord(undefined)}
            autoFocus
          />
        }
        closable={false}
        width={580}
        styles={{ wrapper: { maxWidth: '100vw' } }}
        open={!!detailRecord}
        destroyOnClose
        onClose={() => setDetailRecord(undefined)}
      >
        {detailRecord && (
          <>
            <section className="snapshot-detail-notice admin-notice">
              <WorkbenchIcon name="camera" />
              <div>
                <strong>
                  {$fmt({
                    id: 'workspace.tabCount',
                    values: { count: getStats(detailRecord).tabs },
                  })}
                </strong>
                <p>
                  {detailRecord.source === 'scheduled'
                    ? detailRecord.createdAt
                    : detailRecord.updatedAt}{' '}
                  · {$fmt(`snapshots.${detailRecord.source}`)}
                  {detailRecord.source === 'scheduled' && (
                    <>
                      {' '}
                      ·{' '}
                      {$fmt({
                        id: 'snapshots.windowId',
                        values: { id: detailRecord.windowId },
                      })}
                    </>
                  )}
                </p>
              </div>
            </section>
            <SnapshotDetails record={detailRecord} />
          </>
        )}
      </StyledSnapshotDrawer>
    </StyledCollectionLayout>
  );
}
