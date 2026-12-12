import styled from 'styled-components';
import { StyledCollectionPage } from '../components/CollectionPage.styled';

export const StyledEmptyBox = styled.div`
  @layer woootab-legacy {
    padding: 16px 0 40px;
  }
`;
export const StyledRecycleBinWrapper = styled(StyledCollectionPage)`
  @layer woootab-legacy {
    --record-action-width: 112px;
    --record-action-gap: 8px;
    --record-action-inset: 24px;
    .recycle-retention-note {
      margin: 24px 0 0;
      color: var(--collection-muted);
      font-size: 12px;
      line-height: 20px;
    }
    .warning-tip {
      margin-bottom: 24px;
      padding: 16px;
      border-radius: 8px;
      font-size: 14px;
    }
    .recycle-toolbar {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      min-height: 56px;
      padding: 12px var(--record-action-inset);
      margin-bottom: 24px;
      border: 1px solid var(--collection-line);
      border-radius: 8px;
      background: var(--collection-soft);
    }
    .recycle-selection {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--collection-muted);
      font-size: 14px;
    }
    .recycle-actions {
      display: grid;
      grid-template-columns: repeat(2, var(--record-action-width));
      align-items: center;
      justify-content: end;
      gap: var(--record-action-gap);
      flex: none;
      margin-left: auto;
    }
    .recycle-actions .nicetab-btn {
      width: var(--record-action-width);
      min-width: 0;
      height: 40px;
      padding: 0 12px;
    }
    .recycle-record-list {
      display: grid;
      gap: 16px;
    }
    .recycle-record {
      min-width: 0;
      border: 1px solid var(--collection-line);
      border-radius: 12px;
      background: var(--collection-paper);
    }
    .recycle-record-heading {
      display: grid;
      grid-template-columns: 40px minmax(0, 1fr) auto;
      align-items: center;
      gap: 16px;
      padding: 20px var(--record-action-inset);
    }
    .recycle-leading {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      color: var(--collection-purple);
    }
    .recycle-leading > .anticon {
      font-size: 20px;
      flex: none;
    }
    .recycle-record-copy {
      min-width: 0;
    }
    .recycle-record-copy h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .recycle-record-copy p {
      margin: 4px 0 0;
      color: var(--collection-muted);
      font-size: 12px;
      line-height: 20px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .recycle-record-tabs {
      min-width: 0;
      padding: 8px 24px 16px;
      border-top: 1px solid var(--collection-line);
    }
    .recycle-tab {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 40px;
      padding: 8px 0;
    }
    .recycle-tab button,
    .recycle-url {
      min-width: 0;
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      text-align: left;
      font: inherit;
      font-size: 14px;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .recycle-url {
      display: block;
      max-width: 100%;
      color: var(--collection-muted);
    }
    @media (max-width: 768px) {
      --record-action-inset: 16px;
      .recycle-record-heading {
        grid-template-columns: 40px minmax(0, 1fr);
      }
      .recycle-record-heading .recycle-actions {
        grid-column: 1/-1;
      }
      .recycle-record-tabs {
        padding-inline: 16px;
      }
    }
  }
`;
// 旧目录操作组件仍沿用此入口，不影响其他页面。
export const StyledTagNode = styled.div`
  @layer woootab-legacy {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    .tag-name {
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .action-btns {
      margin-left: auto;
    }
  }
`;
