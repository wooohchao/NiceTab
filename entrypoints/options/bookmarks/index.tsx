import { useContext, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Empty,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Spin,
  Tag,
  Tree,
} from 'antd';
import {
  FileOutlined,
  PlusOutlined,
  LockOutlined,
  UnlockOutlined,
} from '@ant-design/icons';
import ActionDropdown from '~/entrypoints/common/components/ActionDropdown';
import Favicon from '~/entrypoints/common/components/Favicon';
import DndComponent, {
  type DragData,
} from '~/entrypoints/common/components/DndComponent';
import { GlobalContext, useIntlUtls } from '~/entrypoints/common/hooks/global';
import { type LocaleKeys } from '~/entrypoints/common/locale';
import {
  openModeItems,
  useOpenSavedTabs,
} from '~/entrypoints/common/components/OpenModeMenu';
import type { OpenMode } from '~/entrypoints/common/openUtils';
import {
  bookmarkPath,
  canEditBookmark,
  canMoveBookmark,
  isBookmarkLocked,
  setBookmarkFolderLocked,
  setBookmarkFolderStarred,
  createBookmark,
  descendantCount,
  moveBookmark,
  removeBookmark,
  reorderBookmark,
  reorderBookmarkFolder,
  searchBookmarks,
  updateBookmark,
  validBookmarkUrl,
  type BookmarkNode,
} from './bookmarkUtils';
import useBookmarks from './useBookmarks';
import { BookmarksLayout } from './Bookmarks.styled';
import ViewSwitcher from '../components/ViewSwitcher';
import SidebarToggle, { SidebarStatus } from '../components/SidebarToggle';
import GroupHeading from '../components/GroupHeading';
import WorkbenchIcon from '../components/WorkbenchIcon';
import CardDropGrid from '../components/CardDropGrid';
import WorkbenchPageTitle from '../components/WorkbenchPageTitle';
import type { InputRef } from 'antd';

type FolderTreeItem = { key: string; title: React.ReactNode; children: FolderTreeItem[] };

const bookmarkDndKey = Symbol('bookmark-card');
type BookmarkDragData = DragData & { id?: string };

type EditorState = { mode: 'bookmark' | 'folder'; node?: BookmarkNode };

export default function BookmarksPage() {
  const { $fmt } = useIntlUtls();
  const openSaved = useOpenSavedTabs();
  const [collapsedFolders, setCollapsedFolders] = useState<Set<string>>(new Set());
  const { version } = useContext(GlobalContext);
  const { model, authorized, loading, error, reload, enable } = useBookmarks();
  const [folderId, setFolderId] = useState('');
  const [folderQuery, setFolderQuery] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [alphabetical, setAlphabetical] = useState(false);
  const searchRef = useRef<InputRef>(null);
  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'k' &&
        !event.isComposing
      ) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', focusSearch);
    return () => document.removeEventListener('keydown', focusSearch);
  }, []);
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [moveNode, setMoveNode] = useState<BookmarkNode | null>(null);
  const [moveTarget, setMoveTarget] = useState<string>();
  const [mutationError, setMutationError] = useState('');
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [form] = Form.useForm<{ title: string; url: string }>();
  const [modal, modalContext] = Modal.useModal();
  const current = model?.nodes.get(folderId) || model?.roots[0];
  const searching = !!query.trim();
  const unsortedItems = model
    ? searching
      ? searchBookmarks(model, query)
      : [...model.nodes.values()].filter(
          node =>
            node.url &&
            bookmarkPath(model, node.id).some(parent => parent.id === current?.id),
        )
    : [];
  const items = alphabetical
    ? [...unsortedItems].sort((a, b) => a.title.localeCompare(b.title))
    : unsortedItems;
  const path = model && current ? bookmarkPath(model, current.id) : [];
  const bookmarkGroups = [
    ...new Set(items.filter(node => node.url).map(node => node.parentId)),
  ].map(parentId => ({
    folder: model?.nodes.get(parentId || ''),
    items: items.filter(node => node.url && node.parentId === parentId),
  }));
  if (!searching && !bookmarkGroups.length && current)
    bookmarkGroups.push({ folder: current, items: [] });
  const folders = model ? [...model.nodes.values()].filter(node => !node.url) : [];
  const canCreate =
    !!current &&
    !!model &&
    !model.readOnly.has(current.id) &&
    !isBookmarkLocked(model, current.id);
  const navigate = (id: string) => {
    setFolderId(id);
    setQuery('');
  };
  const formatError = (value: string) =>
    value.startsWith('bookmarks.')
      ? $fmt(value as LocaleKeys)
      : $fmt({ id: 'bookmarks.failed', values: { reason: value } });
  const act = async (operation: () => Promise<unknown>) => {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(true);
    setMutationError('');
    try {
      await operation();
      await reload();
      return true;
    } catch (e) {
      setMutationError(e instanceof Error ? e.message : String(e));
      await reload();
      return false;
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };
  const edit = (mode: EditorState['mode'], node?: BookmarkNode) => {
    form.setFieldsValue({ title: node?.title || '', url: node?.url || '' });
    setEditor({ mode, node });
  };
  const save = async () => {
    const values = await form.validateFields().catch(() => null);
    if (!values || !editor || !current) return;
    const title = values.title ?? '';
    const url = editor.mode === 'bookmark' ? values.url.trim() : undefined;
    const saved = await act(() =>
      editor.node
        ? updateBookmark(editor.node.id, title, url)
        : createBookmark(current.id, title, url),
    );
    if (saved) setEditor(null);
  };
  const confirmDelete = (node: BookmarkNode) => {
    const count = descendantCount(node);
    modal.confirm({
      title: $fmt('bookmarks.delete'),
      content: $fmt({
        id: count ? 'bookmarks.deleteFolderConfirm' : 'bookmarks.deleteConfirm',
        values: { title: node.title, count },
      }),
      okText: $fmt('bookmarks.delete'),
      cancelText: $fmt('bookmarks.cancel'),
      okButtonProps: { danger: true },
      onOk: async () => {
        if (!(await act(() => removeBookmark(node.id, count))))
          throw new Error('delete failed');
      },
    });
  };
  const folderLabel = (node: BookmarkNode) => {
    const title = node.title || $fmt('bookmarks.untitled');
    return node.folderType === 'bookmarks-bar'
      ? `${title} · ${$fmt(node.syncing ? 'bookmarks.account' : 'bookmarks.local')}`
      : title;
  };
  const folderControls = (node: BookmarkNode) => {
    if (!model) return {};
    const inherited = bookmarkPath(model, node.id)
      .slice(0, -1)
      .some(parent => model.ownLocks.has(parent.id));
    const locked = inherited || model.ownLocks.has(node.id);
    const starred = model.starred.has(node.id);
    return {
      status: (
        <SidebarStatus
          icon={node.folderType === 'bookmarks-bar' ? 'inbox' : 'folder'}
          locked={locked}
          starred={starred}
        />
      ),
      shortcuts: (
        <span className="group-shortcuts">
          <SidebarToggle
            kind="lock"
            name={folderLabel(node)}
            active={locked}
            label={$fmt(locked ? 'bookmarks.unlockFolder' : 'bookmarks.lockFolder')}
            disabled={busy || inherited || model.readOnly.has(node.id)}
            onToggle={() => act(() => setBookmarkFolderLocked(node.id, !locked))}
          />
          <SidebarToggle
            kind="star"
            name={folderLabel(node)}
            active={starred}
            label={$fmt(starred ? 'bookmarks.unstarFolder' : 'bookmarks.starFolder')}
            disabled={busy}
            onToggle={() => act(() => setBookmarkFolderStarred(node.id, !starred))}
          />
        </span>
      ),
    };
  };
  const treeData = (nodes: BookmarkNode[]): FolderTreeItem[] =>
    nodes
      .filter(node => !node.url)
      .map<FolderTreeItem | null>(node => {
        const children = treeData(node.children || []);
        const label = folderLabel(node);
        if (
          folderQuery &&
          !label.toLowerCase().includes(folderQuery.toLowerCase()) &&
          !children.length
        )
          return null;
        const count = model
          ? [...model.nodes.values()].filter(
              item =>
                item.url &&
                bookmarkPath(model, item.id).some(parent => parent.id === node.id),
            ).length
          : 0;
        const { status, shortcuts } = folderControls(node);
        return {
          key: node.id,
          title: (
            <span className="folder-tree-title">
              {status}
              <span title={label}>{label}</span>
              <small>{count || '—'}</small>
              {shortcuts}
            </span>
          ),
          children,
        };
      })
      .filter((node): node is FolderTreeItem => !!node);

  const openNodes = (nodes: BookmarkNode[], mode: OpenMode = 'current') =>
    openSaved(
      nodes
        .filter(node => node.url)
        .map((node, index) => ({ id: node.id, url: node.url, active: index === 0 })),
      mode,
    );

  const nodeMenuItems = (node: BookmarkNode) => {
    if (!model) return [];
    const editable = canEditBookmark(model, node);
    const siblings = model.nodes.get(node.parentId || '')?.children || [];
    const index = siblings.findIndex(item => item.id === node.id);
    return [
      ...(!node.url
        ? [
            {
              key: 'lock',
              label: $fmt(
                model.ownLocks?.has(node.id)
                  ? 'bookmarks.unlockFolder'
                  : 'bookmarks.lockFolder',
              ),
              icon: model.ownLocks?.has(node.id) ? <UnlockOutlined /> : <LockOutlined />,
              disabled:
                model.readOnly.has(node.id) ||
                bookmarkPath(model, node.id)
                  .slice(0, -1)
                  .some(parent => model.ownLocks?.has(parent.id)),
              onClick: () =>
                act(() =>
                  setBookmarkFolderLocked(node.id, !model.ownLocks?.has(node.id)),
                ),
            },
          ]
        : []),
      ...(!node.url
        ? [
            {
              key: 'open',
              label: $fmt(node.url ? 'bookmarks.open' : 'bookmarks.enterFolder'),
              icon: node.url ? <FileOutlined /> : <WorkbenchIcon name="folder" />,
              onClick: () => navigate(node.id),
            },
          ]
        : openModeItems($fmt, mode => openNodes([node], mode))),
      {
        key: 'edit',
        icon: <WorkbenchIcon name="edit" />,
        label: $fmt('bookmarks.edit'),
        disabled: !editable,
        onClick: () => edit(node.url ? 'bookmark' : 'folder', node),
      },
      {
        key: 'move',
        icon: <WorkbenchIcon name="import" />,
        label: $fmt('bookmarks.move'),
        disabled: !editable,
        onClick: () => {
          setMoveNode(node);
          setMoveTarget(node.parentId);
        },
      },
      {
        key: 'up',
        label: $fmt('bookmarks.up'),
        disabled: !editable || index <= 0,
        onClick: () => act(() => reorderBookmark(node.id, -1)),
      },
      {
        key: 'down',
        label: $fmt('bookmarks.down'),
        disabled: !editable || index < 0 || index >= siblings.length - 1,
        onClick: () => act(() => reorderBookmark(node.id, 1)),
      },
      {
        key: 'delete',
        icon: <WorkbenchIcon name="trash" />,
        label: $fmt('bookmarks.delete'),
        danger: true,
        disabled: !editable,
        onClick: () => confirmDelete(node),
      },
    ];
  };

  const renderNode = (node: BookmarkNode) => {
    if (!model) return null;

    const editable = canEditBookmark(model, node);
    const title = node.title || node.url || $fmt('bookmarks.untitled');
    const card = (
      <div
        className={`bookmark-row ${node.url ? 'bookmark-card' : 'bookmark-folder'}${searching ? ' bookmark-search-result' : ''}`}
        key={node.id}
        onClick={event => {
          if (
            event.defaultPrevented ||
            !event.currentTarget.contains(event.target as Node) ||
            (event.target as Element).closest('button, input, label, a')
          )
            return;
          if (node.url) openNodes([node]);
          else navigate(node.id);
        }}
      >
        <button
          type="button"
          className={
            node.url ? 'bookmark-link card-main' : 'bookmark-link folder-open-button'
          }
          title={node.url || title}
          onClick={() => (node.url ? openNodes([node]) : navigate(node.id))}
        >
          {node.url ? (
            <Favicon pageUrl={node.url} size={32} backdrop />
          ) : (
            <span className="folder-tile-icon">
              <WorkbenchIcon
                name="folder"
                className="bookmark-folder-icon"
                width={24}
                height={24}
              />
            </span>
          )}
          <span className="bookmark-text site-copy">
            <strong className={node.url ? 'site-name' : 'folder-card-name'} title={title}>
              {title}
            </strong>
            <small
              title={node.url || title}
              className={
                searching
                  ? 'bookmark-parent-path site-domain'
                  : node.url
                    ? 'bookmark-url site-domain'
                    : 'bookmark-folder-count folder-card-caption'
              }
            >
              {searching
                ? `${bookmarkPath(model, node.id)
                    .slice(0, -1)
                    .map(parent => folderLabel(parent))
                    .join(' / ')}${node.url ? ` · ${node.url}` : ''}`
                : node.url ||
                  $fmt({
                    id: 'bookmarks.itemCount',
                    values: { count: node.children?.length || 0 },
                  })}
            </small>
          </span>
        </button>
        {!editable && (
          <Tag>
            {$fmt(
              isBookmarkLocked(model, node.id)
                ? 'bookmarks.locked'
                : 'bookmarks.readOnlyLabel',
            )}
          </Tag>
        )}
        <ActionDropdown
          label={$fmt({ id: 'bookmarks.more', values: { title } })}
          disabled={busy}
          className="icon-btn bookmark-more"
          items={nodeMenuItems(node)}
        >
          <WorkbenchIcon name="more" />
        </ActionDropdown>
      </div>
    );
    if (!node.url) return card;
    return (
      <DndComponent<BookmarkDragData>
        key={node.id}
        dndKey={bookmarkDndKey}
        data={{
          id: node.id,
          groupId: node.parentId,
          index: node.index || 0,
          dndKey: bookmarkDndKey,
        }}
        mainField="id"
        canDrag={!busy && editable}
        cardPreview
      >
        {card}
      </DndComponent>
    );
  };
  const totalLinks = model
    ? [...model.nodes.values()].filter(node => !!node.url).length
    : 0;
  return (
    <BookmarksLayout
      className={`workspace bookmarks-workspace ${mobileSidebarOpen ? 'sidebar-open' : ''}`}
      id="bookmark-workspace"
      aria-label={$fmt('bookmarks.title')}
    >
      {modalContext}
      <div className="bookmarks-react-container">
        <nav
          className="sidebar bookmark-sidebar bookmarks-folders"
          aria-label={$fmt('bookmarks.folders')}
        >
          <div className="sidebar-top bookmarks-sidebar-heading">
            <span className="sidebar-caption">
              <WorkbenchIcon name="bookmark" />
              {$fmt('workspace.myBookmarks')}
            </span>
            <Button
              type="text"
              size="small"
              icon={<PlusOutlined />}
              aria-label={$fmt('bookmarks.newFolder')}
              disabled={!canCreate || busy}
              onClick={() => edit('folder')}
            />
          </div>
          <Input
            className="bookmarks-folder-search sidebar-search search-field"
            prefix={<WorkbenchIcon name="search" />}
            aria-label={$fmt('workspace.findFolders')}
            placeholder={$fmt('workspace.findFolders')}
            value={folderQuery}
            onChange={event => setFolderQuery(event.target.value)}
            allowClear
          />
          <div className="bookmarks-tree-scroll sidebar-scroll bookmark-tree">
            {authorized &&
              model &&
              model.roots.map(root => {
                const { status, shortcuts } = folderControls(root);
                return (
                  <section
                    className="bookmark-root-section"
                    key={root.id}
                    aria-label={folderLabel(root)}
                  >
                    <div className="bookmark-root-row">
                      <button
                        type="button"
                        className="tree-section-label bookmark-root-link"
                        aria-current={current?.id === root.id ? 'page' : undefined}
                        onClick={() => navigate(root.id)}
                      >
                        {status}
                        <span>
                          {model.roots.length > 1
                            ? folderLabel(root)
                            : root.title || $fmt('bookmarks.title')}
                        </span>
                      </button>
                      {shortcuts}
                    </div>
                    <Tree
                      showIcon={false}
                      switcherIcon={<WorkbenchIcon name="chevron" />}
                      treeData={treeData(root.children || [])}
                      selectedKeys={current ? [current.id] : []}
                      onSelect={keys => keys[0] && navigate(String(keys[0]))}
                    />
                  </section>
                );
              })}
          </div>
          <div className="bookmarks-sidebar-footer">
            <span>woootab · {version}</span>
            <small>
              {totalLinks} {$fmt('workspace.bookmarks')}
            </small>
          </div>
        </nav>
        <main className="bookmarks-content main bookmark-main">
          <div className="main-inner bookmark-inner">
            <header className="bookmark-heading page-heading collection-heading">
              <WorkbenchPageTitle
                className="bookmark-title-row"
                onBack={
                  path.length >= 2 ? () => navigate(path[path.length - 2].id) : undefined
                }
              >
                <h1
                  title={
                    path.length
                      ? path.map(folderLabel).join(' / ')
                      : $fmt('bookmarks.title')
                  }
                >
                  {current ? folderLabel(current) : $fmt('bookmarks.title')}
                </h1>
              </WorkbenchPageTitle>
              <div className="collection-toolbar-row">
                <div className="bookmark-search-tools collection-search">
                  <Input
                    ref={searchRef}
                    className="bookmarks-search search-field global-search"
                    prefix={<WorkbenchIcon name="search" />}
                    aria-label={$fmt('bookmarks.search')}
                    placeholder={$fmt('bookmarks.search')}
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                    allowClear
                    disabled={!authorized}
                  />
                </div>
                <div className="bookmarks-create-actions collection-tools collection-icon-tools">
                  <button
                    type="button"
                    className="bookmark-sort sort-button icon-btn"
                    title={$fmt(
                      alphabetical ? 'workspace.nameOrder' : 'workspace.defaultOrder',
                    )}
                    aria-label={$fmt(
                      alphabetical ? 'workspace.nameOrder' : 'workspace.defaultOrder',
                    )}
                    aria-pressed={alphabetical}
                    onClick={() => setAlphabetical(value => !value)}
                    disabled={!authorized}
                  >
                    <WorkbenchIcon name="sort" />
                  </button>
                  <ViewSwitcher value={view} onChange={setView} />
                  <Button
                    type="text"
                    className="bookmark-new-folder icon-btn create-icon secondary"
                    icon={<WorkbenchIcon name="folder" />}
                    title={$fmt('bookmarks.newFolder')}
                    aria-label={$fmt('bookmarks.newFolder')}
                    disabled={!canCreate || busy}
                    onClick={() => edit('folder')}
                  />
                  <Button
                    type="primary"
                    className="bookmark-create icon-btn create-icon primary"
                    icon={<WorkbenchIcon name="plus" />}
                    title={$fmt('bookmarks.newBookmark')}
                    aria-label={$fmt('bookmarks.newBookmark')}
                    disabled={!canCreate || busy}
                    onClick={() => edit('bookmark')}
                  />
                </div>
              </div>
            </header>
            {(error || mutationError) && (
              <Alert
                className="bookmarks-notice"
                type="error"
                showIcon
                message={formatError(mutationError || error)}
              />
            )}
            {!authorized ? (
              <Space className="bookmarks-permission" direction="vertical" size="large">
                <p>{$fmt('bookmarks.permissionDescription')}</p>
                <Button
                  type="primary"
                  className="workspace-primary"
                  loading={loading}
                  onClick={enable}
                >
                  {$fmt('bookmarks.enable')}
                </Button>
              </Space>
            ) : (
              <Spin spinning={loading}>
                {!model?.roots.length ? (
                  <Empty description={$fmt('bookmarks.noBar')} />
                ) : (
                  <>
                    {current && isBookmarkLocked(model, current.id) && (
                      <Alert
                        className="bookmarks-notice"
                        type="info"
                        message={$fmt('bookmarks.lockDescription')}
                      />
                    )}
                    {current && model.readOnly.has(current.id) && (
                      <Alert
                        className="bookmarks-notice"
                        type="info"
                        message={$fmt('bookmarks.readOnly')}
                      />
                    )}
                    {!items.length && !bookmarkGroups.length && (
                      <Empty description={$fmt('bookmarks.empty')} />
                    )}
                    <div
                      className={`bookmarks-cards bookmark-content ${view === 'list' ? 'list-view' : ''}`}
                    >
                      {items.some(node => !node.url) && (
                        <section className="bookmark-section">
                          <h3>
                            <WorkbenchIcon name="folder" />
                            {$fmt('workspace.folders')}{' '}
                            <span>{items.filter(node => !node.url).length}</span>
                          </h3>
                          <div className="bookmark-folder-grid">
                            {items.filter(node => !node.url).map(renderNode)}
                          </div>
                        </section>
                      )}
                      {bookmarkGroups.map(
                        (group, index) =>
                          group.folder && (
                            <section className="bookmark-section" key={group.folder.id}>
                              <GroupHeading
                                className="bookmark-group-heading"
                                name={folderLabel(group.folder)}
                                reorder={
                                  !busy &&
                                  !searching &&
                                  !alphabetical &&
                                  group.folder.parentId &&
                                  !group.folder.folderType
                                    ? {
                                        id: group.folder.id,
                                        parentId: group.folder.parentId,
                                        index,
                                        canDrag: canMoveBookmark(
                                          model,
                                          group.folder,
                                          group.folder.parentId,
                                        ),
                                        onDrop: (sourceId, after) =>
                                          act(() =>
                                            reorderBookmarkFolder(
                                              sourceId,
                                              group.folder!.id,
                                              after,
                                            ),
                                          ),
                                      }
                                    : undefined
                                }
                                collapsed={collapsedFolders.has(group.folder.id)}
                                onToggle={() =>
                                  setCollapsedFolders(previous => {
                                    const next = new Set(previous);
                                    if (next.has(group.folder!.id))
                                      next.delete(group.folder!.id);
                                    else next.add(group.folder!.id);
                                    return next;
                                  })
                                }
                                onOpen={
                                  group.items.length
                                    ? () => openNodes(group.items)
                                    : undefined
                                }
                              >
                                <Button
                                  className="icon-btn"
                                  type="text"
                                  icon={<WorkbenchIcon name="edit" />}
                                  title={$fmt('bookmarks.edit')}
                                  aria-label={`${$fmt('bookmarks.edit')}: ${folderLabel(group.folder)}`}
                                  disabled={busy || !canEditBookmark(model, group.folder)}
                                  onClick={() => edit('folder', group.folder)}
                                >
                                  <span className="group-action-label">
                                    {$fmt('bookmarks.edit')}
                                  </span>
                                </Button>
                                <Button
                                  className="icon-btn"
                                  type="text"
                                  icon={
                                    model.ownLocks?.has(group.folder.id) ? (
                                      <WorkbenchIcon name="lock" />
                                    ) : (
                                      <WorkbenchIcon name="unlock" />
                                    )
                                  }
                                  aria-pressed={!!model.ownLocks?.has(group.folder.id)}
                                  title={$fmt(
                                    model.ownLocks?.has(group.folder.id)
                                      ? 'bookmarks.unlockFolder'
                                      : 'bookmarks.lockFolder',
                                  )}
                                  aria-label={`${$fmt(model.ownLocks?.has(group.folder.id) ? 'bookmarks.unlockFolder' : 'bookmarks.lockFolder')}: ${folderLabel(group.folder)}`}
                                  disabled={
                                    busy ||
                                    model.readOnly.has(group.folder.id) ||
                                    bookmarkPath(model, group.folder.id)
                                      .slice(0, -1)
                                      .some(parent => model.ownLocks?.has(parent.id))
                                  }
                                  onClick={() =>
                                    act(() =>
                                      setBookmarkFolderLocked(
                                        group.folder!.id,
                                        !model.ownLocks?.has(group.folder!.id),
                                      ),
                                    )
                                  }
                                >
                                  <span className="group-action-label">
                                    {$fmt(
                                      model.ownLocks?.has(group.folder.id)
                                        ? 'workspace.unlockGroup'
                                        : 'workspace.lockGroup',
                                    )}
                                  </span>
                                </Button>
                                <ActionDropdown
                                  className="icon-btn"
                                  label={`${$fmt('common.more')}: ${folderLabel(group.folder)}`}
                                  disabled={busy}
                                  items={[
                                    ...openModeItems($fmt, mode =>
                                      openNodes(group.items, mode),
                                    ).map(item => ({
                                      ...item,
                                      disabled: !group.items.length,
                                    })),
                                    ...nodeMenuItems(group.folder),
                                  ]}
                                >
                                  <WorkbenchIcon name="more" />
                                  <span className="group-action-label">
                                    {$fmt('common.more')}
                                  </span>
                                </ActionDropdown>
                              </GroupHeading>
                              {!collapsedFolders.has(group.folder.id) && (
                                <CardDropGrid<BookmarkDragData>
                                  dndKey={bookmarkDndKey}
                                  data={{
                                    index: 0,
                                    groupId: group.folder.id,
                                    dndKey: bookmarkDndKey,
                                  }}
                                  canDrop={source =>
                                    !busy &&
                                    !!source.id &&
                                    !!model.nodes.get(source.id) &&
                                    canMoveBookmark(
                                      model,
                                      model.nodes.get(source.id)!,
                                      group.folder!.id,
                                    )
                                  }
                                  onDrop={({ sourceData, targetIndex }) => {
                                    const source = model.nodes.get(sourceData.id!);
                                    if (!source) return;
                                    const visible = group.items;
                                    // Grid slots omit folders and may be filtered/sorted. Resolve
                                    // against native siblings, never send a display index to Chrome.
                                    const anchor = visible[targetIndex];
                                    const last = visible[visible.length - 1];
                                    const index =
                                      anchor?.index ?? (last ? (last.index || 0) + 1 : 0);
                                    act(() =>
                                      moveBookmark(source.id, group.folder!.id, index),
                                    );
                                  }}
                                >
                                  <div className="bookmark-link-grid">
                                    {group.items.length ? (
                                      group.items.map(renderNode)
                                    ) : (
                                      <Empty description={$fmt('bookmarks.empty')} />
                                    )}
                                  </div>
                                </CardDropGrid>
                              )}
                            </section>
                          ),
                      )}
                    </div>
                  </>
                )}
              </Spin>
            )}
          </div>
        </main>
      </div>
      <Modal
        title={$fmt(
          editor?.node
            ? 'bookmarks.edit'
            : editor?.mode === 'folder'
              ? 'bookmarks.newFolder'
              : 'bookmarks.newBookmark',
        )}
        open={!!editor}
        confirmLoading={busy}
        onCancel={() => setEditor(null)}
        onOk={save}
        okText={$fmt(
          !editor?.node && editor?.mode === 'folder'
            ? 'bookmarks.createFolder'
            : 'bookmarks.save',
        )}
        cancelText={$fmt('bookmarks.cancel')}
      >
        {editor && !editor.node && current && (
          <p
            className="bookmark-create-destination"
            style={{ margin: '0 0 20px', lineHeight: 1.8 }}
            title={path.map(folderLabel).join(' / ')}
          >
            {$fmt({
              id: 'bookmarks.saveTo',
              values: { path: path.map(folderLabel).join(' / ') },
            })}
          </p>
        )}
        <Form form={form} layout="vertical">
          <Form.Item
            name="title"
            label={$fmt(
              editor?.mode === 'folder' ? 'bookmarks.folderName' : 'bookmarks.name',
            )}
            rules={
              editor?.mode === 'folder'
                ? [
                    {
                      required: true,
                      whitespace: true,
                      message: $fmt('bookmarks.requiredName'),
                    },
                  ]
                : []
            }
          >
            <Input
              autoFocus
              placeholder={
                editor?.mode === 'folder' && !editor.node
                  ? $fmt('bookmarks.folderNamePlaceholder')
                  : undefined
              }
            />
          </Form.Item>
          {editor?.mode === 'bookmark' && (
            <Form.Item
              name="url"
              label={$fmt('bookmarks.url')}
              rules={[
                {
                  validator: (_, value: string) =>
                    value && validBookmarkUrl(value.trim())
                      ? Promise.resolve()
                      : Promise.reject(new Error($fmt('bookmarks.invalidUrl'))),
                },
              ]}
            >
              <Input placeholder="https://example.com" />
            </Form.Item>
          )}
        </Form>
      </Modal>
      <Modal
        title={$fmt('bookmarks.move')}
        open={!!moveNode}
        confirmLoading={busy}
        onCancel={() => setMoveNode(null)}
        onOk={async () => {
          if (
            moveNode &&
            moveTarget &&
            (await act(() => moveBookmark(moveNode.id, moveTarget)))
          )
            setMoveNode(null);
        }}
        okButtonProps={{ disabled: !moveTarget || moveTarget === moveNode?.parentId }}
        okText={$fmt('bookmarks.move')}
        cancelText={$fmt('bookmarks.cancel')}
      >
        <p>{$fmt('bookmarks.moveDescription')}</p>
        <Select
          aria-label={$fmt('bookmarks.destination')}
          style={{ width: '100%' }}
          value={moveTarget}
          onChange={setMoveTarget}
          showSearch
          optionFilterProp="label"
          options={folders.map(node => ({
            value: node.id,
            label: bookmarkPath(model!, node.id).map(folderLabel).join(' / '),
            disabled: !moveNode || !canMoveBookmark(model!, moveNode, node.id),
          }))}
        />
      </Modal>
      <button
        type="button"
        className="mobile-groups icon-btn"
        aria-label={$fmt('bookmarks.folders')}
        aria-expanded={mobileSidebarOpen}
        onClick={() => setMobileSidebarOpen(value => !value)}
      >
        <WorkbenchIcon name="folder" />
      </button>
    </BookmarksLayout>
  );
}
