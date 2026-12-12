import styled, { css } from 'styled-components';

export const collectionPageStyles = css`
  --collection-line: ${p => (p.theme.type === 'dark' ? '#413a4d' : '#e5e2eb')};
  --collection-soft: ${p => (p.theme.type === 'dark' ? '#23212a' : '#faf9fc')};
  --collection-paper: ${p => (p.theme.type === 'dark' ? '#292631' : '#fff')};
  --collection-muted: ${p => (p.theme.type === 'dark' ? '#b9b5c7' : '#616875')};
  --collection-purple: var(
    --workspace-button-fill,
    ${p => (p.theme.type === 'dark' ? '#8150c4' : '#673ab7')}
  );
  --collection-accent-ink: var(
    --workspace-accent-ink,
    ${p => (p.theme.type === 'dark' ? '#dfcaff' : '#542b9e')}
  );
  --collection-selected: ${p => (p.theme.type === 'dark' ? '#3d304f' : '#eee8f8')};
  --collection-control-line: ${p => (p.theme.type === 'dark' ? '#63596e' : '#d8d3e0')};
  color: ${p => (p.theme.type === 'dark' ? '#eceaf2' : '#303641')};
  font-size: 16px;
  line-height: 1.6;
  min-width: 0;
  .collection-page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 16px;
    min-height: 40px;
    padding: 0 0 24px;
    margin-bottom: 24px;
    border-bottom: 1px solid var(--collection-line);
  }
  .collection-page-title {
    margin: 0;
    color: inherit;
    font-size: 20px;
    font-weight: 600;
    line-height: 32px;
  }
  .collection-page-description {
    margin: 4px 0 0;
    color: var(--collection-muted);
    font-size: 14px;
    line-height: 24px;
  }
  .collection-breadcrumb {
    min-height: 24px;
    margin-bottom: 16px;
    color: var(--collection-muted);
    font-size: 12px;
  }
  .nicetab-btn {
    height: 40px;
    padding: 0 16px;
    border-radius: 8px;
    box-shadow: none;
    font-size: 14px;
    font-weight: 500;
  }
  .nicetab-btn-default {
    border-color: var(--collection-control-line);
    background: var(--collection-paper);
  }
  .nicetab-btn-primary:not(:disabled) {
    background: var(--collection-purple);
    border-color: var(--collection-purple);
  }
  .nicetab-btn-link {
    color: var(--collection-accent-ink);
  }
  .nicetab-btn:focus-visible {
    outline: 2px solid var(--collection-accent-ink);
    outline-offset: 2px;
  }
  .nicetab-input,
  .nicetab-input-affix-wrapper,
  .nicetab-select-selector {
    border-radius: 8px;
    border-color: var(--collection-control-line);
    box-shadow: none;
    font-size: 14px;
  }
  .nicetab-empty {
    margin: 0;
    padding: 48px 24px;
    border: 1px solid var(--collection-line);
    border-radius: 12px;
    background: var(--collection-paper);
  }
  .nicetab-empty-description {
    margin-top: 16px;
    color: var(--collection-muted);
    font-size: 14px;
  }
`;

export const StyledCollectionPage = styled.div`
  @layer woootab-legacy {
    ${collectionPageStyles}
    width: 100%;
    min-width: 0;
    margin: 0 auto;
  }
`;

export const StyledCollectionLayout = styled(StyledCollectionPage)`
  @layer woootab-legacy {
    display: grid;
    grid-template-columns: var(--workspace-sidebar-width, 264px) minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) 40px;
    gap: 0;
    padding: 0 12px 12px 0;
    height: 100%;
    min-height: 0;
    .collection-sidebar-toggle {
      grid-column: 1/-1;
      grid-row: 2;
      width: 40px;
      padding: 0;
      justify-self: start;
      color: var(--collection-muted);
    }
    &.sidebar-collapsed {
      grid-template-columns: 0 minmax(0, 1fr);
    }
    &.sidebar-collapsed .collection-sidebar {
      padding: 0;
      visibility: hidden;
    }
    .collection-sidebar {
      grid-column: 1;
      grid-row: 1;
      min-width: 0;
      min-height: 0;
      overflow-y: auto;
      padding: 20px 16px;
    }
    .collection-sidebar-title {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 40px;
      margin: 0 0 16px;
      padding: 0 12px;
      font-size: 16px;
      font-weight: 600;
    }
    .collection-sidebar-search {
      height: 40px;
      padding: 8px 12px;
      margin-bottom: 16px;
      background: var(--collection-paper);
    }
    .collection-sidebar .nicetab-menu {
      border: 0;
      background: transparent;
    }
    .collection-sidebar .nicetab-menu-item {
      display: flex;
      align-items: center;
      width: 100%;
      height: 44px;
      line-height: 24px;
      margin: 0 0 4px;
      padding: 8px 12px !important;
      border-radius: 8px;
      color: var(--collection-muted);
      font-size: 14px;
    }
    .collection-sidebar .nicetab-menu-item-selected {
      background: var(--collection-purple);
      color: #fff;
    }
    .collection-sidebar .nicetab-menu-title-content {
      flex: 1;
      min-width: 0;
    }
    .collection-sidebar .nicetab-menu-item-icon {
      font-size: 20px;
    }
    .collection-menu-label {
      width: 100%;
      display: flex;
      gap: 12px;
      align-items: center;
      min-width: 0;
    }
    .collection-menu-label > span:first-child {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    .collection-menu-count {
      margin-left: auto;
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }
    .collection-body {
      grid-column: 2;
      grid-row: 1;
      min-width: 0;
      min-height: 0;
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 24px 32px 40px;
      border-radius: 20px;
      background: var(--collection-paper);
      box-shadow: inset 0 0 0 1px var(--collection-line);
    }
    .collection-body-inner {
      /* 原型admin-inner上限1280含左右32px；此处为其内容区。 */
      max-width: 1216px;
      margin: 0;
      min-width: 0;
    }
    @media (max-width: 900px) {
      grid-template-columns: 220px minmax(0, 1fr);
      .collection-body {
        padding: 24px 20px 40px;
      }
    }
    @media (max-width: 700px) {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto minmax(0, 1fr) 40px;
      .collection-body {
        grid-column: 1;
        grid-row: 2;
      }
      .collection-sidebar-toggle {
        grid-row: 3;
      }
      &.sidebar-collapsed {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: 0 minmax(0, 1fr) 40px;
      }
      .collection-sidebar {
        padding: 12px;
        max-height: 210px;
      }
      .collection-sidebar-title {
        display: none;
      }
      .collection-sidebar-search {
        margin-bottom: 8px;
      }
      .collection-sidebar .nicetab-menu {
        display: flex;
        overflow-x: auto;
      }
      .collection-sidebar .nicetab-menu-item {
        flex: 0 0 auto;
        width: auto;
        margin-right: 4px;
      }
    }
  }
`;
