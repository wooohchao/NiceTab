import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing';
import type { WebDAVClient } from 'webdav';
import type { SyncRemoteType, SyncType } from '~/entrypoints/types';
import SyncUtils from '../syncUtils';
import SyncWebDAVUtils from '../syncWebDAVUtils';

const mocks = vi.hoisted(() => ({
  settings: {
    remoteSyncWithBookmarks: true,
    remoteSyncWithSettings: true,
    language: 'en-US',
  },
  memory: new Map<string, unknown>(),
  fetch: vi.fn(),
  capture: vi.fn(),
  importBookmarks: vi.fn(),
  tabList: {
    exportTags: vi.fn(async () => [{ tagId: 'saved-tabs' }]),
    importTags: vi.fn(),
    clearAll: vi.fn(),
  },
  setSettings: vi.fn(),
}));
vi.mock('wxt/storage', () => ({
  storage: {
    getItem: vi.fn(async (key: string) => mocks.memory.get(key)),
    setItem: vi.fn(async (key: string, value: unknown) => {
      mocks.memory.set(key, value);
    }),
  },
}));
vi.mock('../bookmarkSync', () => ({
  captureBookmarkSnapshot: mocks.capture,
  importSyncedBookmarks: mocks.importBookmarks,
}));
vi.mock('../instanceStore', () => ({
  default: {
    settingsUtils: {
      getSettings: async () => mocks.settings,
      setSettings: mocks.setSettings,
    },
    tabListUtils: mocks.tabList,
  },
}));
vi.mock('~/entrypoints/common/hooks/global', () => ({ eventEmitter: { emit: vi.fn() } }));
vi.mock('~/entrypoints/common/tabs', () => ({ reloadOtherAdminPage: vi.fn() }));
vi.mock('~/entrypoints/common/locale', () => ({
  getCreatedIntl: () => ({ formatMessage: ({ id }: { id: string }) => id }),
}));
vi.mock('~/entrypoints/common/utils', () => ({
  fetchApi: mocks.fetch,
  extContentImporter: { niceTab: (content: string) => JSON.parse(content || '[]') },
  sendRuntimeMessage: vi.fn(),
  sanitizeContent: (s: string) => s,
  getRandomId: () => 'test',
  omit: (value: Record<string, unknown>, excluded: string[]) =>
    Object.fromEntries(Object.entries(value).filter(([key]) => !excluded.includes(key))),
}));
const snapshot = {
  bars: [
    {
      kind: 'local',
      ordinal: 0,
      children: [{ title: '', url: 'https://bookmark.test/' }],
    },
  ],
};
const bookmarkFile = '__NiceTab_bookmarks_gist__.json';
const remote = () => ({
  id: 'main',
  files: {
    '__NiceTab_gist__.json': { content: '[{"tagId":"remote-tabs"}]' },
    '__NiceTab_settings_gist__.json': {
      content: '{"remoteSyncWithBookmarks":false,"language":"en-US"}',
    },
    [bookmarkFile]: { content: JSON.stringify(snapshot) },
  },
});
beforeEach(() => {
  vi.clearAllMocks();
  mocks.memory.clear();
  fakeBrowser.reset();
  mocks.settings = {
    remoteSyncWithBookmarks: true,
    remoteSyncWithSettings: true,
    language: 'en-US',
  };
  vi.spyOn(fakeBrowser.permissions, 'contains').mockResolvedValue(true);
  mocks.capture.mockImplementation(async (enabled: boolean) =>
    enabled && (await browser.permissions.contains({ permissions: ['bookmarks'] }))
      ? structuredClone(snapshot)
      : undefined,
  );
  mocks.importBookmarks.mockResolvedValue(undefined);
  mocks.fetch.mockResolvedValue({ id: 'backup' });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

async function gist(type: SyncRemoteType) {
  const sync = new SyncUtils();
  await sync.getConfig();
  sync.config[type] = { accessToken: 'fixture-only', gistId: 'main' };
  vi.spyOn(sync, 'handleSyncResult').mockResolvedValue(undefined);
  vi.spyOn(sync, 'getGistsList').mockResolvedValue([]);
  return sync;
}
for (const type of ['github', 'gitee'] as const)
  describe(`${type} native bookmark file`, () => {
    it('pushes separate woootab tab, bookmark and settings files', async () => {
      const sync = await gist(type);
      const params = await sync.getApiParams(type);
      expect(params.description).toBe('woootab-sync');
      expect(params.files['woootab-bookmarks.json'].content).toBe(
        JSON.stringify(snapshot),
      );
      expect(params.files['woootab-tabs.json'].content).toBe('[{"tagId":"saved-tabs"}]');
    });
    it.each(['manual-pull-merge', 'auto-pull-force', 'auto-push-merge'] as SyncType[])(
      '%s imports bookmarks and preserves this device opt-in',
      async mode => {
        const sync = await gist(type);
        await sync.handleBySyncType(type, mode, remote() as any);
        expect(mocks.importBookmarks).toHaveBeenCalledTimes(1);
        expect(mocks.importBookmarks).toHaveBeenCalledWith(
          true,
          JSON.stringify(snapshot),
          mode,
        );
        expect(mocks.setSettings).toHaveBeenCalledWith(
          expect.objectContaining({ remoteSyncWithBookmarks: true }),
        );
        expect(mocks.tabList.importTags).toHaveBeenCalledWith(
          [{ tagId: 'remote-tabs' }],
          'merge',
        );
      },
    );
    it.each(['disabled', 'denied', 'legacy'] as const)(
      '%s skips bookmark read/write without creating an empty replacement file',
      async state => {
        const sync = await gist(type);
        const data = remote();
        if (state === 'disabled') mocks.settings.remoteSyncWithBookmarks = false;
        if (state === 'denied')
          vi.mocked(fakeBrowser.permissions.contains).mockResolvedValue(false);
        if (state === 'legacy') delete (data.files as any)[bookmarkFile];
        await sync.handleBySyncType(type, 'manual-pull-force', data as any);
        expect(mocks.importBookmarks).not.toHaveBeenCalled();
        if (state !== 'legacy')
          expect((await sync.getApiParams(type)).files).not.toHaveProperty(
            'woootab-bookmarks.json',
          );
        expect(mocks.tabList.importTags).toHaveBeenCalledWith(
          [{ tagId: 'remote-tabs' }],
          'merge',
        );
      },
    );
    it('backs up the remote bookmark file before a force push; backup failure prevents updating the main Gist', async () => {
      const sync = await gist(type);
      const update = vi
        .spyOn(sync, 'updateGist')
        .mockResolvedValue({ id: 'main' } as any);
      await sync.handleBySyncType(type, 'manual-push-force', remote() as any);
      expect(mocks.fetch.mock.calls[0][1].files['woootab-bookmarks.backup.json']).toEqual(
        {
          content: JSON.stringify(snapshot),
        },
      );
      expect(mocks.fetch.mock.invocationCallOrder[0]).toBeLessThan(
        update.mock.invocationCallOrder[0],
      );
      mocks.fetch.mockRejectedValueOnce(Error('backup failed'));
      update.mockClear();
      await expect(
        sync.handleBySyncType(type, 'manual-push-force', remote() as any),
      ).rejects.toThrow('backup failed');
      expect(update).not.toHaveBeenCalled();
    });
    it('native import failure is not retried and does not overwrite its original backup', async () => {
      const sync = await gist(type);
      vi.spyOn(sync, 'getGistById').mockResolvedValue(remote() as any);
      mocks.importBookmarks.mockRejectedValueOnce(Error('native failed'));
      await sync.syncStart(type, 'manual-pull-force');
      expect(mocks.importBookmarks).toHaveBeenCalledTimes(1);
      expect(sync.getGistsList).not.toHaveBeenCalled();
      expect(sync.handleSyncResult).toHaveBeenCalledWith(
        type,
        'manual-pull-force',
        {},
        'native failed',
      );
    });
  });

for (const type of ['github', 'gitee'] as const)
  describe(`${type} Gist naming and legacy migration`, () => {
    const canonicalFiles = () => ({
      'woootab-tabs.json': { content: '[{"tagId":"new-remote"}]' },
      'woootab-bookmarks.json': { content: JSON.stringify(snapshot) },
      'woootab-settings.json': { content: '{"language":"zh-CN"}' },
    });
    it('reads canonical files and prefers them over stale NiceTab files', async () => {
      const sync = await gist(type);
      const files = {
        ...remote().files,
        ...canonicalFiles(),
        [bookmarkFile]: { content: '{"stale":true}' },
      };
      await sync.handleBySyncType(type, 'manual-pull-merge', {
        id: 'main',
        files,
      } as any);
      expect(mocks.importBookmarks).toHaveBeenCalledWith(
        true,
        JSON.stringify(snapshot),
        'manual-pull-merge',
      );
      expect(mocks.tabList.importTags).toHaveBeenCalledWith(
        [{ tagId: 'new-remote' }],
        'merge',
      );
      expect(mocks.setSettings).toHaveBeenCalledWith(
        expect.objectContaining({ language: 'zh-CN' }),
      );
    });
    it('can read renamed backup files when that Gist is explicitly selected', async () => {
      const sync = await gist(type);
      const files = Object.fromEntries(
        Object.entries(canonicalFiles()).map(([name, file]) => [
          name.replace('.json', '.backup.json'),
          file,
        ]),
      );
      await sync.handleBySyncType(type, 'manual-pull-merge', {
        id: 'backup',
        files,
      } as any);
      expect(mocks.tabList.importTags).toHaveBeenCalledWith(
        [{ tagId: 'new-remote' }],
        'merge',
      );
      expect(mocks.importBookmarks).toHaveBeenCalledWith(
        true,
        JSON.stringify(snapshot),
        'manual-pull-merge',
      );
    });
    it('finds the old default Gist when no ID is cached instead of creating a duplicate', async () => {
      const sync = await gist(type);
      sync.config[type].gistId = '';
      vi.mocked(sync.getGistsList).mockResolvedValue([
        { ...remote(), description: '__NiceTab_gist_key__' },
      ] as any);
      const get = vi.spyOn(sync, 'getGistById').mockResolvedValue(remote() as any);
      const create = vi.spyOn(sync, 'createGist');
      await sync.syncStart(type, 'manual-pull-merge');
      expect(get).toHaveBeenCalledTimes(1);
      expect(sync.config[type].gistId).toBe('main');
      expect(create).not.toHaveBeenCalled();
      expect(mocks.tabList.importTags).toHaveBeenCalledWith(
        [{ tagId: 'remote-tabs' }],
        'merge',
      );
    });
    it('prefers the new default description when both old and new Gists exist', async () => {
      const sync = await gist(type);
      sync.config[type].gistId = '';
      vi.mocked(sync.getGistsList).mockResolvedValue([
        { ...remote(), id: 'old', description: '__NiceTab_gist_key__' },
        { ...remote(), id: 'new', description: 'woootab-sync' },
      ] as any);
      vi.spyOn(sync, 'getGistById').mockResolvedValue({ ...remote(), id: 'new' } as any);
      const create = vi.spyOn(sync, 'createGist');
      await sync.syncStart(type, 'manual-pull-merge');
      expect(sync.config[type].gistId).toBe('new');
      expect(create).not.toHaveBeenCalled();
    });
    it('renames old main files in place, retaining the Gist ID and unrelated files', async () => {
      const sync = await gist(type);
      await sync.updateGist(type, {
        ...remote(),
        files: { ...remote().files, 'notes.md': { content: 'Keep this file' } },
      } as any);
      const [url, params, options] = mocks.fetch.mock.calls[0];
      expect(url).toBe(`${sync.apiBaseUrl[type]}/main`);
      expect(options.method).toBe('PATCH');
      expect(params.description).toBe('woootab-sync');
      expect(params.files).not.toHaveProperty('notes.md');
      expect(Object.keys(params.files).sort()).toEqual(
        Object.keys(remote().files).sort(),
      );
      expect(params.files['__NiceTab_gist__.json']).toEqual({
        filename: 'woootab-tabs.json',
        content: '[{"tagId":"saved-tabs"}]',
      });
      expect(params.files[bookmarkFile]).toEqual({
        filename: 'woootab-bookmarks.json',
        content: JSON.stringify(snapshot),
      });
      expect(params.files['__NiceTab_settings_gist__.json'].filename).toBe(
        'woootab-settings.json',
      );
    });
    it('reuses the old backup Gist and distinguishes all backup filenames', async () => {
      const sync = await gist(type);
      vi.mocked(sync.getGistsList).mockResolvedValue([
        { ...remote(), id: 'previous-backup', description: '__NiceTab_gist_key_bak__' },
      ] as any);
      await sync.backupRemoteData(type, remote() as any);
      const [url, params, options] = mocks.fetch.mock.calls[0];
      expect(url).toBe(`${sync.apiBaseUrl[type]}/previous-backup`);
      expect(options.method).toBe('PATCH');
      expect(params.description).toBe('woootab-backup');
      expect(params.files['__NiceTab_gist__.json']).toEqual({
        filename: 'woootab-tabs.backup.json',
        content: '[{"tagId":"remote-tabs"}]',
      });
      expect(params.files[bookmarkFile]).toEqual({
        filename: 'woootab-bookmarks.backup.json',
        content: JSON.stringify(snapshot),
      });
      expect(params.files['__NiceTab_settings_gist__.json'].filename).toBe(
        'woootab-settings.backup.json',
      );
    });
    it('preserves custom descriptions and does not match the default backup by mistake', async () => {
      const sync = await gist(type);
      sync.config[type].filename = 'my-workbench';
      sync.config[type].bakFilename = 'my-safety-copy';
      vi.mocked(sync.getGistsList).mockResolvedValue([
        { ...remote(), id: 'default-backup', description: '__NiceTab_gist_key_bak__' },
      ] as any);
      expect((await sync.getApiParams(type)).description).toBe('my-workbench');
      await sync.backupRemoteData(type, remote() as any);
      expect(mocks.fetch.mock.calls[0][2].method).toBe('POST');
      expect(mocks.fetch.mock.calls[0][1].description).toBe('my-safety-copy');
    });
    it('two pushes migrate the existing main and backup Gists without duplicates or lost files', async () => {
      const sync = await gist(type);
      const main = {
        ...remote(),
        description: '__NiceTab_gist_key__',
        files: { ...remote().files, 'notes.md': { content: 'Keep my notes' } },
      };
      const backup = {
        ...remote(),
        id: 'previous-backup',
        description: '__NiceTab_gist_key_bak__',
      };
      const gists = new Map<string, any>([
        ['main', structuredClone(main)],
        ['previous-backup', structuredClone(backup)],
      ]);
      vi.mocked(sync.getGistsList).mockImplementation(async () =>
        structuredClone([...gists.values()]),
      );
      mocks.fetch.mockImplementation(
        async (url: string, params: any, options: RequestInit) => {
          const id = url.split('/').at(-1)!;
          const current = gists.get(id);
          if (options?.method === 'PATCH') {
            if (!current) throw Error('Unexpected Gist creation');
            current.description = params.description;
            for (const [key, value] of Object.entries(params.files) as [
              string,
              { filename?: string; content: string },
            ][]) {
              const name = value.filename || key;
              if (name !== key) delete current.files[key];
              current.files[name] = { content: value.content };
            }
          } else if (!current) {
            throw Error('Unexpected endpoint: ' + url);
          }
          return structuredClone(current);
        },
      );
      await sync.syncStart(type, 'manual-push-force');
      expect(gists.size).toBe(2);
      expect(gists.get('main').description).toBe('woootab-sync');
      expect(Object.keys(gists.get('main').files).sort()).toEqual([
        'notes.md',
        'woootab-bookmarks.json',
        'woootab-settings.json',
        'woootab-tabs.json',
      ]);
      expect(gists.get('main').files['notes.md'].content).toBe('Keep my notes');
      expect(gists.get('main').files['woootab-tabs.json'].content).toBe(
        '[{"tagId":"saved-tabs"}]',
      );
      expect(gists.get('previous-backup').description).toBe('woootab-backup');
      expect(Object.keys(gists.get('previous-backup').files).sort()).toEqual([
        'woootab-bookmarks.backup.json',
        'woootab-settings.backup.json',
        'woootab-tabs.backup.json',
      ]);
      expect(gists.get('previous-backup').files['woootab-tabs.backup.json'].content).toBe(
        '[{"tagId":"remote-tabs"}]',
      );
      await sync.syncStart(type, 'manual-push-force');
      expect(gists.size).toBe(2);
      expect(gists.get('previous-backup').files['woootab-tabs.backup.json'].content).toBe(
        '[{"tagId":"saved-tabs"}]',
      );
      expect(sync.config[type].gistId).toBe('main');
      expect(
        mocks.fetch.mock.calls.filter(([, , options]) => options?.method === 'PATCH'),
      ).toHaveLength(4);
      expect(
        mocks.fetch.mock.calls.every(([, , options]) => options?.method !== 'POST'),
      ).toBe(true);
    });
    it('migrates explicitly saved old defaults and leaves new filenames unchanged on later pushes', async () => {
      const sync = await gist(type);
      sync.config[type].filename = '__NiceTab_gist_key__';
      sync.config[type].bakFilename = '__NiceTab_gist_key_bak__';
      await sync.updateGist(type, { id: 'main', files: canonicalFiles() } as any);
      const params = mocks.fetch.mock.calls[0][1];
      expect(params.description).toBe('woootab-sync');
      expect(Object.keys(params.files).sort()).toEqual(
        Object.keys(canonicalFiles()).sort(),
      );
      expect(
        Object.values(params.files).every(file => !('filename' in (file as object))),
      ).toBe(true);
      mocks.fetch.mockClear();
      await sync.backupRemoteData(type, remote() as any);
      expect(mocks.fetch.mock.calls[0][1].description).toBe('woootab-backup');
      expect(Object.keys(mocks.fetch.mock.calls[0][1].files).sort()).toEqual([
        'woootab-bookmarks.backup.json',
        'woootab-settings.backup.json',
        'woootab-tabs.backup.json',
      ]);
    });
  });

describe('WebDAV native bookmark file', () => {
  async function setup(withBookmarks = true) {
    vi.useFakeTimers();
    const sync = new SyncWebDAVUtils();
    await sync.getConfig();
    const config = sync.createConfigItem({
      key: 'fixture',
      directory: 'tabs',
      bakDirectory: 'backup',
    } as any);
    const files = new Map<string, string>([
      ['tabs/__NiceTab_web_dav__.json', '[{"tagId":"remote-tabs"}]'],
      ['tabs/__NiceTab_settings_web_dav__.json', '{"remoteSyncWithBookmarks":false}'],
    ]);
    if (withBookmarks)
      files.set('tabs/__NiceTab_bookmarks_web_dav__.json', JSON.stringify(snapshot));
    const client = {
      exists: vi.fn(async (path: string) => files.has(path)),
      getFileContents: vi.fn(async (path: string) => files.get(path)),
      putFileContents: vi.fn(async (path: string, content: string) => {
        files.set(path, content);
        return true;
      }),
      copyFile: vi.fn(async (from: string, to: string) => {
        files.set(to, files.get(from)!);
      }),
    };
    vi.spyOn(sync, 'createDirectory').mockResolvedValue(true);
    vi.spyOn(sync, 'handleSyncResult').mockResolvedValue(undefined);
    return {
      sync,
      config,
      files,
      client,
      run: (mode: SyncType) =>
        sync.handleBySyncType(client as unknown as WebDAVClient, config, mode),
    };
  }
  it.each(['manual-pull-merge', 'auto-pull-force', 'auto-push-merge'] as SyncType[])(
    '%s shares the same native import and device opt-in boundary',
    async mode => {
      const { run } = await setup();
      await run(mode);
      expect(mocks.importBookmarks).toHaveBeenCalledTimes(1);
      expect(mocks.importBookmarks).toHaveBeenCalledWith(
        true,
        JSON.stringify(snapshot),
        mode,
      );
      expect(mocks.setSettings).toHaveBeenCalledWith(
        expect.objectContaining({ remoteSyncWithBookmarks: true }),
      );
      expect(mocks.tabList.importTags).toHaveBeenCalledWith(
        [{ tagId: 'remote-tabs' }],
        'merge',
      );
    },
  );
  it.each(['disabled', 'denied', 'legacy'] as const)(
    '%s keeps local native bookmarks and does not write an empty remote file',
    async state => {
      const { run, client } = await setup(state !== 'legacy');
      if (state === 'disabled') mocks.settings.remoteSyncWithBookmarks = false;
      if (state === 'denied')
        vi.mocked(fakeBrowser.permissions.contains).mockResolvedValue(false);
      await run('manual-pull-force');
      expect(mocks.importBookmarks).not.toHaveBeenCalled();
      expect(client.putFileContents).not.toHaveBeenCalled();
    },
  );
  it('copies the independent bookmark file into backup before replacing remote data', async () => {
    const { run, files, client } = await setup();
    await run('manual-push-force');
    expect(files.get('backup/__NiceTab_bookmarks_web_dav__.bak.json')).toBe(
      JSON.stringify(snapshot),
    );
    expect(client.copyFile.mock.invocationCallOrder.at(-1)!).toBeLessThan(
      client.putFileContents.mock.invocationCallOrder[0],
    );
    expect(files.get('tabs/__NiceTab_bookmarks_web_dav__.json')).toBe(
      JSON.stringify(snapshot),
    );
  });
  it('backup failure stops force push before writing any main files', async () => {
    const { run, client, files } = await setup();
    client.copyFile.mockRejectedValueOnce(Error('copy failed'));
    await expect(run('manual-push-force')).rejects.toThrow('copy failed');
    expect(client.putFileContents).not.toHaveBeenCalled();
    expect(files.get('tabs/__NiceTab_bookmarks_web_dav__.json')).toBe(
      JSON.stringify(snapshot),
    );
  });
});
