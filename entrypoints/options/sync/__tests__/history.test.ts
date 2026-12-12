import { describe, expect, it } from 'vitest';
import { collectSyncHistory } from '../history';
import type { SyncConfigItemWebDAVProps } from '~/entrypoints/types';

describe('跨连接真实同步历史', () => {
  it('聚合两种Gist与多个WebDAV，附稳定来源并按时间排序，不改变原记录', () => {
    const row = (syncTime: string) => ({
      syncTime,
      syncType: 'manual-push-merge' as const,
      syncResult: 'success',
    });
    const first = row('2026-12-11 08:00');
    const result = collectSyncHistory(
      { github: [first], gitee: [row('2026-12-11 09:00')] },
      {
        configList: [
          { key: 'dav-a', label: '私人存储', syncResult: [row('2026-12-11 07:00')] },
          { key: 'dav-b', label: '团队存储', syncResult: [row('2026-12-11 10:00')] },
        ] as SyncConfigItemWebDAVProps[],
      },
    );
    expect(result.map(item => [item.providerKey, item.provider])).toEqual([
      ['dav-b', '团队存储'],
      ['gitee', 'Gitee Gist'],
      ['github', 'GitHub Gist'],
      ['dav-a', '私人存储'],
    ]);
    expect(first).toEqual(row('2026-12-11 08:00'));
  });
});
