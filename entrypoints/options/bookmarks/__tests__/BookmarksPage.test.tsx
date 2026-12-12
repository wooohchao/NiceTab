// @vitest-environment happy-dom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { afterEach, expect, it, vi } from 'vitest';
import { enUS as messages } from '~/entrypoints/common/locale/modules';
import type { BookmarkNode } from '../bookmarkUtils';
import BookmarksPage from '../index';

const {
  updateBookmark,
  createBookmark,
  setBookmarkFolderLocked,
  setBookmarkFolderStarred,
  reload,
  model,
  bookmark,
  openSaved,
} = vi.hoisted(() => {
  const bookmark: BookmarkNode = {
    id: 'empty-title',
    parentId: 'bar',
    title: '',
    url: 'https://empty.example.com/',
  };
  const root: BookmarkNode = {
    id: 'bar',
    parentId: '0',
    title: 'Bookmarks bar',
    folderType: 'bookmarks-bar',
    children: [bookmark],
  };
  return {
    updateBookmark: vi.fn().mockResolvedValue(undefined),
    createBookmark: vi.fn().mockResolvedValue(undefined),
    setBookmarkFolderStarred: vi.fn().mockResolvedValue(undefined),
    setBookmarkFolderLocked: vi.fn().mockResolvedValue(undefined),
    reload: vi.fn().mockResolvedValue(undefined),
    bookmark,
    openSaved: vi.fn().mockResolvedValue({ processedIds: [], failed: false }),
    model: {
      roots: [root],
      nodes: new Map<string, BookmarkNode>([
        [root.id, root],
        [bookmark.id, bookmark],
      ]),
      readOnly: new Set<string>(),
      ownLocks: new Set<string>(),
      starred: new Set<string>(),
    },
  };
});
vi.mock('~/entrypoints/common/components/OpenModeMenu', async original => ({
  ...(await original<typeof import('~/entrypoints/common/components/OpenModeMenu')>()),
  useOpenSavedTabs: () => openSaved,
}));
vi.mock('../useBookmarks', () => ({
  default: () => ({
    model,
    authorized: true,
    loading: false,
    error: '',
    reload,
    enable: vi.fn(),
  }),
}));
vi.mock('../bookmarkUtils', async () => ({
  ...(await vi.importActual('../bookmarkUtils')),
  updateBookmark,
  createBookmark,
  setBookmarkFolderLocked,
  setBookmarkFolderStarred,
}));
vi.mock('~/entrypoints/common/components/Favicon', () => ({ default: () => <span /> }));
vi.mock('~/entrypoints/common/tabs', () => ({ openNewTab: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  model.roots[0].children = [bookmark];
  model.nodes.clear();
  model.nodes.set('bar', model.roots[0]);
  model.nodes.set(bookmark.id, bookmark);
  model.ownLocks.clear();
  model.starred.clear();
});

it.each(['', '  Existing title  '])(
  '编辑原生书签只改网址时保留标题 %j',
  async titleValue => {
    bookmark.title = titleValue;
    render(
      <IntlProvider locale="en-US" messages={messages}>
        <BookmarksPage />
      </IntlProvider>,
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: titleValue ? /More:.*Existing title/ : 'More: https://empty.example.com/',
      }),
    );
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    const title = screen.getByLabelText('Name') as HTMLInputElement;
    expect(title.value).toBe(titleValue);
    expect(document.querySelector('.bookmark-create-destination')).toBeNull();
    fireEvent.change(screen.getByLabelText('URL'), {
      target: { value: 'https://updated.example.com/' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(updateBookmark).toHaveBeenCalledWith(
        'empty-title',
        titleValue,
        'https://updated.example.com/',
      ),
    );
    expect(updateBookmark).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Enter a name')).toBeNull();
  },
);

it('当前目录后代按原生父ID分组，同名目录不会合并，标题与网址副行保留', async () => {
  const folders: BookmarkNode[] = ['one', 'two'].map(id => ({
    id,
    parentId: 'bar',
    title: 'Same folder',
    children: [
      {
        id: `${id}-link`,
        parentId: id,
        title: `Link ${id}`,
        url: `https://${id}.example/path?q=1#route`,
      },
    ],
  }));
  model.roots[0].children = folders;
  model.nodes.delete(bookmark.id);
  folders.forEach(folder => {
    model.nodes.set(folder.id, folder);
    model.nodes.set(folder.children![0].id, folder.children![0]);
  });
  const view = render(
    <IntlProvider locale="en-US" messages={messages}>
      <BookmarksPage />
    </IntlProvider>,
  );
  expect(screen.getAllByRole('heading', { level: 2, name: 'Same folder' })).toHaveLength(
    2,
  );
  const groups = view.container.querySelectorAll('.bookmark-section');
  expect(groups[0].querySelector('.bookmark-url')?.textContent).toBe(
    'https://one.example/path?q=1#route',
  );
  expect(groups[1].querySelector('.bookmark-url')?.textContent).toBe(
    'https://two.example/path?q=1#route',
  );
  const search = view.container.querySelector(
    '.bookmarks-search input',
  ) as HTMLInputElement;
  fireEvent.change(search, { target: { value: 'one.example' } });
  expect(screen.getAllByRole('heading', { level: 2, name: 'Same folder' })).toHaveLength(
    1,
  );
  expect(view.container.querySelector('.bookmark-parent-path')?.textContent).toContain(
    'Same folder',
  );
});

it('已锁定且已收藏的文件夹在名称左侧以星标角标显示两种状态', () => {
  model.ownLocks.add('bar');
  model.starred.add('bar');
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <BookmarksPage />
    </IntlProvider>,
  );
  const icon = document.querySelector('.bookmark-root-link')?.firstElementChild;
  expect(icon?.querySelector('.status-lock + .status-star')).toBeTruthy();
});

it('侧栏可直接给已锁定文件夹加星，不跳转到该文件夹', async () => {
  const folder = { id: 'sub', parentId: 'bar', title: 'Sub', children: [] };
  model.roots[0].children = [folder, bookmark];
  model.nodes.set(folder.id, folder);
  model.ownLocks.add(folder.id);
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <BookmarksPage />
    </IntlProvider>,
  );
  const star = screen.getByRole('button', { name: 'Star folder: Sub' });
  expect(star.getAttribute('aria-pressed')).toBe('false');
  fireEvent.click(star);
  await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
  expect(setBookmarkFolderStarred).toHaveBeenCalledWith('sub', true);
  expect(setBookmarkFolderLocked).not.toHaveBeenCalled();
  expect(document.querySelector('.bookmark-title-row h1')?.textContent).toContain(
    'Bookmarks bar',
  );
});

it('锁定空目录仍可进入并解自身锁，新增被禁用且不丢目录', async () => {
  const folder: BookmarkNode = {
    id: 'empty-folder',
    parentId: 'bar',
    title: 'Empty locked folder',
    children: [],
  };
  model.roots[0].children = [folder];
  model.nodes.set(folder.id, folder);
  model.nodes.delete(bookmark.id);
  model.ownLocks.add(folder.id);
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <BookmarksPage />
    </IntlProvider>,
  );
  fireEvent.click(screen.getByText('Empty locked folder'));
  fireEvent.click(
    await screen.findByRole('button', { name: 'Actions: Empty locked folder' }),
  );
  const unlock = await within(
    document.querySelector<HTMLElement>('.bookmark-main')!,
  ).findByRole('button', {
    name: 'Unlock folder: Empty locked folder',
  });
  expect(
    screen.getByRole<HTMLButtonElement>('button', {
      name: messages['bookmarks.newBookmark'],
    }).disabled,
  ).toBe(true);
  fireEvent.click(unlock);
  await waitFor(() =>
    expect(setBookmarkFolderLocked).toHaveBeenCalledWith('empty-folder', false),
  );
  expect(reload).toHaveBeenCalledTimes(1);
});

it('新建文件夹显示实际当前目录路径和示例，提交仍写入该原生父ID', async () => {
  const folder: BookmarkNode = {
    id: 'design-folder',
    parentId: 'bar',
    title: 'Design space',
    children: [],
  };
  model.roots[0].children = [folder];
  model.nodes.set(folder.id, folder);
  model.nodes.delete(bookmark.id);
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <BookmarksPage />
    </IntlProvider>,
  );
  fireEvent.click(screen.getByText('Design space'));
  fireEvent.click(
    screen.getAllByRole('button', { name: messages['bookmarks.newFolder'] })[0],
  );
  const destination = document.querySelector(
    '.bookmark-create-destination',
  ) as HTMLElement;
  expect(destination.textContent).toContain('Bookmarks bar');
  expect(destination.textContent).toContain('Design space');
  const input = screen.getByPlaceholderText(messages['bookmarks.folderNamePlaceholder']);
  fireEvent.change(input, { target: { value: 'Design inspiration' } });
  fireEvent.click(
    screen.getByRole('button', { name: messages['bookmarks.createFolder'] }),
  );
  await waitFor(() =>
    expect(createBookmark).toHaveBeenCalledWith(
      'design-folder',
      'Design inspiration',
      undefined,
    ),
  );
});

it('书签栏是分区入口，文件夹从第一级显示，选择和新建仍使用原生ID', async () => {
  const folder: BookmarkNode = {
    id: 'wooohchao-native',
    parentId: 'bar',
    title: 'wooohchao',
    children: [],
  };
  model.roots[0].children = [folder, bookmark];
  model.nodes.set(folder.id, folder);
  render(
    <IntlProvider locale="en-US" messages={messages}>
      <BookmarksPage />
    </IntlProvider>,
  );
  expect(screen.queryByRole('treeitem', { name: /Bookmarks bar/ })).toBeNull();
  const section = screen.getByRole('button', { name: /^Bookmarks bar/ });
  const item = screen.getByRole('treeitem', { name: /wooohchao/ });
  expect(item.querySelectorAll('.nicetab-tree-indent-unit')).toHaveLength(0);
  fireEvent.click(within(item).getByText('wooohchao'));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('wooohchao');
  fireEvent.click(
    screen.getAllByRole('button', { name: messages['bookmarks.newFolder'] })[0],
  );
  expect(document.querySelector('.bookmark-create-destination')?.textContent).toContain(
    'Bookmarks bar',
  );
  fireEvent.change(
    screen.getByPlaceholderText(messages['bookmarks.folderNamePlaceholder']),
    { target: { value: 'New folder' } },
  );
  fireEvent.click(
    screen.getByRole('button', { name: messages['bookmarks.createFolder'] }),
  );
  await waitFor(() =>
    expect(createBookmark).toHaveBeenCalledWith(folder.id, 'New folder', undefined),
  );
  expect(folder.parentId).toBe('bar');
  fireEvent.click(section);
  await waitFor(() =>
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'Bookmarks bar',
    ),
  );
});

it('书签整卡空白和正文都只打开一次，更多菜单不误打开', async () => {
  openSaved.mockClear();
  const view = render(
    <IntlProvider locale="en-US" messages={messages}>
      <BookmarksPage />
    </IntlProvider>,
  );
  const card = view.container.querySelector('.bookmark-card')!;
  fireEvent.click(card);
  expect(openSaved).toHaveBeenCalledTimes(1);
  expect(openSaved.mock.calls[0][0][0].id).toBe(bookmark.id);
  openSaved.mockClear();
  fireEvent.click(card.querySelector('.bookmark-link')!);
  expect(openSaved).toHaveBeenCalledTimes(1);
  openSaved.mockClear();
  fireEvent.click(card.querySelector('.bookmark-more')!);
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
  expect(openSaved).not.toHaveBeenCalled();
});

it('书签分组整行打开本组链接，折叠和菜单不打开链接', async () => {
  openSaved.mockClear();
  const view = render(
    <IntlProvider locale="en-US" messages={messages}>
      <BookmarksPage />
    </IntlProvider>,
  );
  const group = view.container.querySelector('.bookmark-group-heading')!;
  fireEvent.click(group);
  expect(openSaved).toHaveBeenCalledTimes(1);
  expect(openSaved.mock.calls[0][0]).toEqual([
    { id: bookmark.id, url: bookmark.url, active: true },
  ]);
  openSaved.mockClear();
  fireEvent.click(group.querySelector('.group-collapse')!);
  expect(view.container.querySelector('.bookmark-card')).toBeNull();
  expect(openSaved).not.toHaveBeenCalled();
  expect(group.querySelector('.group-count')).toBeNull();
  expect(view.container.querySelector('.group-action-row')).toBeNull();
  const trigger = group.querySelector('.group-action-trigger')!;
  fireEvent.click(trigger);
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  expect(view.container.querySelector('.bookmark-card')).toBeNull();
  const row = view.container.querySelector(
    '.bookmark-group-heading + .group-action-row',
  )!;
  fireEvent.click(row.querySelector('button[aria-label^="More"]')!);
  expect(await screen.findByRole('menu')).toBeTruthy();
  expect(openSaved).not.toHaveBeenCalled();
});
