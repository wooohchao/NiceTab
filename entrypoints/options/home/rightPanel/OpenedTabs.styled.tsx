import styled from 'styled-components';
import { StyledEllipsis } from '~/entrypoints/common/style/Common.styled';

export const StyledGroupWrapper = styled.div<{ $color?: string }>`
  @layer woootab-legacy {
    --native-group-color: ${props => props.$color || 'var(--workspace-muted)'};
    margin-bottom: 16px;

    .group-header {
      position: relative;
      display: flex;
      align-items: center;
      gap: 4px;
      cursor: pointer;
      padding: 4px 0;
      font-size: 12px;
      color: ${props => props.theme.colorTextSecondary || '#666'};
      user-select: none;

      &:hover {
        color: ${props => props.theme.colorText || '#000'};
      }

      .group-toggle {
        display: flex;
        align-items: center;
        gap: 6px;
        flex: 1;
        min-width: 0;
        padding: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .group-toggle:focus-visible {
        outline: 2px solid var(--workspace-accent);
        outline-offset: 3px;
      }
      .group-count {
        color: var(--workspace-subtle);
        font-size: 12px;
      }
      &:hover .group-count,
      &:focus-within .group-count {
        opacity: 0;
      }
      .collapse-icon-btn {
        display: flex;
        align-items: center;
        width: 24px;
        height: 24px;
        font-size: 24px;
        flex-shrink: 0;
      }

      .group-name {
        flex: 1;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .group-collapse-indicator {
        display: grid;
        place-items: center;
        width: 24px;
        height: 24px;
        flex: none;
        font-size: 16px;
      }
      .group-actions {
        opacity: 0;
        position: absolute;
        right: 0;
        background: var(--workspace-white, #fff);
        flex-shrink: 0;
        display: flex;
        align-items: center;
        padding: 0 8px;
      }
    }

    .group-header:hover .group-actions,
    .group-header:focus-within .group-actions {
      opacity: 1;
    }
    .tab-list {
      display: block;
      .tab-list-item {
        position: relative;
        padding-left: 24px;
        .group-color-flag {
          position: absolute;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          background-color: ${props => props.$color || 'transparent'};
        }
      }
    }

    &.collapsed {
      .tab-list {
        display: none;
      }
    }
  }
`;

export const StyledTabItem = styled.div`
  @layer woootab-legacy {
    position: relative;
    display: flex;
    align-items: center;
    padding: 2px 8px;
    gap: 8px;
    &:hover,
    &.active {
      background: ${props => props.theme.colorPrimaryBg || 'rgba(0, 0, 0, 0.1)'};
    }
    &.highlighted {
      background: ${props => props.theme.colorWarningHover};
    }
    // &.active:before {
    //   content: '';
    //   position: absolute;
    //   left: 0;
    //   top: 0;
    //   width: 3px;
    //   height: 100%;
    //   background: ${props => props.theme.colorPrimary};
    // }
    .favicon-box {
      margin-right: 0;
    }
    .tab-item-title {
      flex: 1;
      overflow: hidden;
      font-size: 12px;
      cursor: pointer;
      color: ${props => props.theme.colorText || '#000'};
      ${StyledEllipsis}
    }
    .action-icon-btn {
      flex-shrink: 0;
    }
    &.discarded {
      .tab-item-title,
      .btn-discarded {
        color: ${props => props.theme.colorTextQuaternary || 'rgba(0, 0, 0, 0.25)'};
      }
    }
  }
`;

export const StyledOpenedTabsHeader = styled.div`
  @layer woootab-legacy {
    flex-shrink: 0;
    .opened-tabs-title {
      height: 40px;
      min-height: 40px;
      margin-bottom: 24px;
      padding-right: 24px;
      font-size: 18px;
      font-weight: 600;
      gap: 8px;
    }
    .opened-tabs-title > .anticon {
      font-size: 16px;
      color: var(--workspace-muted);
    }
    .opened-tabs-total {
      border-radius: 5px;
      padding: 1px 6px;
      background: var(--workspace-soft);
      color: #7c6caa;
      font-size: 10px;
      font-weight: 400;
      line-height: 16px;
    }
    .btn-tips {
      opacity: 0;
    }
    &:hover .btn-tips,
    &:focus-within .btn-tips {
      opacity: 1;
    }
    .opened-tabs-caption {
      display: none;
      align-items: center;
      gap: 6px;
      font-size: 10px;
      line-height: 16px;
      color: var(--workspace-muted);
      margin: 12px 0 20px;
    }
    .opened-tabs-caption > i {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #32826d;
    }
  }
`;

export const StyledOpenedTabsActions = styled.div`
  @layer woootab-legacy {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 0;
    border-top: 1px solid var(--workspace-line);
    border-bottom: 1px solid var(--workspace-line);
    font-size: 11px;
    user-select: none;
    .nicetab-checkbox-wrapper {
      font-size: 11px;
      color: var(--workspace-muted);
    }
    .opened-tabs-selection-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .selected-count-text {
      font-size: 10px;
      color: var(--workspace-accent);
    }
    .nicetab-btn {
      color: var(--workspace-accent);
      font-size: 12px;
      padding: 0 4px;
    }
    .nicetab-btn:disabled {
      color: var(--workspace-subtle);
    }
    + .opened-tabs-list {
      padding-top: 12px;
    }
  }
`;

export default {
  name: 'opened-tabs-styled',
};
