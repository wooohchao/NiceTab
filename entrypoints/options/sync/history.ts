import type {
  SyncResultProps,
  SyncResultItemProps,
  SyncConfigWebDAVProps,
} from '~/entrypoints/types';
export type SyncHistoryRow = SyncResultItemProps & {
  provider: string;
  providerKey: string;
};
export function collectSyncHistory(
  gists: SyncResultProps,
  webdav: SyncConfigWebDAVProps,
): SyncHistoryRow[] {
  return [
    ...(['github', 'gitee'] as const).flatMap(key =>
      (gists[key] || []).map(row => ({
        ...row,
        provider: key === 'github' ? 'GitHub Gist' : 'Gitee Gist',
        providerKey: key,
      })),
    ),
    ...(webdav.configList || []).flatMap(config =>
      (config.syncResult || []).map(row => ({
        ...row,
        provider: config.label || 'WebDAV',
        providerKey: config.key,
      })),
    ),
  ].sort((a, b) => b.syncTime.localeCompare(a.syncTime));
}
