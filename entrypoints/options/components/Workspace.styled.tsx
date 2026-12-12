import { css } from 'styled-components';

/** Shared frame and controls for the frozen workbench; page layouts own their content. */
export const workspaceStyles = css`
  --workspace-sidebar-width: 264px;
  --workspace-top: 68px;
  --workspace-footer: 36px;
  --workspace-rail: 32px;
  --workspace-accent: ${p => (p.theme.type === 'dark' ? '#c3a7ef' : '#673ab7')};
  --workspace-button-fill: ${p => (p.theme.type === 'dark' ? '#8150c4' : '#673ab7')};
  --workspace-accent-ink: ${p => (p.theme.type === 'dark' ? '#dfcaff' : '#542b9e')};
  --workspace-text: ${p => (p.theme.type === 'dark' ? '#eceaf2' : '#303641')};
  --workspace-muted: ${p => (p.theme.type === 'dark' ? '#b9b5c7' : '#616875')};
  --workspace-subtle: ${p => (p.theme.type === 'dark' ? '#aaa5b7' : '#76818b')};
  --workspace-line: ${p => (p.theme.type === 'dark' ? '#413a4d' : '#e5e2eb')};
  --workspace-control-line: ${p => (p.theme.type === 'dark' ? '#63596e' : '#d8d3e0')};
  --workspace-frame: ${p => (p.theme.type === 'dark' ? '#25232c' : '#f2f0f6')};
  --workspace-canvas: ${p => (p.theme.type === 'dark' ? '#23212a' : '#f8f7fa')};
  --workspace-white: ${p => (p.theme.type === 'dark' ? '#292631' : '#fff')};
  --workspace-soft: ${p => (p.theme.type === 'dark' ? '#3d304f' : '#eee8f8')};
  --workspace-selected-line: ${p => (p.theme.type === 'dark' ? '#81619e' : '#cbb9e6')};
  --workspace-card: ${p => (p.theme.type === 'dark' ? '#322d3d' : '#f4f3f6')};
  --workspace-card-hover: var(--workspace-white);
  --workspace-card-line: var(--workspace-line);
  --workspace-control: 40px;
  --workspace-radius: 8px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: 100%;
  min-width: 0;
  grid-template-rows: var(--workspace-top) minmax(0, 1fr) var(--workspace-footer);
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
  font-family: Lexend, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
  font-size: 14px;
  line-height: 1.6;
  background: var(--workspace-frame);
  color: var(--workspace-text);
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  &,
  & * {
    scrollbar-width: none;
    scrollbar-gutter: auto;
  }
  &::-webkit-scrollbar,
  & *::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }
  input,
  button,
  textarea,
  select {
    font-family: inherit;
  }
  :focus-visible {
    outline: 2px solid var(--workspace-accent);
    outline-offset: 3px;
  }
  .header-navbar {
    position: static;
    display: flex;
    align-items: center;
    height: var(--workspace-top);
    padding: 0;
    gap: 24px;
    border: 0;
    box-shadow: none;
    background: var(--workspace-frame);
  }
  .header-brand {
    width: var(--workspace-sidebar-width);
    flex: 0 0 var(--workspace-sidebar-width);
    height: 100%;
    padding: 0 28px;
    display: flex;
    align-items: center;
    color: var(--workspace-accent);
  }
  .header-brand .workspace-brand {
    font-size: 16px;
    letter-spacing: -0.3px;
  }
  .header-brand img {
    width: 30px;
    height: 30px;
  }
  .brand-wordmark {
    display: grid;
    width: 166px;
    max-width: 100%;
    color: var(--workspace-accent);
  }
  .brand-wordmark-text {
    font-family: 'Kaiti SC', STKaiti, KaiTi, 'Songti SC', serif;
    font-size: 25px;
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: 1px;
    white-space: nowrap;
  }
  .brand-wordmark-flourish {
    display: block;
    width: 153px;
    height: 12px;
    stroke: currentColor;
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0.65;
  }
  .navbar-menu {
    display: flex;
    flex: 1;
    min-width: 0;
    margin: 0;
    height: 40px;
    line-height: 38px;
    gap: 8px;
    border: 0;
    background: transparent;
  }
  .navbar-menu .nicetab-menu-item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 40px;
    padding: 0 16px;
    gap: 12px;
    border: 1px solid transparent;
    border-radius: 12px;
    color: var(--workspace-muted);
    font-size: 13px;
  }
  .navbar-menu .nicetab-menu-item .anticon {
    font-size: 20px;
  }
  .header-navbar .navbar-menu .nicetab-menu-item .nicetab-menu-title-content {
    margin: 0;
    margin-inline-start: 0;
  }
  .navbar-menu .nicetab-menu-item::after {
    display: none;
  }
  .navbar-menu .nicetab-menu-item-selected {
    color: var(--workspace-accent);
    border-color: var(--workspace-selected-line);
    background: var(--workspace-soft);
    font-weight: 500;
  }
  .header-navbar .menu-right .nicetab-space-item {
    display: contents;
  }
  .header-navbar .menu-right {
    flex: none;
    gap: 8px !important;
    padding: 0 28px 0 0;
  }
  .header-version,
  .header-theme,
  .header-github,
  .workspace-status,
  .header-theme-type,
  .header-language {
    display: none;
  }
  .header-workspace-link,
  .header-actions {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 8px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: var(--workspace-muted);
    font-size: 20px;
  }
  .header-workspace-link:hover,
  .header-actions:hover {
    color: var(--workspace-accent);
    background: var(--workspace-soft);
  }
  .main-content {
    position: relative;
    width: 100%;
    max-width: none;
    height: 100%;
    min-height: 0;
    padding: 0;
    margin: 0;
    overflow: hidden;
  }
  .workspace-footer {
    display: grid;
    grid-template-columns: var(--workspace-sidebar-width) minmax(0, 1fr);
    align-items: center;
    height: var(--workspace-footer);
    font-size: 10px;
    color: var(--workspace-subtle);
  }
  .workspace-footer-brand {
    display: flex;
    align-items: center;
    min-height: var(--workspace-footer);
    padding: 0 28px;
  }
  .workspace-footer-actions {
    display: flex;
    justify-content: flex-end;
    gap: 16px;
    padding: 0 32px;
  }
  .workspace-footer button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 32px;
    padding: 0;
    background: transparent;
    border: 0;
    color: inherit;
    cursor: pointer;
    font-size: 11px;
  }
  .float-button-box {
    display: none;
  }
  .workspace-view-switch {
    display: contents;
  }
  .workspace-view-switch button {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    padding: 4px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: transparent;
    color: var(--workspace-muted);
    cursor: pointer;
  }
  .workspace-view-switch button.active {
    color: var(--workspace-accent);
    background: var(--workspace-soft);
  }
  .nicetab-btn {
    box-shadow: none;
  }
  .nicetab-btn-primary:not(:disabled) {
    background: var(--workspace-button-fill);
    border-color: var(--workspace-button-fill);
    color: #fff;
  }
  .favicon-backdrop {
    display: none;
  }
  @media (min-width: 1700px) {
    --workspace-rail: 40px;
  }
  @media (max-width: 1100px) {
    .header-navbar {
      gap: 12px;
    }
    .navbar-menu .nicetab-menu-item {
      padding-inline: 10px;
      gap: 8px;
    }
    .header-navbar .menu-right {
      padding-right: 12px;
    }
  }
  @media (max-width: 700px) {
    --workspace-top: 112px;
    --workspace-rail: 16px;
    .header-navbar {
      flex-wrap: wrap;
      align-content: start;
      height: 112px;
      gap: 0;
    }
    .header-brand {
      height: 56px;
      flex: 1;
    }
    .header-navbar .menu-right {
      height: 56px;
      order: 1;
    }
    .navbar-menu {
      flex: 1 0 100%;
      order: 2;
      height: 56px;
      padding: 8px 12px;
    }
    .navbar-menu .nicetab-menu-item {
      padding-inline: 8px;
    }
    .workspace-footer {
      grid-template-columns: 1fr auto;
    }
    .workspace-footer-actions {
      padding-right: 16px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
  }
`;
