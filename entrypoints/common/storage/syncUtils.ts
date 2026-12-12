import dayjs from 'dayjs';
import type {
  SyncRemoteType,
  SyncConfigItemProps,
  SyncConfigProps,
  SyncResultItemProps,
  SyncResultProps,
  SyncStatus,
  SyncStatusProps,
  SyncType,
} from '~/entrypoints/types';
import { eventEmitter } from '~/entrypoints/common/hooks/global';
import {
  extContentImporter,
  fetchApi,
  sendRuntimeMessage,
  sanitizeContent,
  omit,
} from '~/entrypoints/common/utils';
import { reloadOtherAdminPage } from '~/entrypoints/common/tabs';
import {
  ENUM_SETTINGS_PROPS,
  fetchErrorMessageOptions,
  SUCCESS_KEY,
  FAILED_KEY,
  syncTypeMap,
  defaultLanguage,
  syncExcludedSettingsProps,
} from '~/entrypoints/common/constants';
import { getCreatedIntl } from '~/entrypoints/common/locale';
import Store from './instanceStore';
import { captureBookmarkSnapshot, importSyncedBookmarks } from './bookmarkSync';

type GistFilesProps = {
  [key: string]: {
    content: string;
    size: number;
    raw_url: string;
    truncated: boolean;
  };
};

type GistResponseItemProps = {
  id: string;
  description: string;
  public: boolean;
  files: GistFilesProps;
  created_at: string;
  updated_at: string;
  truncated: boolean;
};

const { REMOTE_SYNC_WITH_SETTINGS, REMOTE_SYNC_WITH_BOOKMARKS } = ENUM_SETTINGS_PROPS;

export default class SyncUtils {
  storageConfigKey: `local:${string}` = 'local:syncConfig';
  storageResultKey: `local:${string}` = 'local:syncResult';
  storageStatusKey: `local:${string}` = 'local:syncStatus';
  initialConfig: SyncConfigProps = {
    gitee: {
      accessToken: '',
      gistId: '',
      filename: '',
      autoSync: false,
    },
    github: {
      accessToken: '',
      gistId: '',
      filename: '',
      autoSync: false,
    },
  };
  config: SyncConfigProps = this.initialConfig;
  syncStatus: SyncStatusProps = {
    gitee: 'idle',
    github: 'idle',
  };
  syncResult: SyncResultProps = {
    gitee: [],
    github: [],
  };
  apiBaseUrl = {
    gitee: 'https://gitee.com/api/v5/gists',
    github: 'https://api.github.com/gists',
  };
  gistDescKey = 'woootab-sync';
  gistDescBackupKey = 'woootab-backup';

  gistFileNameConfig = {
    tabList: 'woootab-tabs.json',
    settings: 'woootab-settings.json',
    bookmarks: 'woootab-bookmarks.json',
  };
  private legacyFileNames = {
    tabList: '__NiceTab_gist__.json',
    settings: '__NiceTab_settings_gist__.json',
    bookmarks: '__NiceTab_bookmarks_gist__.json',
  };

  private getGistDescription(remoteType: SyncRemoteType, backup = false) {
    const configured = backup
      ? this.config[remoteType]?.bakFilename
      : this.config[remoteType]?.filename;
    const legacy = backup ? '__NiceTab_gist_key_bak__' : '__NiceTab_gist_key__';
    return configured && configured !== legacy
      ? configured
      : backup
        ? this.gistDescBackupKey
        : this.gistDescKey;
  }

  private findGist(
    gists: GistResponseItemProps[],
    remoteType: SyncRemoteType,
    backup = false,
  ) {
    const description = this.getGistDescription(remoteType, backup);
    const defaultDescription = backup ? this.gistDescBackupKey : this.gistDescKey;
    return (
      gists.find(gist => gist.description === description) ||
      (description === defaultDescription
        ? gists.find(
            gist =>
              gist.description ===
              (backup ? '__NiceTab_gist_key_bak__' : '__NiceTab_gist_key__'),
          )
        : undefined)
    );
  }

  private getGistFile(
    files: GistFilesProps | undefined,
    type: keyof typeof this.gistFileNameConfig,
  ) {
    const name = this.gistFileNameConfig[type];
    return (
      files?.[name] ||
      files?.[name.replace('.json', '.backup.json')] ||
      files?.[this.legacyFileNames[type]]
    );
  }

  // PATCH 按旧文件键指定新 filename，在同一个 Gist 中改名，不复制出重复文件。
  private getWriteFiles(
    files: Record<string, { content: string }>,
    existing: GistFilesProps = {},
    backup = false,
  ) {
    const result: Record<string, { content: string; filename?: string }> = {};
    for (const type of Object.keys(
      this.gistFileNameConfig,
    ) as (keyof typeof this.gistFileNameConfig)[]) {
      const source = this.gistFileNameConfig[type];
      if (!files[source]) continue;
      const destination = backup ? source.replace('.json', '.backup.json') : source;
      const previous = [destination, source, this.legacyFileNames[type]].find(
        name => existing[name],
      );
      const key = previous || destination;
      result[key] =
        key === destination ? files[source] : { ...files[source], filename: destination };
    }
    return result;
  }

  constructor() {
    this.getConfig();
  }

  async getConfig() {
    let config = await storage.getItem<SyncConfigProps>(this.storageConfigKey);
    this.config = { ...this.initialConfig, ...config };
    return { ...this.initialConfig, ...config };
  }
  async setConfig(config: SyncConfigProps) {
    const { gitee, github } = this.config || {};
    const oldGithubConfig = { ...github };
    const oldGiteeConfig = { ...gitee };
    const newGithubConfig = {
      ...this.initialConfig.github,
      ...this.config.github,
      ...config.github,
    };
    const newGiteeConfig = {
      ...this.initialConfig.gitee,
      ...this.config.gitee,
      ...config.gitee,
    };
    // 修改 access token, 则清空 gistId 和 同步记录
    if (
      newGithubConfig?.accessToken !== oldGithubConfig?.accessToken ||
      newGithubConfig?.filename !== oldGithubConfig?.filename
    ) {
      newGithubConfig.gistId = '';
      await this.clearSyncResult('github');
    }
    if (
      newGiteeConfig?.accessToken !== oldGiteeConfig?.accessToken ||
      newGiteeConfig?.filename !== oldGiteeConfig?.filename
    ) {
      newGiteeConfig.gistId = '';
      await this.clearSyncResult('gitee');
    }

    this.config = { github: newGithubConfig, gitee: newGiteeConfig };
    return await storage.setItem<SyncConfigProps>(this.storageConfigKey, this.config);
  }
  async setConfigByType(remoteType: SyncRemoteType, config: SyncConfigItemProps) {
    const currConfig = { ...this.initialConfig[remoteType], ...this.config[remoteType] };
    this.config[remoteType] = { ...currConfig, ...config };
    return await storage.setItem<SyncConfigProps>(this.storageConfigKey, this.config);
  }
  async getSyncStatus() {
    const syncStatus = await storage.getItem<SyncStatusProps>(this.storageStatusKey);
    this.syncStatus = { gitee: 'idle', github: 'idle', ...syncStatus };
    return this.syncStatus;
  }
  async setSyncStatus(type: SyncRemoteType, status: SyncStatus) {
    this.syncStatus[type] = status;
    await storage.setItem<SyncStatusProps>(this.storageStatusKey, this.syncStatus);
    eventEmitter.emit('sync:sync-status-change--gist', {
      type,
      status,
    });
    sendRuntimeMessage({
      msgType: 'sync:sync-status-change--gist',
      data: {
        type,
        status,
      },
      targetPageContexts: ['optionsPage'],
    });
  }
  async getSyncResult() {
    let result = await storage.getItem<SyncResultProps>(this.storageResultKey);
    this.syncResult = result || {};

    return this.syncResult;
  }
  async addSyncResult(remoteType: SyncRemoteType, currResult: SyncResultItemProps) {
    const syncResult = await this.getSyncResult();
    const _syncResultList = [currResult, ...(syncResult[remoteType] || [])];
    // 最多保留 50 条
    this.syncResult[remoteType] = _syncResultList.slice(0, 50);
    return await storage.setItem<SyncResultProps>(this.storageResultKey, this.syncResult);
  }
  async clearSyncResult(remoteType: SyncRemoteType) {
    this.syncResult[remoteType] = [];
    return await storage.setItem<SyncResultProps>(this.storageResultKey, this.syncResult);
  }

  // 获取需要同步的内容
  async getSyncContent() {
    const tagList = await Store.tabListUtils.exportTags();
    const settings = await Store.settingsUtils.getSettings();
    let content = '[]';
    let settingsContent = '{}';
    try {
      content = JSON.stringify(tagList);
      settingsContent = JSON.stringify(settings);
    } catch (error) {
      console.error(error);
    }
    const bookmarks = await captureBookmarkSnapshot(
      !!settings[REMOTE_SYNC_WITH_BOOKMARKS],
    );
    return {
      tabList: content,
      settings: settingsContent,
      bookmarks: bookmarks ? JSON.stringify(bookmarks) : undefined,
    };
  }
  // 获取同步参数；更新时传入现有文件，原地迁移旧名称。
  async getApiParams(remoteType: SyncRemoteType, existingFiles?: GistFilesProps) {
    const localSettings = await Store.settingsUtils.getSettings();
    let contentResult = await this.getSyncContent();
    // 需要注意，如果title中包含emoji字符，提交gist接口会报错，所以将emoji标签给过滤掉
    const tabListContent = sanitizeContent(contentResult?.tabList) || '[]';

    const files = {
      [this.gistFileNameConfig.tabList]: {
        content: tabListContent,
      },
    };
    if (contentResult.bookmarks !== undefined) {
      files[this.gistFileNameConfig.bookmarks] = { content: contentResult.bookmarks };
    }
    if (localSettings[REMOTE_SYNC_WITH_SETTINGS]) {
      files[this.gistFileNameConfig.settings] = {
        content: contentResult.settings,
      };
    }
    return {
      description: this.getGistDescription(remoteType),
      files: this.getWriteFiles(files, existingFiles),
    };
  }
  async getGistsList(remoteType: SyncRemoteType): Promise<GistResponseItemProps[]> {
    const { accessToken } = this.config[remoteType] || {};
    if (!accessToken) return [];

    const data = await fetchApi(
      this.apiBaseUrl[remoteType],
      {},
      {
        headers: {
          Authorization: `token ${accessToken}`,
        },
      },
    );

    return (data as GistResponseItemProps[]) || [];
  }
  async getGistById(remoteType: SyncRemoteType): Promise<GistResponseItemProps> {
    const { accessToken, gistId } = this.config[remoteType] || {};
    if (!accessToken) return {} as GistResponseItemProps;

    const url = `${this.apiBaseUrl[remoteType]}/${gistId}`;
    const data = await fetchApi(
      url,
      { id: gistId },
      {
        headers: {
          Authorization: `token ${accessToken}`,
        },
      },
    );

    return (data as GistResponseItemProps) || {};
  }
  async createGist(remoteType: SyncRemoteType): Promise<GistResponseItemProps> {
    const { accessToken } = this.config[remoteType] || {};
    if (!accessToken) return {} as GistResponseItemProps;

    const params = await this.getApiParams(remoteType);

    const data = await fetchApi(this.apiBaseUrl[remoteType], params, {
      method: 'POST',
      headers: {
        Authorization: `token ${accessToken}`,
      },
    });

    return (data as GistResponseItemProps) || {};
  }
  async updateGist(
    remoteType: SyncRemoteType,
    currentGistData?: GistResponseItemProps,
  ): Promise<GistResponseItemProps> {
    const { accessToken, gistId } = this.config[remoteType] || {};
    if (!accessToken) return {} as GistResponseItemProps;

    const url = `${this.apiBaseUrl[remoteType]}/${gistId}`;
    const params = await this.getApiParams(remoteType, currentGistData?.files);

    const data = await fetchApi(
      url,
      { ...params, id: gistId },
      {
        method: 'PATCH',
        headers: {
          Authorization: `token ${accessToken}`,
        },
      },
    );

    return (data as GistResponseItemProps) || {};
  }

  // 推送前保留远程数据，备份 Gist 与主 Gist 使用不同文件名。
  async backupRemoteData(
    remoteType: SyncRemoteType,
    currentGistData: GistResponseItemProps,
  ) {
    const settings = await Store.settingsUtils.getSettings();
    const mustBackupBookmarks =
      !!this.getGistFile(currentGistData.files, 'bookmarks') &&
      !!(await captureBookmarkSnapshot(!!settings[REMOTE_SYNC_WITH_BOOKMARKS]));
    try {
      const { accessToken } = this.config[remoteType] || {};
      if (!accessToken || !currentGistData?.id) return;

      // 获取备份描述标识
      const backupDesc = this.getGistDescription(remoteType, true);

      // 查找已有的备份 Gist
      const allGists = await this.getGistsList(remoteType);
      const backupGist = this.findGist(allGists, remoteType, true);
      if (mustBackupBookmarks && backupGist?.id === currentGistData.id)
        throw new Error('sync.bookmarks.writeFailed');

      // 构建备份文件内容（从当前 Gist 复制）
      const files: Record<string, { content: string }> = {};
      const currentFiles = currentGistData.files || {};

      const tabListFile = this.getGistFile(currentFiles, 'tabList');
      if (tabListFile) {
        files[this.gistFileNameConfig.tabList] = { content: tabListFile.content || '[]' };
      }
      const settingsFile = this.getGistFile(currentFiles, 'settings');
      if (settingsFile) {
        files[this.gistFileNameConfig.settings] = {
          content: settingsFile.content || '{}',
        };
      }

      const bookmarkFile = this.getGistFile(currentFiles, 'bookmarks');
      if (bookmarkFile)
        files[this.gistFileNameConfig.bookmarks] = {
          content: await this.readBookmarkFile(bookmarkFile),
        };

      const params = {
        description: backupDesc,
        files: this.getWriteFiles(files, backupGist?.files, true),
      };

      if (backupGist?.id) {
        // 更新已有备份
        const url = `${this.apiBaseUrl[remoteType]}/${backupGist.id}`;
        const backup = await fetchApi(
          url,
          { ...params, id: backupGist.id },
          {
            method: 'PATCH',
            headers: {
              Authorization: `token ${accessToken}`,
            },
          },
        );
        if (mustBackupBookmarks && !(backup as { id?: string })?.id)
          throw new Error('sync.bookmarks.writeFailed');
      } else {
        // 创建新备份
        const backup = await fetchApi(this.apiBaseUrl[remoteType], params, {
          method: 'POST',
          headers: {
            Authorization: `token ${accessToken}`,
          },
        });
        if (mustBackupBookmarks && !(backup as { id?: string })?.id)
          throw new Error('sync.bookmarks.writeFailed');
      }
    } catch (error) {
      if (mustBackupBookmarks) throw error;
      // 未写入书签时保留旧列表备份的错误处理。
      console.error('备份远程数据失败:', error);
    }
  }

  async readBookmarkFile(file: GistFilesProps[string]) {
    if (file.truncated) {
      if (!file.raw_url || file.size > 10 * 1024 * 1024)
        throw new Error('sync.bookmarks.invalid');
      const content = await fetchApi(file.raw_url, {}, {}, 'text');
      if (typeof content !== 'string' || !content)
        throw new Error('sync.bookmarks.invalid');
      return content;
    }
    if (typeof file.content !== 'string' || !file.content)
      throw new Error('sync.bookmarks.invalid');
    return file.content;
  }

  // 根据syncType执行不同的操作
  async handleBySyncType(
    remoteType: SyncRemoteType,
    syncType: SyncType,
    gistData: GistResponseItemProps,
  ) {
    // 如果没有gist数据，则直接输出失败结果
    if (!gistData?.id) {
      await this.handleSyncResult(remoteType, syncType, gistData);
      return;
    }
    let result: GistResponseItemProps = {} as GistResponseItemProps;
    if (
      syncType === syncTypeMap.MANUAL_PUSH_FORCE ||
      syncType === syncTypeMap.AUTO_PUSH_FORCE
    ) {
      await this.backupRemoteData(remoteType, gistData);
      result = await this.updateGist(remoteType, gistData);
    } else {
      const localSettings = await Store.settingsUtils.getSettings();
      const { files } = gistData || {};
      const bookmarkFile = this.getGistFile(files, 'bookmarks');
      if (
        localSettings[REMOTE_SYNC_WITH_BOOKMARKS] &&
        bookmarkFile &&
        (await browser.permissions.contains({ permissions: ['bookmarks'] }))
      ) {
        await importSyncedBookmarks(
          true,
          await this.readBookmarkFile(bookmarkFile),
          syncType,
        );
      }
      let fileContent = '';
      const settingsFileInfo = this.getGistFile(files, 'settings');
      const fileInfo = this.getGistFile(files, 'tabList');

      // https://docs.github.com/en/rest/gists/gists#truncation
      // 通过 raw_url 获取的文件内容小于 10M
      if (fileInfo?.truncated && fileInfo?.raw_url) {
        // 如果内容大小超过 10M，则取消合并到本地
        if (fileInfo.size && fileInfo.size > 10 * 1024 * 1024) {
          const createdIntl = getCreatedIntl(localSettings.language || defaultLanguage);
          await this.handleSyncResult(
            remoteType,
            syncType,
            result,
            createdIntl.formatMessage({ id: 'sync.reason.contentTooLarge' }),
          );
          return;
        }
        fileContent =
          ((await fetchApi(fileInfo?.raw_url, {}, {}, 'text')) as string) || '';
      } else {
        fileContent = fileInfo?.content || '';
      }

      if (
        !!fileContent &&
        (syncType === syncTypeMap.MANUAL_PULL_FORCE ||
          syncType === syncTypeMap.AUTO_PULL_FORCE)
      ) {
        await Store.tabListUtils.clearAll();
      }

      if (!!settingsFileInfo?.content && localSettings[REMOTE_SYNC_WITH_SETTINGS]) {
        try {
          let settings = JSON.parse(settingsFileInfo?.content || '{}');
          if (
            syncType === syncTypeMap.MANUAL_PUSH_MERGE ||
            syncType === syncTypeMap.AUTO_PUSH_MERGE
          ) {
            const localSettings = await Store.settingsUtils.getSettings();
            settings = {
              ...localSettings,
              // 自动同步相关配置，本地优先级高于远程（防止其他设备的设置覆盖本地的配置）
              ...omit(settings, syncExcludedSettingsProps),
            };
          }
          settings[REMOTE_SYNC_WITH_BOOKMARKS] =
            !!localSettings[REMOTE_SYNC_WITH_BOOKMARKS];
          await Store.settingsUtils.setSettings(settings);
          sendRuntimeMessage({
            msgType: 'setLocale',
            data: { locale: settings.language },
          });
        } catch (error) {
          console.error(error);
        }
      }
      const tagList = extContentImporter.niceTab(fileContent || '');
      await Store.tabListUtils.importTags(tagList, 'merge');
      if (
        syncType === syncTypeMap.MANUAL_PUSH_MERGE ||
        syncType === syncTypeMap.AUTO_PUSH_MERGE
      ) {
        await this.backupRemoteData(remoteType, gistData);
        result = await this.updateGist(remoteType, gistData);
      } else {
        result = { id: gistData?.id } as GistResponseItemProps;
      }
    }

    await this.handleSyncResult(remoteType, syncType, result);
    reloadOtherAdminPage();
  }
  // 处理同步结果并保存
  async handleSyncResult(
    remoteType: SyncRemoteType,
    syncType: SyncType,
    result: GistResponseItemProps,
    reason?: string,
  ) {
    // gitee 请求接口返回的 updated_at 时间有时候不更新，还是使用本地时间吧
    // const syncTime = dayjs(result?.updated_at || result?.created_at).format('YYYY-MM-DD HH:mm:ss');
    const syncTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
    await this.addSyncResult(remoteType, {
      syncType,
      syncTime,
      syncResult: reason || !result.id ? FAILED_KEY : SUCCESS_KEY,
      reason,
    });
  }

  // 格式化错误信息
  formatErrorMsg(errorMsg: string, createdIntl: ReturnType<typeof getCreatedIntl>) {
    if (errorMsg.startsWith('sync.bookmarks.'))
      return createdIntl.formatMessage({ id: errorMsg });
    const messageItem = fetchErrorMessageOptions.find(item => errorMsg === item.type);
    if (messageItem?.messageId) {
      return createdIntl.formatMessage({ id: messageItem.messageId });
    }
    return (
      errorMsg ||
      createdIntl.formatMessage(
        { id: `common.actionFailed` },
        { action: createdIntl.formatMessage({ id: 'common.sync' }) },
      )
    );
  }

  // 开始同步入口
  async syncStart(remoteType: SyncRemoteType, syncType: SyncType) {
    const { accessToken, gistId } = this.config[remoteType] || {};
    if (!accessToken) return;
    if (this.syncStatus[remoteType] === 'syncing') return;
    this.setSyncStatus(remoteType, 'syncing');

    try {
      const handleWholeProcess = async () => {
        const allGists = await this.getGistsList(remoteType);
        const gistData = this.findGist(allGists, remoteType);
        const isExist = gistData && gistData.id;

        if (isExist) {
          await this.setConfigByType(remoteType, { gistId: gistData.id });
          // 这里需要注意，github API 列表中并不返回文件内容（gitee API 在列表中依然返回content内容）
          // 因此为了保持逻辑一致性，全都通过id来手动获取一遍内容
          const gistDataById = await this.getGistById(remoteType);
          await this.handleBySyncType(remoteType, syncType, gistDataById);
        } else {
          const data = await this.createGist(remoteType);
          await this.setConfigByType(remoteType, { gistId: data.id || '' });
          await this.handleSyncResult(remoteType, syncType, data);
        }
      };
      if (gistId) {
        let gistData: GistResponseItemProps | undefined;
        try {
          gistData = await this.getGistById(remoteType);
        } catch (err) {
          console.log('getGistById-err', err);
          await handleWholeProcess();
        }
        // A failed native import must not repeat and replace its pre-import backup.
        if (gistData) await this.handleBySyncType(remoteType, syncType, gistData);
      } else {
        await handleWholeProcess();
      }
    } catch (error: any) {
      const settings = await Store.settingsUtils.getSettings();
      const createdIntl = getCreatedIntl(settings.language || defaultLanguage);
      await this.handleSyncResult(
        remoteType,
        syncType,
        {} as GistResponseItemProps,
        this.formatErrorMsg(error.message, createdIntl),
      );
    }

    this.setSyncStatus(remoteType, 'idle');
  }

  // 自动同步
  async autoSyncStart(data: { syncType: SyncType }) {
    const { syncType } = data || {};
    await this.getConfig();
    const remoteTypes: SyncRemoteType[] = ['github', 'gitee'];
    for (const remoteType of remoteTypes) {
      if (syncType.startsWith('auto-') && !this.config[remoteType]?.autoSync) continue;
      await this.syncStart(remoteType as SyncRemoteType, syncType);
    }
  }
}
