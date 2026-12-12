import styled from 'styled-components';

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
    .admin-sidebar-heading .anticon {
      font-size: 20px;
      color: var(--workspace-muted, #616875);
    }
    .admin-sidebar-heading h2 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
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
    nav button {
      min-height: 44px;
      flex: 0 0 auto;
      padding: 8px 12px;
      text-align: left;
      border: 1px solid transparent;
      border-radius: 8px;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 14px;
      cursor: pointer;
    }
    nav button[aria-current] {
      background: var(--workspace-button-fill, #673ab7);
      color: #fff;
      border-color: transparent;
    }
    nav button:hover:not([aria-current]) {
      background: var(--workspace-soft, #eee8f8);
    }
    nav button:focus-visible {
      outline: 2px solid var(--workspace-accent, #673ab7);
      outline-offset: 2px;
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
      margin: 0;
      padding: 24px 32px 40px;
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
      padding-bottom: 24px;
      margin-bottom: 24px;
      gap: 16px;
      border-bottom: 1px solid var(--workspace-line, #e5e2eb);
    }
    h1 {
      font-size: 20px;
      font-weight: 600;
      line-height: 32px;
      margin: 0;
    }
    .admin-heading p {
      color: var(--workspace-muted, #616875);
      margin: 4px 0 0;
      font-size: 14px;
      line-height: 24px;
    }
    .admin-heading-actions {
      display: flex;
      align-items: center;
      gap: 16px;
      flex: 0 0 auto;
    }
    .save-status {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: var(--workspace-muted, #616875);
      white-space: nowrap;
    }
    .save-status i {
      width: 6px;
      height: 6px;
      background: #b07827;
      border-radius: 50%;
    }
    .save-status.unsaved {
      color: #91601d;
    }
    .settings-module-intro {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 16px;
    }
    .settings-module-intro h2 {
      margin: 0;
      font-size: 16px;
      line-height: 24px;
      font-weight: 600;
    }
    .settings-module-intro p {
      margin: 4px 0 0;
      font-size: 14px;
      line-height: 24px;
      color: var(--workspace-muted, #616875);
    }
    .settings-module-intro > span {
      font-size: 12px;
      color: var(--workspace-muted, #616875);
      flex-shrink: 0;
    }
    .settings-card {
      border: 1px solid var(--workspace-line, #e5e2eb);
      background: var(--workspace-white, #fff);
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 24px;
    }
    .settings-card-header {
      padding: 16px 24px;
      min-height: 64px;
      background: var(--workspace-canvas, #faf9fc);
      border-bottom: 1px solid var(--workspace-line, #e5e2eb);
    }
    .settings-card-header h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      line-height: 24px;
    }
    .settings-card-header p {
      margin: 4px 0 0;
      font-size: 14px;
      line-height: 24px;
      color: var(--workspace-muted, #616875);
    }
    .setting-control-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      padding: 20px 24px;
      min-height: 80px;
      border-bottom: 1px solid var(--workspace-line, #e5e2eb);
    }
    .setting-control-row:last-child {
      border-bottom: 0;
    }
    .setting-control-label {
      min-width: 0;
      flex: 1;
    }
    .setting-control-label {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .setting-help {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 32px;
      height: 32px;
      width: 32px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--workspace-muted, #616875);
      cursor: pointer;
    }
    .setting-control-label label {
      font-size: 16px;
      font-weight: 400;
      line-height: 24px;
    }
    .setting-control {
      min-width: 0;
      flex-shrink: 0;
      max-width: 52%;
    }
    .setting-control .nicetab-form-item {
      margin: 0;
    }
    .setting-control .nicetab-select {
      width: 208px;
    }
    .setting-control .nicetab-input-number {
      width: 100px;
    }
    .large-control {
      display: block;
    }
    .large-control .setting-control {
      margin-top: 16px;
      max-width: none;
    }
    .large-control .nicetab-form-item-control-input {
      min-height: 0;
    }
    .settings-checkbox-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px 16px;
    }
    .large-control .nicetab-checkbox-wrapper {
      font-size: 14px;
      line-height: 24px;
      align-items: flex-start;
    }
    .setting-control .nicetab-switch {
      min-width: 40px;
      width: 40px;
      height: 24px;
    }
    .setting-control .nicetab-switch-handle {
      top: 4px;
      width: 16px;
      height: 16px;
      inset-inline-start: 4px;
    }
    .setting-control .nicetab-switch-checked .nicetab-switch-handle {
      inset-inline-start: calc(100% - 20px);
    }
    .theme-options {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      max-width: 480px;
    }
    .theme-option.nicetab-radio-wrapper {
      display: grid;
      grid-template-columns: 16px minmax(0, 1fr);
      grid-template-rows: 88px 24px;
      column-gap: 8px;
      row-gap: 16px;
      padding-bottom: 8px;
      margin: 0;
      color: var(--workspace-muted, #616875);
      align-items: center;
    }
    /* AntD's inline baseline spacer would become an implicit third grid row. */
    .theme-option.nicetab-radio-wrapper::after {
      content: none;
      display: none;
    }
    .theme-option > span:last-child {
      display: contents;
    }
    .theme-option .nicetab-radio {
      grid-column: 1;
      grid-row: 2;
      align-self: center;
    }
    .theme-caption {
      grid-column: 2;
      grid-row: 2;
      line-height: 24px;
      font-size: 14px;
    }
    .theme-preview {
      display: grid;
      grid-template-columns: 24px minmax(0, 1fr);
      gap: 8px;
      grid-column: 1 / -1;
      grid-row: 1;
      height: 88px;
      border: 1px solid var(--workspace-control-line, #d8d3e0);
      border-radius: 8px;
      padding: 12px;
      background: #f6f6f8;
    }
    .theme-mini-sidebar {
      border-radius: 3px;
      background: #e0e1e5;
    }
    .theme-mini-lines {
      display: grid;
      grid-template-rows: repeat(5, 5px);
      align-content: space-between;
      padding-block: 2px;
    }
    .theme-mini-lines i {
      background: #dadce1;
      width: 100%;
    }
    .theme-preview.dark {
      background: #26272b;
    }
    .theme-preview.dark .theme-mini-sidebar {
      background: #404146;
    }
    .theme-preview.dark .theme-mini-lines i {
      background: #606167;
    }
    .theme-preview.auto {
      background: linear-gradient(90deg, #f6f6f8 50%, #26272b 50%);
    }
    .theme-preview.auto .theme-mini-lines i {
      background: linear-gradient(90deg, #dadce1 50%, #606167 50%);
    }
    .theme-option.nicetab-radio-wrapper-checked {
      color: var(--workspace-accent-ink, #542b9e);
    }
    .theme-option.nicetab-radio-wrapper-checked .theme-preview {
      outline: 2px solid var(--workspace-accent, #673ab7);
      outline-offset: 2px;
    }
    .time-ranges {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }
    .time-range-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .time-range-row .nicetab-picker {
      width: 130px;
      height: 42px;
      min-height: 42px;
      border-radius: 8px;
    }
    .time-range-row .nicetab-picker-input > input {
      font-size: 16px;
      line-height: 24px;
    }
    .time-range-separator {
      font-size: 12px;
      line-height: 20px;
      color: var(--workspace-muted, #616875);
    }
    .time-range-add.nicetab-btn {
      padding-inline: 0;
      min-height: 32px;
      height: 32px;
      font-size: 12px;
    }
    .settings-number-control {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .settings-input-unit {
      font-size: 12px;
      line-height: 20px;
      color: var(--workspace-muted, #616875);
    }
    .title-rule-add.nicetab-btn {
      width: 100%;
      height: 48px;
      min-height: 48px;
      background: var(--workspace-white, #fff);
      color: var(--workspace-accent-ink, #542b9e);
      border-color: var(--workspace-control-line, #d8d3e0);
    }
    .title-rules-empty {
      margin: 0 0 16px;
      color: var(--workspace-muted, #616875);
      font-size: 14px;
      line-height: 24px;
    }
    .contextmenu-checkbox {
      display: flex;
      align-items: center;
      gap: 12px;
      justify-content: space-between;
      padding: 12px 16px;
      min-height: 64px;
      border-bottom: 1px solid var(--workspace-line, #e5e2eb);
    }
    .settings-footer-note {
      display: flex;
      gap: 8px;
      font-size: 12px;
      line-height: 20px;
      color: var(--workspace-muted, #616875);
      margin: 8px 0 0;
    }
    .nicetab-btn {
      min-height: 40px;
      border-radius: 8px;
    }
    .nicetab-input,
    .nicetab-select-selector,
    .nicetab-input-number,
    .nicetab-picker {
      background: var(--workspace-canvas, #faf9fc);
      border-radius: 8px;
    }
    .nicetab-input:not(textarea),
    .nicetab-select-selector,
    .nicetab-input-number-input {
      min-height: 40px;
    }
    .nicetab-select-single {
      height: 40px;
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
    .contextmenu-checkbox .nicetab-btn {
      width: 40px;
      height: 40px;
      min-height: 40px;
      padding: 0;
    }
    @media (max-width: 1000px) {
      grid-template-columns: 264px minmax(0, 1fr);
      .admin-inner {
        padding: 24px;
      }
      .admin-heading-actions {
        gap: 8px;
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
      .admin-heading {
        flex-wrap: wrap;
      }
      .setting-control-row {
        padding: 16px;
        gap: 16px;
      }
      .setting-control-label {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .setting-help {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 32px;
        height: 32px;
        width: 32px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: var(--workspace-muted, #616875);
        cursor: pointer;
      }
      .setting-control-label label {
        font-size: 14px;
      }
      .setting-control {
        max-width: 48%;
      }
      .setting-control .nicetab-select {
        width: 160px;
      }
    }
  }
`;
