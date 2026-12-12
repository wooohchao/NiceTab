import styled from 'styled-components';
import { StyledBaseMainWrapper } from '../Layout.styled';
import { StyledEllipsis } from '~/entrypoints/common/style/Common.styled';
import SidebarLayout from '../components/SidebarLayout';

export const StyledMainWrapper = styled.div`
  @layer woootab-legacy {
    display: grid;
    grid-template-columns: 264px minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) 40px;
    padding: 0 12px 12px 0;
    box-sizing: border-box;
    position: relative;
    &[data-sidebar-collapsed='true'] {
      grid-template-columns: 48px minmax(0, 1fr);
    }
    .admin-sidebar {
      grid-column: 1;
      grid-row: 1;
    }
    .admin-sidebar[hidden] {
      display: none;
    }
    .admin-main {
      grid-column: 2;
      grid-row: 1;
    }
    .secondary-sidebar-toggle {
      grid-column: 1;
      grid-row: 2;
      width: 40px;
      height: 40px;
      margin-inline-start: 8px;
      justify-self: start;
      color: var(--workspace-muted, #616875);
    }
    gap: 0;
    height: 100%;
    min-height: 0;
    color: var(--workspace-text, #303641);
    .admin-sidebar {
      background: var(--workspace-frame, #f2f0f6);
      border: 0;
      border-radius: 0;
      display: flex;
      flex-direction: column;
      min-height: 0;
      padding: 20px 16px 16px;
      gap: 16px;
    }
    .admin-sidebar-heading {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 0 12px;
      min-height: 40px;
    }
    .admin-sidebar-heading h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
    }
    .admin-sidebar-heading .anticon {
      font-size: 20px;
      color: var(--workspace-accent, #673ab7);
    }
    .admin-sidebar > .nicetab-input-affix-wrapper {
      min-height: 40px;
      border-radius: 8px;
      background: var(--workspace-white, #fff);
    }
    nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
      overflow-y: auto;
      min-height: 0;
    }
    nav > button:not(.nicetab-btn) {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 12px;
      min-height: 44px;
      flex-shrink: 0;
      text-align: left;
      border: 1px solid transparent;
      border-radius: 8px;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 14px;
      cursor: pointer;
    }
    nav > button[aria-current] {
      background: var(--workspace-button-fill, #673ab7);
      color: #fff;
      border-color: transparent;
    }
    nav > button:hover:not([aria-current]) {
      background: var(--workspace-soft, #eee8f8);
    }
    nav > button .anticon {
      font-size: 20px;
      flex-shrink: 0;
    }
    nav > button > span:last-child {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .admin-side-label {
      display: block;
      padding: 24px 12px 8px;
      color: var(--workspace-muted, #616875);
      font-size: 12px;
      line-height: 19px;
      flex-shrink: 0;
    }
    .admin-side-label:first-child {
      padding-top: 8px;
    }
    .admin-sidebar footer {
      display: none;
    }

    .admin-main {
      min-width: 0;
      overflow-y: auto;
      background: var(--workspace-white, #fff);
      border: 0;
      box-shadow: inset 0 0 0 1px var(--workspace-line, #e5e2eb);
      border-radius: 20px;
    }
    .admin-inner {
      max-width: 1280px;
      padding: 24px 32px 40px;
      margin: 0;
    }
    .admin-breadcrumb {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 24px;
      margin-bottom: 16px;
      color: var(--workspace-muted, #616875);
      font-size: 12px;
    }
    .admin-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-bottom: 24px;
      margin-bottom: 24px;
      border-bottom: 1px solid var(--workspace-line, #e5e2eb);
    }
    h1 {
      margin: 0;
      font-size: 20px;
      line-height: 32px;
      font-weight: 600;
    }
    .admin-heading p {
      margin: 4px 0 0;
      font-size: 14px;
      color: var(--workspace-muted, #616875);
      line-height: 24px;
    }
    .connection-summary,
    .admin-card,
    .nicetab-card {
      background: var(--workspace-white, #fff);
      border: 1px solid var(--workspace-line, #e5e2eb);
      border-radius: 12px;
      margin-bottom: 24px;
      overflow: hidden;
      box-shadow: none;
    }
    .connection-summary {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px;
    }
    .connection-symbol {
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      flex: 0 0 auto;
      border-radius: 8px;
      background: var(--workspace-soft, #eee8f8);
      color: var(--workspace-accent-ink, #542b9e);
      font-size: 20px;
    }
    .connection-info {
      flex: 1;
      min-width: 0;
    }
    .connection-info h2 {
      margin: 0;
      font-size: 20px;
      line-height: 32px;
      font-weight: 600;
    }
    .connection-info p {
      margin: 4px 0 0;
      font-size: 14px;
      line-height: 24px;
      color: var(--workspace-muted, #616875);
      overflow-wrap: anywhere;
    }
    .admin-card-header,
    .nicetab-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 16px 24px;
      min-height: 64px;
      background: var(--workspace-canvas, #faf9fc);
      border-bottom: 1px solid var(--workspace-line, #e5e2eb);
    }
    .admin-card-header h2,
    .nicetab-card-head-title {
      font-size: 16px;
      line-height: 24px;
      font-weight: 600;
      margin: 0;
    }
    .admin-card-header p {
      margin: 4px 0 0;
      color: var(--workspace-muted, #616875);
      font-size: 14px;
      line-height: 24px;
    }
    .sync-action-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      padding: 24px;
      gap: 16px;
    }
    .sync-action-card {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      min-height: 96px;
      padding: 16px;
      border: 1px solid var(--workspace-line, #e5e2eb);
      border-radius: 8px;
      text-align: left;
      background: var(--workspace-canvas, #faf9fc);
      color: inherit;
      font: inherit;
      cursor: pointer;
    }
    .sync-action-card > .anticon {
      color: var(--workspace-accent, #673ab7);
      font-size: 20px;
      line-height: 24px;
      flex-shrink: 0;
    }
    .sync-action-card strong {
      display: block;
      font-size: 16px;
      line-height: 24px;
      font-weight: 500;
    }
    .sync-action-card span:not(.anticon) {
      display: block;
      font-size: 14px;
      line-height: 24px;
      color: var(--workspace-muted, #616875);
      margin-top: 4px;
    }
    .sync-action-card:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .sync-action-card:hover:not(:disabled) {
      background: var(--workspace-soft, #eee8f8);
      border-color: var(--workspace-selected-line, #cbb9e6);
    }
    .admin-table-wrap {
      overflow-x: auto;
    }
    .admin-table {
      border-collapse: collapse;
      width: 100%;
      font-size: 14px;
    }
    .admin-table th,
    .admin-table td {
      padding: 16px 24px;
      border-bottom: 1px solid var(--workspace-line, #e5e2eb);
      text-align: left;
      vertical-align: top;
    }
    .admin-table th {
      background: var(--workspace-canvas, #faf9fc);
      color: var(--workspace-muted, #616875);
      font-weight: 500;
    }
    .admin-table td:first-child {
      white-space: nowrap;
    }
    .history-error {
      margin: 4px 0 0;
      overflow-wrap: anywhere;
      color: #a83952;
      max-width: 44ch;
    }
    .history-empty > .anticon {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      margin: 0 auto;
      border-radius: 12px;
      background: var(--workspace-canvas, #faf9fc);
      font-size: 24px;
    }
    .state-label {
      display: inline-flex;
      align-items: center;
      padding: 4px 8px;
      font-size: 12px;
      border-radius: 4px;
      white-space: nowrap;
      background: var(--workspace-soft, #eee8f8);
      color: var(--workspace-accent-ink, #542b9e);
    }
    .state-label.success {
      background: #eaf5ef;
      color: #337454;
    }
    .state-label.danger {
      background: #fcf0f3;
      color: #a83952;
    }
    .admin-empty {
      padding: 48px 24px;
      text-align: center;
    }
    .admin-empty > .anticon {
      font-size: 32px;
      color: var(--workspace-muted, #616875);
    }
    .admin-empty h2 {
      margin: 16px 0 0;
      font-size: 20px;
    }
    .admin-empty p {
      margin: 8px auto 24px;
      max-width: 48ch;
      font-size: 16px;
      color: var(--workspace-muted, #616875);
    }
    .nicetab-btn {
      min-height: 40px;
      border-radius: 8px;
    }
    .nicetab-card-body {
      padding: 24px;
    }
    .nicetab-alert {
      border-radius: 8px;
    }
    .bookmark-sync-rules {
      margin-top: 24px;
      border-top: 1px solid var(--workspace-line, #e5e2eb);
      padding-top: 16px;
      font-size: 14px;
      line-height: 1.75;
    }
    .bookmark-sync-rules summary {
      color: var(--workspace-accent-ink, #542b9e);
      cursor: pointer;
    }
    button:focus-visible {
      outline: 2px solid var(--workspace-accent, #673ab7);
      outline-offset: 2px;
    }
    .nicetab-input-affix-wrapper {
      height: 40px;
      min-height: 40px;
    }
    .nicetab-input-affix-wrapper > input.nicetab-input {
      min-height: 0;
      height: 22px;
      padding-block: 0;
    }
    .nicetab-input-number {
      height: 40px;
    }
    .nicetab-input-number-input {
      min-height: 0;
      height: 38px;
    }
    .bookmark-sync-card-title h2 {
      margin: 0;
      font-size: 16px;
      line-height: 24px;
      font-weight: 600;
    }
    .bookmark-sync-card-title p {
      margin: 4px 0 0;
      color: var(--workspace-muted, #616875);
      font-size: 14px;
      line-height: 24px;
      font-weight: 400;
    }
    .bookmark-sync-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      width: 100%;
    }
    .bookmark-sync-row .nicetab-typography {
      font-size: 16px;
      line-height: 24px;
    }
    .bookmark-sync-row .nicetab-switch {
      min-width: 40px;
      width: 40px;
      height: 24px;
      flex: 0 0 auto;
    }
    .bookmark-sync-row .nicetab-switch-handle {
      width: 16px;
      height: 16px;
      top: 4px;
      inset-inline-start: 4px;
    }
    .bookmark-sync-row .nicetab-switch-checked .nicetab-switch-handle {
      inset-inline-start: calc(100% - 20px);
    }
    @media (max-width: 1000px) {
      grid-template-columns: 264px minmax(0, 1fr);
      .admin-inner {
        padding: 24px;
      }
      .connection-summary {
        flex-wrap: wrap;
      }
    }
    @media (max-width: 760px) {
      grid-template-columns: minmax(0, 1fr);
      &[data-sidebar-collapsed='true'] {
        grid-template-columns: minmax(0, 1fr);
      }
      .admin-main {
        grid-column: 1;
      }
      .admin-sidebar {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 52px;
        width: 264px;
        z-index: 30;
        padding: 20px 16px 16px;
      }
      .secondary-sidebar-toggle {
        grid-column: 1;
      }

      .admin-inner {
        padding: 20px 16px;
      }
      .sync-action-grid {
        grid-template-columns: minmax(0, 1fr);
        padding: 16px;
      }
      .admin-heading {
        flex-wrap: wrap;
      }
    }
  }
`;

export const StyledSidebarWrapper = styled(SidebarLayout)<{
  collapsed?: boolean;
  sidebarWidth?: number;
}>`
  @layer woootab-legacy {
    .sidebar-inner-content {
      padding-right: 10px;
      padding-bottom: 30px;
      overflow: auto;
    }
  }
`;

export const StyledCard = styled.div`
  @layer woootab-legacy {
    .card-item {
      border-color: ${props => props.theme.colorBorder};
      &.active {
        border-color: ${props => props.theme.colorPrimary};
      }
      .icon-btn-wrapper {
        padding: 4px;
      }
    }
  }
`;

export const StyledCardTitle = styled.div`
  @layer woootab-legacy {
    display: flex;
    align-items: center;
    gap: 12px;
    .card-title {
      font-weight: bold;
      font-weight: 600;
      font-size: 14px;
    }
  }
`;

export const StyledResult = styled.div`
  @layer woootab-legacy {
    display: flex;
    align-items: center;
  }
`;
export const StyledLabel = styled.span`
  @layer woootab-legacy {
    flex-shrink: 0;
    margin-right: 8px;
  }
`;
export const StyledText = styled.span`
  @layer woootab-legacy {
    flex: 1;
    width: 0;
    ${StyledEllipsis}
  }
`;

export default {
  name: 'option-sync-styled',
};

export const StyledSyncConfig = styled.div`
  @layer woootab-legacy {
    .nicetab-form-item {
      margin-bottom: 20px;
    }
    .nicetab-form-item-label > label {
      font-size: 14px;
    }
    .nicetab-input:not(textarea),
    .nicetab-input-affix-wrapper,
    .nicetab-select-single,
    .nicetab-btn {
      min-height: 40px;
      border-radius: 8px;
    }
    .nicetab-input-affix-wrapper > input.nicetab-input {
      min-height: 0;
      height: 22px;
    }
    .nicetab-divider {
      font-size: 16px;
    }
  }
`;
