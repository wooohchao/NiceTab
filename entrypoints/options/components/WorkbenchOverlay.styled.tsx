import { createGlobalStyle } from 'styled-components';

/** Options-only portals share the workbench theme; popup keeps its own viewport layout. */
export const WorkbenchOverlayStyle = createGlobalStyle`
  .nicetab-modal-root {
    --overlay-surface: ${p => (p.theme.type === 'dark' ? '#292631' : '#fff')};
    --overlay-text: ${p => (p.theme.type === 'dark' ? '#eceaf2' : '#303641')};
    --overlay-muted: ${p => (p.theme.type === 'dark' ? '#b9b5c7' : '#616875')};
    --overlay-line: ${p => (p.theme.type === 'dark' ? '#63596e' : '#d8d3e0')};
    font-family: Lexend, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
  }
  .nicetab-modal-root .nicetab-modal-mask,
  .nicetab-drawer .nicetab-drawer-mask {
    background: #26203742;
    backdrop-filter: blur(4px);
  }
  .nicetab-modal-root .nicetab-modal-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
  }
  .nicetab-modal-root .nicetab-modal {
    top: auto;
    margin: 0;
    padding-bottom: 0;
    width: 460px !important;
    max-width: calc(100vw - 32px);
  }
  .nicetab-modal-root .nicetab-modal.workbench-wide-modal {
    width: 600px !important;
  }
  .nicetab-modal-root .nicetab-modal-content {
    padding: 24px;
    border-radius: 16px;
    border: 1px solid var(--overlay-line);
    background: var(--overlay-surface);
    color: var(--overlay-text);
    box-shadow: 0 20px 80px #26203726;
    max-height: calc(100dvh - 48px);
    overflow: auto;
  }
  .nicetab-modal-root .nicetab-modal-header {
    display: flex;
    align-items: center;
    min-height: 40px;
    padding-inline-end: 48px;
    margin-bottom: 24px;
    background: transparent;
  }
  .nicetab-modal-root .nicetab-modal-close {
    top: 24px;
    inset-inline-end: 24px;
    width: 40px;
    height: 40px;
  }
  .nicetab-modal-root .nicetab-modal-title,
  .nicetab-modal-root .nicetab-modal-confirm-title {
    color: var(--overlay-text);
    font-size: 20px;
    font-weight: 600;
    line-height: 32px;
  }
  .nicetab-modal-root .nicetab-modal-body,
  .nicetab-modal-root .nicetab-modal-confirm-content {
    font-size: 16px;
    line-height: 1.6;
    color: var(--overlay-muted);
  }
  .nicetab-modal-root .nicetab-modal-confirm-content {
    margin-top: 16px;
    margin-inline-start: 0 !important;
  }
  .nicetab-modal-root .nicetab-modal-confirm-body > .anticon {
    display: none;
  }
  .nicetab-modal-root .nicetab-modal-footer,
  .nicetab-modal-root .nicetab-modal-confirm-btns {
    margin-top: 24px;
  }
  .nicetab-modal-root .nicetab-btn {
    min-height: 40px;
    border-radius: 8px;
    box-shadow: none;
  }
  .nicetab-modal-root .nicetab-form-item-label > label {
    color: var(--overlay-text);
    font-size: 16px;
  }
  .nicetab-modal-root .nicetab-input,
  .nicetab-modal-root .nicetab-input-affix-wrapper,
  .nicetab-modal-root .nicetab-select-selector {
    min-height: 40px;
    border-color: var(--overlay-line);
    border-radius: 8px;
    font-size: 16px;
  }
  .nicetab-modal-root .nicetab-input-affix-wrapper > input.nicetab-input {
    min-height: 0;
    height: 24px;
    padding-block: 0;
  }
  .nicetab-modal-root .sync-config-modal .divider { display: none; }
  .nicetab-modal-root .sync-config-modal .nicetab-form-item-label { text-align: left; }
  .nicetab-modal-root .sync-config-modal .nicetab-form-item-label > label { font-size: var(--secondary-small); line-height: 24px; }
  .nicetab-modal-root .sync-config-modal .nicetab-input,
  .nicetab-modal-root .sync-config-modal .nicetab-input-affix-wrapper { font-size: var(--secondary-small); }
  .nicetab-modal-root .sync-config-modal .connection-form-actions .nicetab-form-item-control-input-content { display: flex; justify-content: flex-end; gap: 8px; }
  .nicetab-modal-root .sync-config-modal .nicetab-form-item:has([role='switch']) { grid-column: 1 / -1; }
  .nicetab-modal-root .sync-config-modal .nicetab-form-item:has([role='switch']) > .nicetab-form-item-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
  .nicetab-modal-root .sync-config-modal .nicetab-form-item:has([role='switch']) .nicetab-form-item-label { min-width: 0; width: auto; padding: 0; }
  .nicetab-modal-root .sync-config-modal .nicetab-form-item:has([role='switch']) .nicetab-form-item-control { min-width: 0; width: auto; }
  .nicetab-modal-root .sync-config-modal .connection-config-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 16px; }
  .nicetab-modal-root .sync-config-modal .connection-config-grid > .full-width { grid-column: 1 / -1; }
  .nicetab-modal-root .sync-config-modal .config-item-form-box { min-width: 0; }
  .snapshot-details-drawer .nicetab-drawer-header-title { min-width: 0; }
  .snapshot-details-drawer .snapshot-drawer-title { min-width: 0; }
  .snapshot-details-drawer .snapshot-drawer-eyebrow { color: var(--muted); font-size: var(--secondary-caption); }
  .snapshot-details-drawer .snapshot-drawer-title h2 { margin-top: 6px; }
  .snapshot-details-drawer .snapshot-drawer-close { width: 40px; height: 40px; padding: 0; }
  .snapshot-details-drawer .drawer-tab > .favicon-box { flex: none; margin: 0; }
  .snapshot-details-drawer .drawer-tab .detail-tab-title { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .snapshot-details-drawer .detail-group-header { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; }
  .nicetab-modal-root .sync-config-modal .connection-token-link { margin-bottom: 16px; }
  .nicetab-modal-root .sync-config-modal .connection-token-link a { display: inline-flex; align-items: center; gap: 8px; color: var(--purple); }
  .nicetab-modal-root .sync-config-modal .connection-config-item { position: relative; display: block; margin-bottom: 16px; padding: 16px; border: 1px solid var(--overlay-line); border-radius: 8px; }
  .nicetab-modal-root .sync-config-modal .connection-config-item .config-item-form-box { padding: 0; border: 0; }
  .nicetab-modal-root .sync-config-modal .connection-config-item .config-item-action-box { position: absolute; top: 8px; right: 8px; margin: 0; }
  .nicetab-modal-root .sync-config-modal .connection-config-item .dynamic-delete-button { display: grid; place-items: center; width: 32px; min-width: 32px; height: 32px; min-height: 32px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--overlay-muted); cursor: pointer; }
  .nicetab-modal-root .sync-config-modal .connection-config-item .dynamic-delete-button:hover { color: var(--danger); background: var(--purple-soft); }
  .nicetab-modal-root .sync-config-modal .connection-config-item .dynamic-delete-button:focus-visible { outline: 2px solid var(--purple); outline-offset: 2px; }
  .nicetab-modal-root .sync-config-modal .connection-config-item .dynamic-delete-button .icon { width: 20px; height: 20px; }
  .nicetab-modal-root .sync-config-modal .connection-config-grid > .full-width:first-child .nicetab-form-item-label { padding-inline-end: 36px; }
  .nicetab-modal-root .sync-config-modal .nicetab-switch { min-width: 40px; width: 40px; height: 24px; }
  .nicetab-modal-root .sync-config-modal .nicetab-switch-handle { top: 4px; inset-inline-start: 4px; width: 16px; height: 16px; }
  .nicetab-modal-root .sync-config-modal .nicetab-switch-checked .nicetab-switch-handle { inset-inline-start: calc(100% - 20px); }
  @media (max-width: 600px) {
    .nicetab-modal-root .sync-config-modal .connection-config-grid { grid-template-columns: minmax(0, 1fr); }
  }
  @media (prefers-reduced-motion: reduce) {
    .nicetab-modal-root * { animation: none !important; transition: none !important; }
  }
`;
