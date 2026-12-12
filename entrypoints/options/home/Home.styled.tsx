import styled from 'styled-components';
import { StyledEllipsis } from '~/entrypoints/common/style/Common.styled';
import type { StyledThemeProps } from '~/entrypoints/types';
import { StyledBaseMainWrapper } from '../Layout.styled';
import SidebarLayout from '../components/SidebarLayout';
import RightPanelLayout from '../components/RightPanelLayout';

export const StyledMainWrapper = styled(StyledBaseMainWrapper)`
  @layer woootab-legacy {
    --collection-accent: var(--workspace-accent);
    --collection-text: var(--workspace-text);
    --collection-muted: var(--workspace-subtle);
    --collection-line: var(--workspace-line);
    --collection-selected: var(--workspace-soft);
    height: 100%;
    min-height: 0;
    padding: 0 12px 12px 0;
    overflow: hidden;
    grid-template-columns: var(--sidebar-grid-col) minmax(0, 1fr) var(
        --right-panel-grid-col
      );
    #main {
      min-width: 0;
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: contain;
      container-type: inline-size;
      border: 0;
      box-shadow: inset 0 0 0 1px var(--workspace-line);
      border-radius: 20px;
      background: var(--workspace-canvas);
      scrollbar-width: none;
    }
    #main::-webkit-scrollbar {
      display: none;
    }
    .main-content-wrapper {
      max-width: none;
      padding: 24px var(--workspace-rail) 40px;
      margin: 0;
    }
    .workspace-heading {
      display: grid;
      grid-template-columns: minmax(120px, 180px) minmax(80px, 1fr) 225px;
      align-items: center;
      gap: 16px;
      min-height: 40px;
      margin-bottom: 24px;
    }
    .workspace-title-row {
      display: grid;
      grid-template-columns: 40px minmax(0, 1fr);
      gap: 12px;
      align-items: center;
      min-width: 0;
    }
    .workspace-title-row h1 {
      margin: 0;
      font-family: 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
      font-size: 18px;
      line-height: 24px;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .workspace-title-row .collection-back {
      width: 40px;
      height: 40px;
      padding: 7px;
      color: var(--workspace-muted);
    }
    .workspace-search {
      height: 40px;
      min-width: 0;
      border: 1px solid var(--workspace-line);
      border-radius: 9px;
      padding: 7px 16px;
      background: var(--workspace-white);
      box-shadow: none;
    }
    .workspace-search .nicetab-input-prefix {
      margin-right: 12px;
      font-size: 20px;
      color: var(--workspace-accent);
    }
    .workspace-search input {
      font-size: 16px;
      background: transparent;
    }
    .collection-tools {
      display: grid;
      grid-template-columns: repeat(6, 32px);
      gap: 4px;
      margin-right: 13px;
      width: 212px;
    }
    .collection-tools > button,
    .collection-tools .workspace-view-switch button {
      display: grid;
      place-items: center;
      width: 32px;
      min-width: 32px;
      height: 40px;
      padding: 4px;
      border: 0;
      background: transparent;
      border-radius: 8px;
      color: var(--workspace-muted);
    }
    .collection-tools .anticon {
      font-size: 20px;
    }
    .collection-tools .workspace-primary {
      color: var(--workspace-accent);
    }
    .collection-tools button[aria-pressed='true'],
    .collection-tools button.active {
      color: var(--workspace-accent);
      background: var(--workspace-soft);
    }
    .tab-group-wrapper {
      padding: 0;
      margin-bottom: 28px;
      background: transparent;
      border: 0;
      border-radius: 0;
    }
    .group-sticky-header {
      position: static;
      padding: 0;
      background: transparent;
    }
    .group-header {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 40px;
      padding: 3px 12px 3px 20px;
      margin-bottom: 12px;
      border: 1px solid var(--workspace-control-line);
      border-radius: 9px;
      background: color-mix(in srgb, var(--workspace-white) 68%, var(--workspace-card));
    }
    .group-header .group-header-top {
      display: grid;
      grid-template-columns: 24px minmax(0, var(--group-name-width, 150px)) 32px 32px 32px;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex: 1;
    }
    .group-folder-icon {
      width: 24px;
      height: 24px;
      font-size: 24px;
      color: var(--workspace-muted);
    }
    .group-name-wrapper {
      min-width: 0;
      margin: 0 !important;
    }
    .group-name-wrapper .edit-input-wrapper {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 32px;
      gap: 8px;
      width: 100%;
      max-width: none;
    }
    .group-name-wrapper .edit-input-wrapper input {
      grid-column: 1/-1;
      min-width: 0;
    }
    .group-name-wrapper .text-readonly {
      font-size: 14px;
      line-height: 24px;
      font-weight: 600;
      color: var(--workspace-text);
    }
    .group-name-wrapper .rename-button {
      width: 32px;
      height: 32px;
      display: grid;
      place-items: center;
      font-size: 20px;
      padding: 3px;
    }
    .rename-button {
      color: var(--workspace-subtle);
      border-radius: 6px;
    }
    .group-lock-toggle,
    .group-star-toggle,
    .collection-group-toggle {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 3px;
      border: 1px solid transparent;
      border-radius: 7px;
      background: transparent;
      color: var(--workspace-subtle);
      cursor: pointer;
      font-size: 20px;
    }
    .group-lock-toggle.is-on {
      color: var(--workspace-accent);
      border-color: var(--workspace-selected-line);
      background: var(--workspace-soft);
    }
    .group-star-toggle.is-on {
      color: ${p => (p.theme.type === 'dark' ? '#e3c57b' : '#a98628')};
      border-color: ${p => (p.theme.type === 'dark' ? '#68552d' : '#ead9a5')};
      background: ${p => (p.theme.type === 'dark' ? '#443a26' : '#fbf2dd')};
    }
    .group-lock-toggle:disabled,
    .group-star-toggle:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .group-info {
      display: flex;
      align-items: center;
      min-width: 0;
    }
    .group-info .tab-count {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      margin: 0 !important;
      padding: 0;
      color: var(--workspace-muted) !important;
      background: var(--workspace-white);
      border: 1px solid var(--workspace-line);
      border-radius: 7px;
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }
    .group-create-time {
      display: none;
    }
    .group-header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
    }
    .group-header-actions > button {
      display: inline-flex;
      justify-content: center;
      align-items: center;
      min-height: 32px;
      border: 0;
      background: transparent;
      color: var(--workspace-muted);
      font-size: 12px;
      padding: 3px;
    }
    .group-header-actions > button {
      width: 32px;
      height: 32px;
    }
    .group-header-actions > button:first-of-type {
      width: auto;
      gap: 4px;
    }
    .group-header-actions > button .workbench-icon {
      width: 24px;
      height: 24px;
      flex: none;
    }
    .group-header-actions > button:last-child {
      width: 32px;
    }
    .group-header-actions .checkall-wrapper {
      display: none;
      align-items: center;
      gap: 4px;
      font-size: 11px;
    }
    .group-header-actions:focus-within .checkall-wrapper,
    .group-header:hover .checkall-wrapper,
    .group-header-actions:has(input:checked) .checkall-wrapper {
      display: flex;
    }
    .selected-count-text {
      color: var(--workspace-muted) !important;
    }
    .collection-group-collapsed .tab-list-wrapper {
      display: none;
    }
    .group-selection-toolbar {
      height: auto;
      padding: 8px 0 12px;
      margin: 0;
    }
    .tab-list-wrapper {
      margin: 0;
    }
    .tab-group-wrapper .tab-list-checkbox-group {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(186px, 100%), 1fr));
      gap: 12px;
      align-items: start;
    }
    .tab-group-wrapper .tab-list-checkbox-group > div {
      min-width: 0;
    }
    .bookmark-card {
      position: relative;
      display: flex;
      align-items: center;
      min-height: 72px;
      height: 72px;
      padding: 14px 48px 14px 16px;
      gap: 12px;
      border: 1px solid var(--workspace-line);
      border-radius: 11px;
      background: color-mix(
        in srgb,
        var(--tile-fill, var(--workspace-card)) 64%,
        var(--workspace-white)
      );
      overflow: hidden;
    }
    .bookmark-card .favicon-box {
      width: 32px;
      height: 32px;
      margin: 0;
      flex: none;
    }
    .bookmark-card .img-favicon {
      width: 32px;
      height: 32px;
      object-fit: contain;
      padding: 2px;
      border-radius: 0;
    }
    .bookmark-card .tab-item-title {
      min-width: 0;
    }
    .bookmark-card .tab-item-title a {
      display: block;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
      font-weight: 500;
      line-height: 21px;
      color: var(--workspace-text);
    }
    .bookmark-card .tab-item-domain {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-top: 3px;
      font-size: 11px;
      font-weight: 400;
      line-height: 17.6px;
      color: var(--workspace-subtle);
    }
    .bookmark-card .checkbox-item {
      position: absolute;
      z-index: 2;
      right: 10px;
      top: 10px;
      margin: 0;
      opacity: 0;
    }
    .bookmark-card .tab-item-btn {
      position: absolute;
      z-index: 2;
      right: 8px;
      margin: 0;
      opacity: 0;
      border: 0;
      background: transparent;
    }
    .bookmark-card .btn-more {
      bottom: 8px;
    }
    .bookmark-card .btn-remove {
      top: 8px;
      right: 28px;
    }
    .bookmark-card .checkbox-item:has(input:checked),
    .bookmark-card:hover .checkbox-item,
    .bookmark-card:focus-within .checkbox-item,
    .bookmark-card:hover .tab-item-btn,
    .bookmark-card:focus-within .tab-item-btn {
      opacity: 1;
    }
    .bookmark-card:has(input:checked) {
      border-color: var(--workspace-selected-line);
      background: var(--workspace-soft);
    }
    .bookmark-card:hover {
      border-color: var(--workspace-selected-line);
      background: var(--workspace-white);
    }
    .bookmark-card.locked .btn-remove {
      visibility: hidden;
    }
    .collection-list-view .tab-group-wrapper .tab-list-checkbox-group {
      grid-template-columns: minmax(0, 1fr);
    }
    .collection-list-view .bookmark-card {
      height: 60px;
      min-height: 60px;
      background: var(--workspace-white);
    }
    .collection-list-view .tab-item-title {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .collection-list-view .tab-item-title a,
    .collection-list-view .tab-item-domain {
      flex: 1;
      min-width: 0;
      margin: 0;
    }
    .sidebar-inner-box,
    .right-panel-inner-box {
      top: var(--workspace-top);
      height: calc(100dvh - var(--workspace-top) - var(--workspace-footer) - 12px);
      background: var(--workspace-frame);
    }
    .sidebar-inner-box {
      left: 0;
      padding: 24px 16px 12px;
      border: 0;
      border-right: 1px solid transparent;
      display: flex;
      flex-direction: column;
    }
    .sidebar-inner-box .sidebar-inner-content {
      order: 1;
      flex: 1;
      min-height: 0;
      height: auto;
      padding: 0;
    }
    .sidebar-inner-box:not(.collapsed) .sidebar-action-box {
      order: 2;
      position: static;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      flex-shrink: 0;
      min-height: 40px;
      padding: 0 12px;
      gap: 8px;
    }
    .sidebar-action-box > * {
      justify-self: center;
    }
    .sidebar-action-box button {
      width: 32px;
      height: 32px;
      min-height: 32px;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--workspace-muted);
    }
    .sidebar-inner-box.collapsed .sidebar-action-box > :not(:first-child) {
      display: none;
    }
    .sidebar-inner-box.collapsed .sidebar-action-box {
      top: 24px;
    }
    .sidebar .tag-list-title {
      display: flex;
      align-items: center;
      height: 40px;
      min-height: 40px;
      margin-bottom: 24px;
      gap: 8px;
      padding: 0 12px;
      font-size: 18px;
      font-weight: 600;
      color: var(--workspace-muted);
    }
    .sidebar .sidebar-new-category {
      width: 40px;
      height: 40px;
      min-width: 40px;
      padding: 8px;
      margin-left: auto;
      gap: 0;
      font-size: 0;
      color: var(--workspace-muted);
    }
    .sidebar .sidebar-new-category .anticon {
      font-size: 20px;
    }
    .sidebar .tag-list-title .btn-help {
      display: none;
    }
    .tree-search-row {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 20px;
      flex-shrink: 0;
    }
    .tree-search-row .nicetab-input-search {
      min-width: 0;
      flex: 1;
    }
    .tree-search-row .nicetab-input-wrapper {
      display: flex;
    }
    .tree-search-row .nicetab-input-affix-wrapper {
      min-width: 0;
      flex: 1;
      height: 40px;
      padding: 0 10px;
      border-radius: 9px 0 0 9px !important;
      background: var(--workspace-white);
      border-color: var(--workspace-control-line);
    }
    .tree-search-row .nicetab-input-group-addon {
      display: block;
      width: auto;
    }
    .tree-search-row .nicetab-input-search-button {
      display: grid;
      place-items: center;
      width: 28px;
      height: 40px;
      padding: 0;
      border-radius: 0 9px 9px 0 !important;
      border-color: var(--workspace-control-line);
      background: var(--workspace-white);
    }
    .tree-search-row > .nicetab-input-affix-wrapper {
      height: 40px;
      padding-inline: 12px;
      min-width: 0;
      flex: 1;
      border-radius: 9px !important;
      background: var(--workspace-white);
      font-size: 12px;
    }
    .tree-search-row > .nicetab-input-affix-wrapper .nicetab-input-prefix {
      color: var(--workspace-muted);
      margin-right: 8px;
    }
    .tree-search-row .nicetab-input-suffix .tree-filter-button {
      width: 32px;
      height: 32px;
      min-height: 32px;
    }
    .tree-filter-button {
      display: grid;
      place-items: center;
      width: 28px;
      height: 40px;
      flex: none;
      border: 0;
      background: transparent;
      color: var(--workspace-muted);
      padding: 0;
      cursor: pointer;
    }
    .tree-filter-button[aria-pressed='true'] {
      color: var(--workspace-accent);
      background: var(--workspace-soft);
    }
    .sidebar .rc-virtual-list-holder {
      scrollbar-width: none;
    }
    .sidebar .rc-virtual-list-holder::-webkit-scrollbar {
      display: none;
    }
    .sidebar .nicetab-tree {
      color: var(--workspace-muted);
    }
    .sidebar .nicetab-tree-treenode {
      position: relative;
      padding: 0 12px 0 0;
      line-height: 24px;
      margin-bottom: 4px;
      min-height: 48px;
    }
    .sidebar .nicetab-tree-treenode:first-child {
      margin-bottom: 12px;
    }
    .sidebar .nicetab-tree-treenode:has(.tree-current-category) {
      background: color-mix(in srgb, var(--workspace-white) 55%, transparent);
      border-radius: 9px;
    }
    .sidebar .nicetab-tree-indent {
      display: none;
    }
    .sidebar .nicetab-tree-switcher {
      display: grid;
      place-items: center;
      width: 32px;
      height: 48px;
      margin: 0;
      flex: none;
      line-height: 1;
      order: 2;
    }
    .sidebar .nicetab-tree-switcher-noop {
      visibility: hidden;
    }
    .sidebar .nicetab-tree-node-content-wrapper {
      min-width: 0;
      min-height: 48px;
      display: flex;
      align-items: center;
      border-radius: 9px;
      padding: 8px 12px;
    }
    .sidebar .nicetab-tree-title {
      flex: 1;
      min-width: 0;
      display: block;
    }
    .sidebar .nicetab-tree-treenode-selected {
      background: #673ab7;
      color: #fff;
      border-radius: 9px;
    }
    .sidebar .nicetab-tree-treenode-selected .nicetab-tree-node-content-wrapper {
      background: transparent !important;
      color: inherit;
    }
    .sidebar .tree-node-title .edit-input-wrapper {
      display: grid;
      width: 100%;
      grid-template-columns: minmax(0, 1fr) 18px;
      gap: 4px;
    }
    .sidebar .tree-node-title .text-readonly {
      min-width: 0;
      font-size: 13px;
      line-height: 24px;
      color: inherit;
    }
    .sidebar .tree-node-title .rename-button {
      opacity: 0;
      color: inherit;
    }
    .sidebar .tree-node-item:hover .rename-button,
    .sidebar .tree-node-title:focus-within .rename-button {
      opacity: 1;
    }
    .sidebar .tree-node-title .edit-input-wrapper input {
      grid-column: 1/-1;
      min-width: 0;
    }
    .sidebar .tree-node-count {
      width: 24px;
      height: 24px;
      line-height: 24px;
      text-align: center;
      font-variant-numeric: tabular-nums;
      font-size: 12px;
      color: inherit;
    }
    .sidebar .sidebar-inner-content > .count-info {
      order: 4;
      flex: none;
      margin: 8px 0 0;
      padding: 8px 0 0;
      font-size: 10px;
      color: var(--workspace-subtle);
      display: flex;
      justify-content: space-between;
      gap: 2px;
    }
    .sidebar .sidebar-tree-wrapper {
      order: 3;
    }
    .sidebar .tree-node-icon-group {
      display: none;
    }
    .right-panel-inner-box {
      right: 12px;
      width: calc(var(--panel-width) - 12px);
      padding: 24px 16px 0;
      border: 1px solid var(--workspace-line);
      border-radius: 20px;
    }
    .right-panel-inner-content {
      padding-left: 0 !important;
    }
    .right-panel-inner-box.collapsed > :first-child,
    .right-panel-inner-box.collapsed .right-panel-action-box {
      display: none;
    }
    .right-panel-inner-box:not(.collapsed) .right-panel-action-box {
      left: auto;
      right: 0;
      top: 0;
    }
    .right-panel-inner-box .opened-tabs-title {
      display: grid;
      grid-template-columns: 24px minmax(0, 1fr);
      align-items: center;
      height: 40px;
      min-height: 40px;
      padding: 0 12px;
      border: 1px solid transparent;
      margin: 0 0 24px;
      font-family: 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
      font-size: 18px;
      line-height: 24px;
      font-weight: 600;
      gap: 8px;
      color: var(--workspace-muted);
    }
    .opened-tabs-title > svg {
      width: 20px;
      height: 20px;
      justify-self: center;
      color: var(--workspace-accent);
    }
    .opened-tabs-collapse {
      display: none;
    }
    &.narrow-panel {
      .right-panel-inner-box .opened-tabs-title {
        grid-template-columns: 24px minmax(0, 1fr) 32px;
      }
      .opened-tabs-collapse {
        display: grid;
        place-items: center;
        width: 32px;
        height: 32px;
        padding: 4px;
      }
    }
    .right-panel-inner-box .opened-tabs-total,
    .opened-tabs-caption,
    .opened-tabs-title .btn-tips {
      display: none;
    }
    .panel-search {
      height: 40px;
      min-height: 40px;
      margin-bottom: 10px;
      border: 1px solid var(--workspace-line);
      border-radius: 9px;
      background: var(--workspace-white);
    }
    .panel-search input {
      font-size: 12px;
    }
    .right-panel-inner-box .opened-tabs-actions {
      border: 0;
      padding: 0 12px;
      height: 40px;
      min-height: 40px;
      margin: 0 0 12px;
    }
    .right-panel-inner-box .opened-tabs-actions .nicetab-checkbox-wrapper {
      font-size: 12px;
    }
    .right-panel-inner-box .opened-tabs-list {
      padding: 0 0 16px;
      scrollbar-width: none;
    }
    .right-panel-inner-box .tab-list-checkbox-group {
      display: block;
      width: 100%;
    }
    .right-panel-inner-box .group-color-flag {
      display: none;
    }
    .right-panel-inner-box .group-header {
      padding: 4px 12px;
      min-height: 40px;
      margin: 0 0 4px;
      background: color-mix(in srgb, var(--workspace-white) 55%, var(--workspace-card));
      border-color: transparent;
    }
    .right-panel-inner-box .group-name::before {
      display: none;
    }
    .right-panel-inner-box .group-name {
      font-size: 12px;
    }
    .right-panel-inner-box .tab-item {
      display: grid;
      grid-template-columns: 24px minmax(0, 1fr) 24px 24px;
      align-items: center;
      width: 100%;
      height: 38px;
      min-height: 38px;
      padding: 2px 12px;
      gap: 8px;
      background: transparent;
    }
    .right-panel-inner-box .tab-list-item {
      min-height: 38px;
      padding-left: 0;
    }
    .right-panel-inner-box .tab-item > .nicetab-checkbox-wrapper {
      grid-column: 1;
      grid-row: 1;
      z-index: 1;
      opacity: 0;
      margin: 0;
    }
    .right-panel-inner-box .tab-item > .favicon-box {
      grid-column: 1;
      grid-row: 1;
    }
    .right-panel-inner-box .tab-item > .tab-item-title {
      grid-column: 2;
      grid-row: 1;
    }
    .right-panel-inner-box .tab-item > .anticon {
      display: none;
    }
    .right-panel-inner-box .tab-item > .action-icon-btn {
      grid-column: 3;
      grid-row: 1;
      width: 24px;
      height: 24px;
      padding: 3px;
      border: 0;
      background: transparent;
      color: var(--workspace-muted);
    }
    .right-panel-inner-box .tab-item > .action-icon-btn:last-child {
      grid-column: 4;
    }
    .right-panel-inner-box .tab-item:hover > .nicetab-checkbox-wrapper,
    .right-panel-inner-box .tab-item:focus-within > .nicetab-checkbox-wrapper,
    .right-panel-inner-box .tab-item:has(input:checked) > .nicetab-checkbox-wrapper {
      opacity: 1;
    }
    .right-panel-inner-box .tab-item:hover > .favicon-box,
    .right-panel-inner-box .tab-item:focus-within > .favicon-box,
    .right-panel-inner-box .tab-item:has(input:checked) > .favicon-box {
      visibility: hidden;
    }
    .right-panel-inner-box .tab-item-title,
    .right-panel-inner-box .tab-item-title a {
      font-size: 13px;
      color: var(--workspace-text);
    }
    .right-panel-inner-box .tab-item .favicon-box {
      width: 24px;
      height: 24px;
    }
    .right-panel-inner-box .tab-item .action-icon-btn {
      opacity: 0;
    }
    .right-panel-inner-box .tab-item:hover .action-icon-btn,
    .right-panel-inner-box .tab-item:focus-within .action-icon-btn {
      opacity: 1;
    }
    &.narrow-panel.mobile-panel-open .right-panel-inner-box {
      z-index: 12;
      box-shadow: 0 12px 36px #29203926;
    }
    @media (min-width: 1700px) {
      .tab-group-wrapper .tab-list-checkbox-group {
        grid-template-columns: repeat(auto-fill, minmax(min(204px, 100%), 1fr));
      }
    }
    @container (max-width:620px) {
      .workspace-heading {
        grid-template-columns: minmax(120px, 160px) minmax(0, 1fr);
        gap: 12px;
      }
      .collection-tools {
        grid-column: 1/-1;
        justify-self: end;
      }
      .group-header {
        flex-wrap: wrap;
      }
      .group-header-actions {
        margin-left: auto;
      }
    }
    @media (max-width: 700px) {
      .main-content-wrapper {
        padding-inline: 16px;
      }
      .sidebar-inner-box,
      .right-panel-inner-box {
        top: var(--workspace-top);
      }
    }
  }
`;

export const StyledSidebarWrapper = styled(SidebarLayout)<{
  theme: StyledThemeProps;
}>`
  @layer woootab-legacy {
    .sidebar-inner-content {
      padding-right: 4px;

      .tag-list-title {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        font-weight: bold;
        gap: 8px;
      }
      .count-info {
        flex-shrink: 0;
        padding: 8px 0 16px;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        color: ${props => props.theme.colorTextSecondary || '#666'};
        font-size: 12px;
      }
      .sidebar-action-btns-wrapper {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
        gap: 12px;
      }
      .sidebar-tree-wrapper {
        flex: 1;
        height: 0;
        min-height: 0;
        overflow: hidden;
        .no-data {
          padding: 16px 0;
          button {
            font-size: 12px;
          }
        }
        .nicetab-tree {
          background: transparent;
        }
      }
    }
  }
`;

export const StyledTreeNodeItem = styled.div`
  @layer woootab-legacy {
    position: relative;
    display: grid;
    grid-template-columns: 16px minmax(0, 1fr) 24px;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    .tree-node-title {
      min-width: 0;
      ${StyledEllipsis}
    }
    .tree-node-icon-group {
      display: none;
    }
  }
`;

export const StyledHelpInfoBox = styled.div`
  @layer woootab-legacy {
    ul {
      padding-left: 16px;
      list-style-type: disc;
      li {
        margin-bottom: 8px;
      }
    }
  }
`;

export const StyledRightPanelWrapper = styled(RightPanelLayout)<{
  theme: StyledThemeProps;
}>`
  @layer woootab-legacy {
    .right-panel-inner-content {
      display: flex;
      flex-direction: column;
      .opened-tabs-title {
        flex-shrink: 0;
        display: grid;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        font-size: 18px;
        margin-bottom: 24px;
      }

      .opened-tabs-list {
        flex: 1;
        height: 0;
        overflow-y: auto;
        .no-data {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          height: 100%;
        }
      }
      .tab-list-checkbox-group {
        width: 100%;
        display: block;
      }
    }
  }
`;

export const StyledGroupList = styled.div`
  @layer woootab-legacy {
    .tip {
      padding: 0 16px;
      margin-bottom: 8px;
    }
    .count-info {
      position: relative;
      display: flex;
      align-items: center;
      padding: 0 16px;
      margin-bottom: 24px;
      .count-item {
        margin-right: 8px;
      }
    }
  }
`;

export default {
  name: 'option-home-styled',
};
