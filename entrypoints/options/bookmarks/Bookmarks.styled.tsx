import styled from 'styled-components';

export const BookmarksLayout = styled.section`
  @layer woootab-legacy {
    --bookmarks-sidebar-width: var(--left, 264px);
    --bm-text: ${props => (props.theme.type === 'dark' ? '#eceaf2' : '#303641')};
    --bm-muted: ${props => (props.theme.type === 'dark' ? '#b9b5c7' : '#616875')};
    --bm-paper: ${props => (props.theme.type === 'dark' ? '#292631' : '#fff')};
    --bm-ground: ${props => (props.theme.type === 'dark' ? '#23212a' : '#faf9fc')};
    --bm-soft: ${props => (props.theme.type === 'dark' ? '#322d3d' : '#f2f0f6')};
    --bm-line: ${props => (props.theme.type === 'dark' ? '#413a4d' : '#e5e2eb')};
    --bm-control-line: ${props => (props.theme.type === 'dark' ? '#63596e' : '#d8d3e0')};
    --bm-accent: ${props => (props.theme.type === 'dark' ? '#dfcaff' : '#542b9e')};
    --bm-selected: ${props => (props.theme.type === 'dark' ? '#3d304f' : '#eee8f8')};
    --bm-tone-neutral: ${props => (props.theme.type === 'dark' ? '#332e3d' : '#f4f3f6')};
    --bm-tone-blue: ${props => (props.theme.type === 'dark' ? '#293442' : '#eff3fb')};
    --bm-tone-green: ${props => (props.theme.type === 'dark' ? '#2a3c35' : '#f0f6f0')};
    --bm-tone-peach: ${props => (props.theme.type === 'dark' ? '#40352d' : '#fbf3ed')};
    --bm-tone-rose: ${props => (props.theme.type === 'dark' ? '#412e3a' : '#fcf1f5')};
    --bm-tone-lilac: ${props => (props.theme.type === 'dark' ? '#372e46' : '#f4effb')};
    --bm-tone-cyan: ${props => (props.theme.type === 'dark' ? '#293b40' : '#eef6f8')};
    color: var(--bm-text);
    height: calc(100dvh - var(--topbar, 68px) - var(--footer-height, 36px));
    min-height: 0;
    font-size: 16px;
    .bookmarks-workspace {
      display: grid;
      grid-template-columns: var(--bookmarks-sidebar-width) minmax(0, 1fr);
      height: 100%;
      min-height: 0;
      padding: 0 12px 12px 0;
      background: var(--bm-soft);
    }
    .bookmarks-folders {
      min-width: 0;
      min-height: 0;
      padding: 20px 16px 0;
      display: flex;
      flex-direction: column;
    }
    .bookmarks-sidebar-heading {
      display: flex;
      align-items: center;
      min-height: 40px;
      gap: 8px;
      padding: 0 12px;
      flex-shrink: 0;
      margin-bottom: 16px;
    }
    .bookmarks-sidebar-heading > span {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 1;
      font-size: 16px;
      font-weight: 600;
      white-space: nowrap;
    }
    .bookmarks-sidebar-heading .nicetab-btn {
      width: 32px;
      height: 32px;
      padding: 0;
      border: 1px solid var(--bm-line);
      background: var(--bm-paper);
      color: var(--bm-muted);
    }
    .bookmarks-folder-search {
      height: 40px;
      min-height: 40px;
      flex-shrink: 0;
      padding: 0 12px;
      background: var(--bm-paper);
      font-size: 12px;
      border: 1px solid var(--bm-control-line);
      border-radius: 8px;
      margin-bottom: 20px;
    }
    .bookmarks-tree-scroll {
      overflow: auto;
      min-height: 0;
      flex: 1;
    }
    .bookmarks-tree-scroll .nicetab-tree {
      background: transparent;
      color: var(--bm-text);
      font-size: 14px;
    }
    .bookmarks-tree-scroll .nicetab-tree-treenode {
      width: 100%;
      padding: 0;
      margin-bottom: 4px;
      align-items: center;
      min-height: 44px;
      border-radius: 8px;
    }
    .bookmarks-tree-scroll .nicetab-tree-treenode-selected {
      background: var(--bm-selected);
    }
    .bookmarks-tree-scroll .nicetab-tree-switcher {
      order: 3;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 44px;
      margin: 0;
      flex: 0 0 32px;
      line-height: 1;
      color: var(--bm-muted);
    }
    .bookmarks-tree-scroll .nicetab-tree-switcher::before {
      display: none;
    }
    .bookmarks-tree-scroll .nicetab-tree-indent-unit {
      width: 16px;
    }
    .bookmarks-tree-scroll .nicetab-tree-node-content-wrapper {
      order: 2;
      min-width: 0;
      flex: 1;
      height: 44px;
      min-height: 44px;
      display: flex;
      align-items: center;
      overflow: hidden;
      padding: 0 12px;
      background: transparent;
    }
    .bookmarks-tree-scroll .nicetab-tree-title {
      min-width: 0;
      flex: 1;
    }
    .folder-tree-title {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 32px;
      gap: 12px;
      align-items: center;
    }
    .folder-tree-title > span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      line-height: 24px;
    }
    .folder-tree-title > small {
      font-size: 12px;
      color: var(--bm-muted);
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .bookmarks-tree-scroll .nicetab-tree-iconEle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 20px;
      width: 20px;
      height: 44px;
      margin-right: 12px;
      color: var(--bm-muted);
      line-height: 1;
      font-size: 20px;
    }
    .bookmarks-tree-scroll .nicetab-tree-node-selected {
      color: var(--bm-accent);
    }
    .bookmarks-sidebar-footer {
      display: flex;
      justify-content: space-between;
      flex-shrink: 0;
      padding: 12px;
      color: var(--bm-muted);
      font-size: 11px;
    }
    .bookmarks-sidebar-footer small {
      font-size: inherit;
    }
    .bookmarks-content {
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: contain;
      min-width: 0;
      width: 100%;
      padding: 24px 32px 40px;
      border-radius: 20px;
      background: var(--bm-paper);
      box-shadow: inset 0 0 0 1px var(--bm-line);
    }
    .bookmark-heading {
      display: grid;
      grid-template-columns: minmax(120px, 180px) minmax(180px, 1fr) auto;
      gap: 16px;
      align-items: center;
      margin-bottom: 24px;
    }
    .bookmark-title-row {
      display: flex;
      align-items: center;
      gap: 13px;
      min-width: 0;
      min-height: 40px;
    }
    .bookmark-title-row .nicetab-btn {
      width: 40px;
      height: 40px;
      padding: 0;
      flex: 0 0 40px;
      color: var(--bm-muted);
    }
    .bookmark-title-row h1 {
      margin: 0;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 16px;
      font-weight: 600;
      line-height: 24px;
      letter-spacing: 0;
    }
    .bookmark-search-tools {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 40px;
      gap: 8px;
      align-items: center;
      min-width: 0;
    }
    .bookmarks-search {
      height: 40px;
      min-width: 0;
      border: 1px solid var(--bm-control-line);
      border-radius: 8px;
      background: var(--bm-paper);
      color: var(--bm-text);
      padding: 0 12px;
      font-size: 16px;
      gap: 8px;
      box-shadow: none;
    }
    .bookmarks-search input {
      font-size: 16px;
      line-height: 24px;
    }
    .bookmarks-search .nicetab-input-prefix {
      font-size: 20px;
      color: var(--bm-muted);
    }
    .bookmark-sort.nicetab-btn {
      width: 40px;
      height: 40px;
      padding: 0;
      color: var(--bm-muted);
      font-size: 20px;
    }
    .bookmarks-create-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-inline-end: 9px;
    }
    .bookmarks-create-actions .workspace-view-switch {
      display: flex;
      align-items: center;
      height: 40px;
      gap: 4px;
      padding: 0;
      border: 0;
      background: transparent;
    }
    .bookmarks-create-actions .workspace-view-switch button,
    .bookmark-create.nicetab-btn,
    .bookmark-new-folder.nicetab-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      min-width: 32px;
      height: 32px;
      min-height: 32px;
      padding: 0;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--bm-muted);
      font-size: 20px;
      box-shadow: none;
    }
    .bookmarks-create-actions .workspace-view-switch button.active {
      background: var(--bm-selected);
      color: var(--bm-accent);
    }
    .bookmark-create.nicetab-btn:not(:disabled) {
      background: #673ab7;
      color: #fff;
    }
    .bookmark-section {
      margin-bottom: 24px;
    }
    .bookmark-section h3 {
      display: flex;
      gap: 12px;
      align-items: center;
      font-size: 14px;
      margin: 0 0 12px;
    }
    .bookmark-section h3 > span:not(.anticon) {
      font-size: 12px;
      font-weight: 400;
      color: var(--bm-muted);
    }
    .bookmark-group-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 40px;
      margin-bottom: 12px;
      padding: 0 8px 0 16px;
      border: 1px solid var(--bm-line);
      border-radius: 8px;
      background: var(--bm-soft);
    }
    .bookmark-group-label {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .bookmark-group-label > .anticon,
    .bookmark-group-label > .workbench-icon {
      flex: 0 0 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      font-size: 24px;
      color: var(--bm-muted);
    }
    .bookmark-group-label h2 {
      margin: 0;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 14px;
      line-height: 24px;
      font-weight: 600;
    }
    .bookmark-group-label > span:not(.anticon) {
      color: var(--bm-muted);
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }
    .bookmark-group-actions {
      display: flex;
      gap: 4px;
    }
    .bookmark-group-actions .nicetab-btn {
      width: 32px;
      height: 32px;
      min-width: 32px;
      padding: 0;
      border: 0;
      color: var(--bm-muted);
      font-size: 20px;
      border-radius: 8px;
    }
    .bookmark-folder-grid,
    .bookmark-link-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(224px, 100%), 1fr));
      gap: 12px;
    }
    .bookmark-row {
      position: relative;
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      min-height: 80px;
      padding: 16px 32px 16px 16px;
      background: color-mix(
        in srgb,
        var(--tile-fill, var(--bm-soft)) 45%,
        var(--bm-paper)
      );
      border: 1px solid var(--bm-line);
      border-radius: 8px;
    }
    .bookmark-row:hover {
      background: var(--bm-ground);
      border-color: #cbb9e6;
      box-shadow: none;
    }
    .bookmark-link {
      display: flex;
      flex: 1;
      min-width: 0;
      gap: 12px;
      align-items: center;
      text-align: left;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      color: inherit;
      font: inherit;
    }
    .bookmark-text {
      display: block;
      min-width: 0;
      flex: 1;
    }
    .bookmark-text strong,
    .bookmark-text small {
      display: block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bookmark-text strong {
      font-size: 14px;
      font-weight: 500;
      line-height: 24px;
      color: var(--bm-text);
    }
    .bookmark-text small {
      font-size: 12px;
      color: var(--bm-muted);
      line-height: 20px;
      margin-top: 4px;
    }
    .folder-tile-icon {
      display: grid;
      place-items: center;
      flex: 0 0 24px;
      width: 24px;
      height: 24px;
      color: var(--bm-muted);
      font-size: 24px;
    }
    .bookmark-row .favicon-box {
      flex-shrink: 0;
      margin: 0;
    }
    .bookmark-row > button:not(.bookmark-link) {
      position: absolute;
      right: 4px;
      top: 8px;
      width: 24px;
      height: 24px;
      min-width: 24px;
      padding: 0;
      opacity: 0;
      color: var(--bm-muted);
      font-size: 20px;
      border-radius: 6px;
    }
    .bookmark-row:hover > button:not(.bookmark-link),
    .bookmark-row:focus-within > button:not(.bookmark-link) {
      opacity: 1;
    }
    .bookmark-row > .nicetab-tag {
      position: absolute;
      right: 8px;
      bottom: 4px;
      margin: 0;
      font-size: 10px;
      line-height: 16px;
    }
    .bookmarks-notice {
      margin: 16px 0;
    }
    .bookmarks-permission {
      padding: 36px 0;
      font-size: 14px;
    }
    .bookmarks-permission .nicetab-btn {
      height: 40px;
    }
    .list-view .bookmark-folder-grid,
    .list-view .bookmark-link-grid {
      grid-template-columns: 1fr;
    }
    .list-view .bookmark-row {
      min-height: 64px;
      padding-block: 12px;
      background: var(--bm-paper);
    }
    .list-view .bookmark-text {
      display: grid;
      grid-template-columns: minmax(100px, 1fr) minmax(160px, 1fr);
      align-items: center;
      gap: 16px;
    }
    .list-view .bookmark-text small {
      margin: 0;
    }
    :is(button, input):focus-visible {
      outline: 2px solid var(--bm-accent);
      outline-offset: 2px;
    }
    .workbench-icon {
      display: block;
      flex-shrink: 0;
    }
    .anticon svg {
      display: block;
      flex: none;
    }
    @media (max-width: 1100px) {
      .bookmark-heading {
        grid-template-columns: minmax(0, 1fr) auto;
        row-gap: 16px;
      }
      .bookmark-title-row {
        grid-column: 1/-1;
      }
    }
    @media (max-width: 768px) {
      .bookmarks-content {
        padding: 24px 20px 64px;
      }
    }
    @media (max-width: 600px) {
      --bookmarks-sidebar-width: 180px;
      .bookmarks-folders {
        padding-inline: 8px;
      }
      .bookmarks-sidebar-heading {
        padding-inline: 4px;
        font-size: 14px;
      }
      .bookmarks-sidebar-heading > span {
        font-size: 13px;
      }
      .bookmarks-sidebar-footer {
        padding-inline: 4px;
      }
      .bookmark-heading {
        grid-template-columns: 1fr;
      }
      .bookmark-search-tools {
        grid-column: 1;
      }
      .bookmarks-create-actions {
        justify-self: end;
      }
      .bookmark-folder-grid,
      .bookmark-link-grid {
        grid-template-columns: 1fr;
      }
      .list-view .bookmark-text {
        display: block;
      }
    }
    @media (pointer: coarse) {
      .bookmarks-create-actions .workspace-view-switch button,
      .bookmark-create.nicetab-btn,
      .bookmark-new-folder.nicetab-btn,
      .bookmark-group-actions .nicetab-btn {
        width: 44px;
        min-width: 44px;
        height: 44px;
      }
      .bookmark-row > button:not(.bookmark-link) {
        opacity: 1;
        width: 32px;
        height: 32px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      * {
        transition: none !important;
        animation: none !important;
      }
    }
  }
`;
