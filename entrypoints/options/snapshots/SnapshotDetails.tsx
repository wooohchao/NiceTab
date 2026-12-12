import { Fragment, useCallback, useState } from 'react';
import { RightOutlined, DownOutlined } from '@ant-design/icons';
import { classNames } from '~/entrypoints/common/utils';
import { useIntlUtls } from '~/entrypoints/common/hooks/global';
import type {
  SnapshotRecord,
  WindowSnapshotGroup,
  WindowSnapshotTab,
} from '~/entrypoints/types';
import Favicon from '~/entrypoints/common/components/Favicon';
import { StyledGroupItem, StyledTabRow } from './Snapshots.styled';

function TabRow({ tab }: { tab: WindowSnapshotTab }) {
  const { $fmt } = useIntlUtls();
  return (
    <StyledTabRow className="drawer-tab">
      <Favicon pageUrl={tab.url} favIconUrl={tab.favIconUrl} size={24} />
      <div className="detail-tab-content">
        <strong className="detail-tab-title" title={tab.title || tab.url}>
          {tab.title || tab.url}
        </strong>
        <small className="detail-tab-url" title={tab.url}>
          {tab.url}
        </small>
      </div>
      {tab.pinned && (
        <span className="detail-pinned-label">{$fmt('snapshots.pinned')}</span>
      )}
    </StyledTabRow>
  );
}

function GroupItem({ group }: { group: WindowSnapshotGroup }) {
  const { $fmt } = useIntlUtls();
  const [collapsed, setCollapsed] = useState(group.collapsed);

  const onToggle = useCallback(() => {
    setCollapsed(value => !value);
  }, []);

  return (
    <StyledGroupItem className={classNames(collapsed && 'collapsed')}>
      <button
        type="button"
        className="detail-group-header"
        aria-expanded={!collapsed}
        onClick={onToggle}
      >
        <div className="detail-collapse-icon">
          {collapsed ? <RightOutlined /> : <DownOutlined />}
        </div>
        <span className="detail-group-color" style={{ backgroundColor: group.color }} />
        <span
          className="detail-group-title"
          title={group.title || $fmt('common.unnamed')}
        >
          {group.title || $fmt('common.unnamed')}
        </span>
      </button>
      <div className="detail-tab-list">
        {group.tabs.map(tab => (
          <div className="detail-tab-item" key={tab.id}>
            <span className="detail-tab-color" style={{ backgroundColor: group.color }} />
            <TabRow tab={tab} />
          </div>
        ))}
      </div>
    </StyledGroupItem>
  );
}

export default function SnapshotDetails({
  record,
}: {
  record: Pick<SnapshotRecord, 'items'>;
}) {
  const { $fmt } = useIntlUtls();
  return (
    <div className="snapshot-details">
      {record.items.map((item, index) => {
        if (item.type === 'group') {
          return <GroupItem key={item.id} group={item} />;
        }
        const previous = record.items[index - 1];
        const startsSection =
          !previous || previous.type === 'group' || previous.pinned !== item.pinned;
        return (
          <Fragment key={item.id}>
            {startsSection && (
              <h3 className="detail-loose-heading drawer-section-title">
                {$fmt(item.pinned ? 'workspace.panelPinned' : 'snapshots.ungrouped')}
              </h3>
            )}
            <TabRow tab={item} />
          </Fragment>
        );
      })}
    </div>
  );
}
