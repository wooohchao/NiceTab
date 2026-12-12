import styled from 'styled-components';
import { Drawer } from 'antd';
import { collectionPageStyles } from '../components/CollectionPage.styled';

export const StyledSnapshotContent = styled.div`
  @layer woootab-legacy {
    min-width: 0;
    .snapshot-summary {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      min-height: 56px;
      margin-bottom: 24px;
      padding: 12px 16px;
      background: var(--collection-soft);
      border: 1px solid var(--collection-line);
      border-radius: 8px;
      font-size: 14px;
      color: var(--collection-muted);
    }
    .snapshot-summary strong {
      font-size: 20px;
      color: inherit;
      font-weight: 600;
    }
    .snapshot-limit {
      margin-left: auto;
    }
    .snapshot-overview {
      margin-bottom: 24px;
      border: 1px solid var(--collection-line);
      border-radius: 12px;
      background: var(--collection-soft);
    }
    .snapshot-context {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px 24px;
      padding: 16px 24px;
    }
    .snapshot-context > div {
      flex: 1 1 280px;
      min-width: 0;
    }
    .snapshot-context h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      line-height: 24px;
    }
    .snapshot-context p {
      margin: 4px 0 0;
      max-width: 65ch;
      color: var(--collection-muted);
      font-size: 14px;
      line-height: 24px;
    }
    .snapshot-context > .nicetab-btn {
      margin-left: auto;
    }
    .snapshot-overview .snapshot-summary {
      margin: 0;
      padding: 12px 24px;
      border: 0;
      border-top: 1px solid var(--collection-line);
      border-radius: 0 0 12px 12px;
      background: var(--collection-paper);
    }
    .snapshot-list {
      display: grid;
      gap: 16px;
    }
    .snapshot-record {
      min-width: 0;
      padding: 24px;
      border: 1px solid var(--collection-line);
      border-radius: 12px;
      background: var(--collection-paper);
    }
    .snapshot-record-top {
      display: flex;
      align-items: center;
      gap: 16px;
      min-width: 0;
    }
    .snapshot-record-icon {
      display: grid;
      place-items: center;
      flex: 0 0 40px;
      width: 40px;
      height: 40px;
      border-radius: 8px;
      color: var(--collection-purple);
      background: var(--collection-selected);
      font-size: 20px;
    }
    .snapshot-heading {
      min-width: 0;
      flex: 1;
    }
    .snapshot-name {
      overflow: hidden;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .snapshot-time {
      margin: 4px 0 0;
      color: var(--collection-muted);
      font-size: 12px;
      line-height: 20px;
    }
    .snapshot-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 20px;
      padding-top: 16px;
      border-top: 1px solid var(--collection-line);
      color: var(--collection-muted);
      font-size: 12px;
      line-height: 20px;
    }
    .snapshot-mini-icons {
      display: flex;
      gap: 8px;
      margin-left: auto;
    }
    .snapshot-actions {
      flex: 0 0 auto;
    }
    .snapshot-actions .snapshot-more {
      width: 40px;
      padding: 0;
    }
    @media (max-width: 1100px) {
      .snapshot-record-top {
        align-items: flex-start;
        flex-wrap: wrap;
      }
      .snapshot-actions {
        margin-left: auto;
      }
    }
    @media (max-width: 768px) {
      .snapshot-heading {
        flex-basis: calc(100% - 56px);
      }
      .snapshot-record {
        padding: 16px;
      }
      .snapshot-context {
        padding: 16px;
      }
      .snapshot-overview .snapshot-summary {
        padding: 12px 16px;
      }
    }
  }
`;

export const StyledSnapshotDrawer = styled(Drawer)`
  @layer woootab-legacy {
    ${collectionPageStyles}
    font-family: Lexend, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
    background: var(--collection-paper);
    border-left: 1px solid var(--collection-line);
    .nicetab-drawer-header {
      padding: 24px;
      align-items: flex-start;
      background: var(--collection-soft);
      border-bottom: 1px solid var(--collection-line);
    }
    .nicetab-drawer-header-title,
    .nicetab-drawer-title {
      min-width: 0;
    }
    .snapshot-drawer-title {
      min-width: 0;
      font-size: 16px;
      font-weight: 400;
      line-height: 1.6;
    }
    .snapshot-drawer-eyebrow {
      color: var(--collection-muted);
      font-size: 12px;
    }
    .snapshot-drawer-title h2 {
      margin: 6px 0 0;
      font-size: 20px;
      line-height: 32px;
      font-weight: 600;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .snapshot-drawer-close {
      width: 40px;
      min-width: 40px;
      padding: 0;
      color: var(--collection-muted);
    }
    .nicetab-drawer-body {
      padding: 24px;
    }
    .snapshot-detail-notice {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 16px;
      margin-bottom: 20px;
      border: 1px solid var(--collection-line);
      border-radius: 8px;
      background: ${p => (p.theme.type === 'dark' ? '#322d3d' : '#f2f0f6')};
    }
    .snapshot-detail-notice > .anticon {
      flex: none;
      margin-top: 4px;
      font-size: 20px;
      color: var(--collection-muted);
    }
    .snapshot-detail-notice > div {
      min-width: 0;
    }
    .snapshot-detail-notice strong {
      font-size: 13px;
      font-weight: 600;
      line-height: 24px;
    }
    .snapshot-detail-notice p {
      margin: 4px 0 0;
      color: var(--collection-muted);
      font-size: 12px;
      line-height: 20px;
      overflow-wrap: anywhere;
    }
    .detail-loose-heading {
      margin: 0;
      padding: 20px 0 8px;
      color: var(--collection-muted);
      font-size: 12px;
      font-weight: 600;
      line-height: 1.6;
    }
  }
`;

export const StyledGroupItem = styled.div`
  @layer woootab-legacy {
    min-width: 0;
    width: 100%;
    margin-bottom: 4px;
    &.collapsed .detail-tab-list {
      display: none;
    }
    .detail-group-header {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      border: 0;
      border-radius: 8px;
      padding: 20px 0 8px;
      background: transparent;
      color: var(--collection-muted);
      text-align: left;
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      line-height: 1.6;
      cursor: pointer;
    }
    .detail-group-header:hover {
      color: var(--collection-accent-ink);
    }
    .detail-group-header:focus-visible {
      outline: 2px solid var(--collection-accent-ink);
      outline-offset: 2px;
    }
    .detail-collapse-icon {
      display: flex;
      align-items: center;
      width: 16px;
      flex: none;
    }
    .detail-group-color {
      width: 12px;
      height: 12px;
      border-radius: 3px;
      flex: none;
    }
    .detail-group-title {
      min-width: 0;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .detail-tab-list {
      display: block;
    }
    .detail-tab-item {
      min-width: 0;
    }
    .detail-tab-color {
      display: none;
    }
  }
`;

export const StyledTabRow = styled.div`
  @layer woootab-legacy {
    display: flex;
    align-items: center;
    box-sizing: border-box;
    min-width: 0;
    width: 100%;
    padding: 16px 0;
    gap: 12px;
    border-bottom: 1px solid var(--collection-line);
    .detail-tab-content {
      min-width: 0;
      flex: 1;
    }
    .detail-tab-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 16px;
      line-height: 1.6;
      font-weight: 500;
    }
    .detail-tab-url {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--collection-muted);
      font-size: 12px;
      line-height: 1.6;
    }
    .detail-pinned-label {
      flex: none;
      padding: 2px 8px;
      border-radius: 4px;
      color: var(--collection-muted);
      background: var(--collection-soft);
      font-size: 12px;
      line-height: 20px;
    }
  }
`;
