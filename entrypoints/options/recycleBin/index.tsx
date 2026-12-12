import { useState, useEffect, useCallback, useMemo, useContext, useRef } from 'react';
import { Button, Modal, Alert, Input, Checkbox, Select } from 'antd';
import { MenuOutlined } from '@ant-design/icons';
import { GlobalContext, useIntlUtls } from '~/entrypoints/common/hooks/global';
import type { TagItem, GroupItem, TabItem } from '~/entrypoints/types';
import { recycleUtils, initRecycleStorageListener } from '~/entrypoints/common/storage';
import { openNewTab } from '~/entrypoints/common/tabs';
import Favicon from '~/entrypoints/common/components/Favicon';
import WorkbenchEmpty from '../components/WorkbenchEmpty';
import WorkbenchSidebarNav from '../components/WorkbenchSidebarNav';
import { useWorkbenchNavigation } from '~/entrypoints/common/components/WorkbenchNavigation';
import WorkbenchIcon from '../components/WorkbenchIcon';
import WorkbenchPageTitle from '../components/WorkbenchPageTitle';
import { StyledCollectionLayout } from '../components/CollectionPage.styled';
import { StyledRecycleBinWrapper } from './index.styled';

type RecycleRecord = { tag: TagItem; group: GroupItem; tab?: TabItem; key: string };

export default function RecycleBin() {
  const { $fmt } = useIntlUtls();
  const { navigate: navigatePage } = useWorkbenchNavigation();
  const { $message } = useContext(GlobalContext);
  const [modal, modalContext] = Modal.useModal();
  const [tagList, setTagList] = useState<TagItem[]>([]);
  const [section, setSection] = useState(() => {
    const value = new URLSearchParams(window.location.hash.split('?')[1]).get('module');
    return value === 'groups' || value === 'tabs' ? value : 'all';
  });
  const changeSection = (key: string) => {
    setSection(key);
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    params.set('module', key);
    navigatePage('/recycle?' + params);
  };
  useEffect(() => {
    const read = () => {
      const value = new URLSearchParams(window.location.hash.split('?')[1]).get('module');
      setSection(value === 'groups' || value === 'tabs' ? value : 'all');
    };
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => window.innerWidth < 760);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    try {
      setTagList((await recycleUtils.getTagList()) || []);
      setError(false);
    } catch {
      setError(true);
    }
  }, []);
  useEffect(() => {
    load();
    return initRecycleStorageListener(load);
  }, [load]);
  useEffect(() => setSelected([]), [section, category, query]);
  const records = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return tagList
      .filter(tag => category === 'all' || tag.tagId === category)
      .flatMap(tag =>
        tag.groupList.flatMap(group => {
          const entries: RecycleRecord[] =
            section === 'tabs'
              ? group.tabList.map(tab => ({
                  tag,
                  group,
                  tab,
                  key: JSON.stringify([tag.tagId, group.groupId, tab.tabId]),
                }))
              : [{ tag, group, key: JSON.stringify([tag.tagId, group.groupId]) }];
          return entries.filter(
            record =>
              !term ||
              [
                tag.tagName,
                group.groupName,
                ...(record.tab
                  ? [record.tab.title, record.tab.url]
                  : group.tabList.flatMap(tab => [tab.title, tab.url])),
              ]
                .filter(Boolean)
                .join(' ')
                .toLocaleLowerCase()
                .includes(term),
          );
        }),
      );
  }, [tagList, section, category, query]);
  const selectedRecords = records.filter(record => selected.includes(record.key));
  const act = async (action: 'recover' | 'delete', targets: RecycleRecord[]) => {
    if (!targets.length || busyRef.current) return;
    const confirmed = await modal.confirm({
      title: $fmt(action === 'recover' ? 'home.recoverTitle' : 'home.removeTitle'),
      content: (
        <>
          <p>
            {$fmt({ id: 'workspace.recordCount', values: { count: targets.length } })}
          </p>
          <p>{$fmt(action === 'recover' ? 'home.recoverAllDesc' : 'home.clearDesc')}</p>
        </>
      ),
      okText: $fmt(
        action === 'recover' ? 'home.tag.recover' : 'workspace.permanentDelete',
      ),
      okButtonProps: { danger: action === 'delete' },
    });
    if (!confirmed || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      // 同次选择按原分类/组聚合，部分恢复只移走所选 tabId。
      const operations = new Map<string, { record: RecycleRecord; tabIds: string[] }>();
      targets.forEach(record => {
        const key = JSON.stringify([record.tag.tagId, record.group.groupId]);
        const operation = operations.get(key) || { record, tabIds: [] };
        if (record.tab) operation.tabIds.push(record.tab.tabId);
        operations.set(key, operation);
      });
      for (const { record, tabIds } of operations.values()) {
        if (action === 'recover') {
          if (record.tab)
            await recycleUtils.recoverTabs(
              record.tag.tagId,
              record.group.groupId,
              tabIds,
            );
          else await recycleUtils.recoverTabGroups(record.tag, [record.group]);
        } else if (record.tab)
          await recycleUtils.removeRecycledTabs(
            record.tag.tagId,
            record.group.groupId,
            tabIds,
          );
        else await recycleUtils.removeTabGroup(record.tag.tagId, record.group.groupId);
      }
      setSelected([]);
      $message.success(
        $fmt({
          id: 'common.actionSuccess',
          values: {
            action: $fmt(action === 'recover' ? 'home.tag.recover' : 'common.delete'),
          },
        }),
      );
    } catch {
      $message.error(
        $fmt({
          id: 'common.actionFailed',
          values: {
            action: $fmt(action === 'recover' ? 'home.tag.recover' : 'common.delete'),
          },
        }),
      );
    } finally {
      await load();
      busyRef.current = false;
      setBusy(false);
    }
  };
  const selectRecord = (record: RecycleRecord, checked: boolean) =>
    setSelected(keys =>
      checked ? [...keys, record.key] : keys.filter(key => key !== record.key),
    );
  const actions = (targets: RecycleRecord[], batch = false) => (
    <div className="recycle-actions button-row">
      <Button
        className="button secondary"
        autoInsertSpace={false}
        loading={busy}
        disabled={!targets.length}
        onClick={() => act('recover', targets)}
      >
        {$fmt(
          batch
            ? selectedRecords.length
              ? 'workspace.recoverSelected'
              : 'home.recoverAll'
            : 'home.tag.recover',
        )}
      </Button>
      <Button
        className="button danger"
        autoInsertSpace={false}
        danger
        disabled={busy || !targets.length}
        onClick={() => act('delete', targets)}
      >
        {$fmt(
          batch
            ? selectedRecords.length
              ? 'workspace.deleteSelected'
              : 'home.clearAll'
            : 'workspace.permanentDelete',
        )}
      </Button>
    </div>
  );
  return (
    <StyledCollectionLayout
      data-sidebar-collapsed={sidebarCollapsed}
      id="admin-workspace"
      className={`workspace admin-workspace recycle-bin-page${sidebarCollapsed ? ' sidebar-collapsed' : ' sidebar-open'}`}
    >
      {modalContext}
      <aside className="sidebar admin-sidebar collection-sidebar">
        <div className="sidebar-top">
          <h2 className="collection-sidebar-title sidebar-caption">
            <WorkbenchIcon name="trash" />
            {$fmt('workspace.removedContent')}
          </h2>
        </div>
        <Input
          className="collection-sidebar-search sidebar-search search-field admin-sidebar-search"
          prefix={<WorkbenchIcon name="search" />}
          value={query}
          onChange={event => setQuery(event.target.value)}
          allowClear
          placeholder={$fmt('workspace.recycleSearch')}
          aria-label={$fmt('workspace.recycleSearch')}
        />
        <WorkbenchSidebarNav
          selectedKey={section}
          onSelect={changeSection}
          items={[
            {
              key: 'all',
              icon: <WorkbenchIcon name="trash" />,
              label: $fmt('workspace.allContent'),
            },
            {
              key: 'groups',
              icon: <WorkbenchIcon name="folder" />,
              label: $fmt('home.tabGroup'),
            },
            {
              key: 'tabs',
              icon: <WorkbenchIcon name="globe" />,
              label: $fmt('home.tab'),
            },
          ]}
        />
        <Select
          className="recycle-category-filter"
          aria-label={$fmt('home.tag')}
          value={category}
          onChange={setCategory}
          options={[
            { value: 'all', label: $fmt('workspace.allContent') },
            ...tagList.map(tag => ({
              value: tag.tagId,
              label: tag.static ? $fmt('home.stagingArea') : tag.tagName,
            })),
          ]}
        />
      </aside>
      <div className="collection-body main admin-main">
        <StyledRecycleBinWrapper className="collection-body-inner main-inner admin-inner">
          <header className="collection-page-header page-heading admin-heading">
            <WorkbenchPageTitle>
              <h1 className="collection-page-title">{$fmt('common.recycleBin')}</h1>
            </WorkbenchPageTitle>
          </header>
          {error && (
            <Alert
              type="error"
              showIcon
              message={$fmt({
                id: 'common.actionFailed',
                values: { action: $fmt('common.view') },
              })}
              action={<Button onClick={load}>{$fmt('common.view')}</Button>}
            />
          )}
          <div className="recycle-toolbar">
            <div className="recycle-selection">
              <Checkbox
                checked={!!records.length && selectedRecords.length === records.length}
                indeterminate={
                  !!selectedRecords.length && selectedRecords.length !== records.length
                }
                onChange={event =>
                  setSelected(
                    event.target.checked ? records.map(record => record.key) : [],
                  )
                }
                disabled={busy}
                aria-label={$fmt('workspace.panelSelectAll')}
              />
              <span>
                {$fmt({ id: 'workspace.recordCount', values: { count: records.length } })}
              </span>
            </div>
            {actions(selectedRecords.length ? selectedRecords : records, true)}
          </div>
          <div className="recycle-record-list">
            {records.length ? (
              records.map(record => (
                <article className="recycle-record recycle-group" key={record.key}>
                  <div className="recycle-record-heading recycle-group-heading">
                    <div className="recycle-leading">
                      <Checkbox
                        checked={selected.includes(record.key)}
                        onChange={event => selectRecord(record, event.target.checked)}
                        disabled={busy}
                        aria-label={
                          record.tab?.title ||
                          record.group.groupName ||
                          $fmt('common.unnamed')
                        }
                      />
                      {record.tab ? (
                        <Favicon
                          pageUrl={record.tab.url || ''}
                          favIconUrl={record.tab.favIconUrl}
                          size={20}
                        />
                      ) : (
                        <WorkbenchIcon name="folder" />
                      )}
                    </div>
                    <div className="recycle-record-copy">
                      <h3 title={record.tab?.title || record.group.groupName}>
                        {record.tab
                          ? record.tab.title || record.tab.url
                          : record.group.groupName || $fmt('common.unnamed')}
                      </h3>
                      <p title={record.tag.tagName}>
                        {record.tag.static
                          ? $fmt('home.stagingArea')
                          : record.tag.tagName}
                        {record.tab && ` / ${record.group.groupName}`} ·{' '}
                        {record.group.createTime}
                      </p>
                    </div>
                    {actions([record])}
                  </div>
                  {!record.tab && (
                    <div className="recycle-record-tabs recycle-group-tabs">
                      {record.group.tabList.map(tab => (
                        <div className="recycle-tab" key={tab.tabId}>
                          <Favicon
                            pageUrl={tab.url || ''}
                            favIconUrl={tab.favIconUrl}
                            size={20}
                          />
                          <button
                            type="button"
                            title={tab.url}
                            onClick={() => openNewTab(tab.url)}
                          >
                            {tab.title || tab.url}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {record.tab && (
                    <div className="recycle-record-tabs recycle-group-tabs">
                      <button
                        type="button"
                        className="recycle-url"
                        title={record.tab.url}
                        onClick={() => openNewTab(record.tab!.url)}
                      >
                        {record.tab.url}
                      </button>
                    </div>
                  )}
                </article>
              ))
            ) : (
              <WorkbenchEmpty description={$fmt('home.emptyTip')} />
            )}
          </div>
          <p className="recycle-retention-note">{$fmt('recycleBin.tip.autoClear')}</p>
        </StyledRecycleBinWrapper>
      </div>
      <Button
        className="collection-sidebar-toggle mobile-groups icon-btn"
        type="text"
        icon={<MenuOutlined />}
        aria-label={$fmt('common.sidebar')}
        aria-expanded={!sidebarCollapsed}
        onClick={() => setSidebarCollapsed(value => !value)}
      />
    </StyledCollectionLayout>
  );
}
