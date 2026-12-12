import styled from 'styled-components';
import type { StyledThemeProps } from '~/entrypoints/types';

export const StyledContainer = styled.div<{ theme: StyledThemeProps }>`
  @layer woootab-legacy {
    --popup-text: ${props => (props.theme.type === 'dark' ? '#eceaf2' : '#303641')};
    --popup-muted: ${props => (props.theme.type === 'dark' ? '#b9b5c7' : '#616875')};
    --popup-paper: ${props => (props.theme.type === 'dark' ? '#292631' : '#fff')};
    --popup-ground: ${props => (props.theme.type === 'dark' ? '#23212a' : '#faf9fc')};
    --popup-soft: ${props => (props.theme.type === 'dark' ? '#322d3d' : '#f2f0f6')};
    --popup-line: ${props => (props.theme.type === 'dark' ? '#413a4d' : '#e5e2eb')};
    --popup-accent: ${props => (props.theme.type === 'dark' ? '#dfcaff' : '#542b9e')};
    --popup-selected: ${props => (props.theme.type === 'dark' ? '#3d304f' : '#eee8f8')};
    box-sizing: border-box;
    width: 464px;
    margin-inline: auto;
    max-width: 100vw;
    height: 600px;
    max-height: 100dvh;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--popup-paper);
    color: var(--popup-text);
    font-family: Lexend, 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
    font-size: 16px;
    line-height: 1.6;
    &.popup-wide {
      width: 560px;
    }
    .popup-header {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 72px;
      padding: 16px;
      flex-shrink: 0;
      border-bottom: 1px solid var(--popup-line);
      background: var(--popup-soft);
    }
    .workspace-brand {
      font-size: 20px;
      font-weight: 600;
      letter-spacing: 0;
    }
    .popup-header h2 {
      margin: 0;
      min-width: 0;
      font-size: 18px;
      line-height: 24px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .popup-header-actions {
      margin-left: auto;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .popup-header .nicetab-btn,
    .popup-bottom .nicetab-btn,
    .popup-search .nicetab-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 32px;
      height: 32px;
      padding: 0;
      color: var(--popup-muted);
      font-size: 20px;
      border: 1px solid var(--popup-line);
      border-radius: 8px;
      box-shadow: none;
      background: var(--popup-soft);
    }
    .popup-toolbar {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
      padding: 16px;
      border-bottom: 1px solid var(--popup-line);
      flex-shrink: 0;
    }
    .popup-tool {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-width: 0;
      height: 56px;
      min-height: 56px;
      gap: 4px;
      padding: 8px 4px;
      border: 1px solid var(--popup-line);
      border-radius: 8px;
      color: var(--popup-muted);
      background: var(--popup-ground);
      cursor: pointer;
      font: inherit;
    }
    .popup-tool > .anticon {
      font-size: 20px;
    }
    .popup-tool > span:not(.anticon) {
      display: block;
      max-width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 12px;
      line-height: 16px;
    }
    &.popup-wide .popup-tool {
      flex-direction: row;
      justify-content: flex-start;
      height: 40px;
      min-height: 40px;
      gap: 8px;
      padding: 8px 12px;
    }
    .popup-tool:hover:not(:disabled),
    .nicetab-btn:hover:not(:disabled),
    .popup-bottom > button:hover {
      background: var(--popup-selected);
      color: var(--popup-accent);
      border-color: #cbb9e6;
    }
    .popup-tool:disabled {
      opacity: 0.32;
      cursor: not-allowed;
    }
    .popup-options {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      gap: 16px;
      padding: 16px;
      border-bottom: 1px solid var(--popup-line);
    }
    .popup-pinned-toggle {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      color: var(--popup-muted);
      font-size: 14px;
      line-height: 24px;
    }
    .popup-options > small {
      color: var(--popup-muted);
      font-size: 12px;
      white-space: nowrap;
    }
    .nicetab-switch.nicetab-switch-checked {
      background: #673ab7;
    }
    .popup-search {
      display: flex;
      gap: 8px;
      align-items: center;
      padding: 12px 16px;
      flex-shrink: 0;
    }
    .popup-search .nicetab-input-affix-wrapper {
      min-width: 0;
      min-height: 40px;
      border-radius: 8px;
      font-size: 14px;
      background: var(--popup-paper);
    }
    .block-opened-tabs {
      flex: 1;
      min-height: 0;
      padding: 0 16px 16px;
      overflow-y: auto;
      scrollbar-gutter: stable;
      scrollbar-width: auto;
      scrollbar-color: auto;
    }
    .block-opened-tabs::-webkit-scrollbar {
      width: 11px !important;
    }
    .block-opened-tabs::-webkit-scrollbar-track {
      background: var(--popup-ground);
    }
    .block-opened-tabs::-webkit-scrollbar-thumb {
      background: #dadddf;
      border: 3px solid var(--popup-ground);
      border-radius: 8px;
    }
    .popup-ungrouped {
      border: 1px solid var(--popup-line);
      border-radius: 8px;
      margin-bottom: 16px;
      overflow: hidden;
    }
    .popup-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 64px;
      padding: 12px 16px;
      border-top: 1px solid var(--popup-line);
      background: var(--popup-ground);
      flex-shrink: 0;
    }
    .popup-bottom > button:not(.nicetab-btn) {
      min-height: 32px;
      border: 0;
      background: transparent;
      padding: 0;
      font: inherit;
      font-size: 14px;
      color: var(--popup-accent);
      cursor: pointer;
    }
    .popup-bottom .nicetab-btn {
      background: transparent;
      border-color: transparent;
    }
    .popup-theme {
      flex-shrink: 0;
      padding: 8px 16px;
    }
    .popup-error {
      flex-shrink: 0;
      font-size: 12px;
    }
    .popup-send-menu {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 16px;
    }
    .popup-send-menu button {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      min-height: 44px;
      padding: 10px 12px;
      border: 1px solid var(--popup-line);
      border-radius: 8px;
      background: var(--popup-ground);
      color: var(--popup-text);
      font: inherit;
      font-size: 14px;
      text-align: left;
      cursor: pointer;
    }
    .popup-send-menu button:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    :is(button, input):focus-visible {
      outline: 2px solid var(--popup-accent);
      outline-offset: 2px;
    }
    .anticon svg {
      display: block;
      flex: none;
    }
    @media (max-height: 480px) {
      .popup-header {
        min-height: 60px;
        padding-block: 10px;
      }
      .popup-toolbar {
        padding-block: 10px;
      }
      .popup-options {
        padding-block: 10px;
      }
      .popup-bottom {
        min-height: 52px;
        padding-block: 8px;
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

export const StyledRowActions = styled.div`
  @layer woootab-legacy {
    display: grid;
    grid-template-columns: repeat(3, 32px);
    gap: 8px;
    align-items: center;
    width: 112px;
    min-width: 112px;
    button,
    .action-placeholder {
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--popup-muted);
      font-size: 20px;
      line-height: 1;
    }
    button {
      cursor: pointer;
    }
    button:hover:not(:disabled) {
      background: var(--popup-selected);
      color: var(--popup-accent);
    }
    button.row-remove:hover:not(:disabled) {
      background: #fcf0f3;
      color: #a83952;
    }
    button:disabled {
      opacity: 0.32;
      cursor: not-allowed;
    }
    .row-collapse {
      font-size: 14px;
    }
  }
`;

export const StyledGroupWrapper = styled.section`
  @layer woootab-legacy {
    margin: 0 0 16px;
    border: 1px solid var(--popup-line);
    border-radius: 8px;
    overflow: hidden;
    .group-title {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 112px;
      align-items: center;
      gap: 8px;
      min-height: 44px;
      padding: 4px 8px 4px 12px;
      background: var(--popup-soft);
    }
    .group-toggle {
      display: grid;
      grid-template-columns: 24px minmax(0, 1fr) 24px;
      align-items: center;
      column-gap: 12px;
      min-width: 0;
      min-height: 32px;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--popup-text);
      text-align: left;
      cursor: pointer;
      font: inherit;
    }
    .group-toggle > .anticon {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: var(--popup-muted);
    }
    .group-name {
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      font-size: 14px;
      line-height: 24px;
      font-weight: 600;
    }
    .group-toggle small {
      width: 24px;
      font-size: 12px;
      color: var(--popup-muted);
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    &.collapsed .tab-list {
      display: none;
    }
  }
`;
export const StyledTabItem = styled.div`
  @layer woootab-legacy {
    display: grid;
    grid-template-columns: 24px minmax(0, 1fr) 112px;
    align-items: center;
    column-gap: 12px;
    min-height: 48px;
    padding: 8px 8px 8px 12px;
    & + & {
      border-top: 1px solid var(--popup-line);
    }
    &:hover {
      background: var(--popup-soft);
    }
    &.active {
      background: var(--popup-selected);
      box-shadow: inset 2px 0 #673ab7;
    }
    .favicon-box {
      width: 24px;
      height: 24px;
      flex-shrink: 0;
    }
    .tab-item-title {
      min-width: 0;
      min-height: 32px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--popup-text);
      font: inherit;
      font-size: 14px;
      line-height: 24px;
      text-align: left;
      cursor: pointer;
    }
    &.active .tab-item-title {
      font-weight: 500;
      color: var(--popup-accent);
    }
    &.discarded .tab-item-title {
      color: var(--popup-muted);
      opacity: 0.65;
    }
  }
`;
export default { name: 'popup-app-styled' };
