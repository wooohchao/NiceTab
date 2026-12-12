import styled from 'styled-components';
import { StyledCollectionPage } from '../components/CollectionPage.styled';

export const StyledImportExport = styled(StyledCollectionPage)`
  @layer woootab-legacy {
    .transfer-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
      align-items: stretch;
      gap: 24px;
    }
    .transfer-section {
      min-width: 0;
      border: 1px solid var(--collection-line);
      border-radius: 12px;
      overflow: hidden;
      background: var(--collection-paper);
    }
    .transfer-section-header {
      padding: 16px 24px;
      min-height: 64px;
      background: var(--collection-soft);
      border-bottom: 1px solid var(--collection-line);
    }
    .module-title {
      display: flex;
      align-items: center;
      min-height: 32px;
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      line-height: 24px;
    }
    .transfer-section-header p {
      margin: 4px 0 0;
      color: var(--collection-muted);
      font-size: 14px;
      line-height: 24px;
    }
    .transfer-body {
      padding: 24px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .transfer-section {
      display: flex;
      flex-direction: column;
    }
    .transfer-body .transfer-buttons {
      margin-top: auto;
      justify-content: flex-end;
    }
    .transfer-section .nicetab-form {
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .transfer-section .nicetab-form > .transfer-buttons {
      padding-top: 8px;
    }
    .export-section .transfer-buttons {
      padding-top: 8px;
    }
    .import-section .transfer-section-header {
      padding-inline: 37px;
    }
    .export-section .transfer-section-header {
      padding-inline: 48px;
    }
    .nicetab-form-item {
      margin-bottom: 24px;
    }
    .import-section .nicetab-form-item > .nicetab-row {
      row-gap: 12px;
    }
    .import-section .nicetab-form-item .nicetab-form-item-label {
      padding-inline: 13px;
    }
    .nicetab-form-item-label > label {
      font-size: 16px;
      font-weight: 500;
      height: 24px;
      line-height: 24px;
    }
    .import-section .transfer-mode-field .nicetab-form-item-label > label {
      height: 32px;
    }
    .transfer-mode-label {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .transfer-mode-help.nicetab-btn {
      width: 32px;
      height: 32px;
      padding: 0;
      color: var(--collection-muted);
    }
    .nicetab-select {
      height: 42px;
    }
    .nicetab-select-selector {
      padding-inline: 12px !important;
      background: var(--collection-soft) !important;
      font-size: 16px;
    }
    textarea.nicetab-input {
      padding: 8px 12px;
      background: var(--collection-soft);
      font-size: 16px;
      line-height: 24px;
    }
    .nicetab-radio-group {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      padding: 4px;
      background: var(--collection-soft);
      border: 1px solid var(--collection-line);
      border-radius: 8px;
    }
    .nicetab-radio-button-wrapper {
      flex: 1;
      text-align: center;
      height: 40px;
      line-height: 40px;
      border: 0;
      border-radius: 4px;
      font-size: 14px;
      background: transparent;
    }
    .nicetab-radio-button-wrapper::before {
      display: none;
    }
    .nicetab-radio-button-wrapper-checked {
      background: var(--collection-paper) !important;
      color: var(--collection-accent-ink) !important;
      box-shadow: inset 0 0 0 1px var(--workspace-selected-line, #cbb9e6) !important;
    }
    .transfer-target {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px;
      padding: 24px;
      background: ${p => (p.theme.type === 'dark' ? '#322d3d' : '#f2f0f6')};
      border-radius: 8px;
      margin-bottom: 24px;
    }
    .transfer-target > div {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      min-width: 0;
    }
    .transfer-target strong {
      font-size: clamp(24px, 3vw, 36px);
      font-weight: 600;
      line-height: 1.2;
    }
    .transfer-target span {
      font-size: 14px;
      color: var(--collection-muted);
    }
    .transfer-buttons {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .transfer-wide {
      grid-column: 1/-1;
    }
    .transfer-file-actions .transfer-buttons {
      padding-top: 8px;
    }
    .transfer-file-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      padding: 24px;
    }
    .transfer-scope {
      margin: 24px 0 0;
      color: var(--collection-muted);
      font-size: 12px;
    }
    .transfer-config-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .transfer-config-header > div {
      min-width: 0;
    }
    .transfer-config-header .module-title {
      min-height: 24px;
    }
    .transfer-json-badge {
      flex: none;
      padding: 4px 8px;
      border-radius: 4px;
      background: var(--collection-selected);
      color: var(--collection-accent-ink);
      font-size: 12px;
      line-height: 20px;
    }
    .transfer-config-section .transfer-body {
      display: block;
      flex: none;
    }
    .transfer-config-overview {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
    }
    .transfer-config-copy {
      min-width: 0;
      flex: 1 1 320px;
    }
    .transfer-config-copy strong {
      font-size: 13px;
    }
    .transfer-config-copy p {
      margin: 4px 0 0;
      color: var(--collection-muted);
      font-size: 14px;
      line-height: 24px;
    }
    .transfer-config-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      flex-wrap: wrap;
      margin-left: auto;
    }
    .transfer-config-divider {
      margin: 24px 0;
      border: 0;
      border-top: 1px solid var(--collection-line);
    }
    .transfer-config-file {
      display: block;
      margin-bottom: 20px;
      font-size: 14px;
      line-height: 24px;
    }
    .transfer-config-file > span {
      display: block;
      margin-bottom: 8px;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
    }
    .transfer-config-file input {
      display: block;
      width: 100%;
      min-width: 0;
      padding: 8px 12px;
      border: 1px solid var(--collection-control-line);
      border-radius: 8px;
      background: var(--collection-soft);
      color: inherit;
      font: inherit;
      font-size: 16px;
      line-height: 24px;
    }
    .transfer-config-file input::file-selector-button {
      margin-right: 8px;
      padding: 5px 8px;
      border: 0;
      border-radius: 4px;
      background: var(--collection-selected);
      color: var(--collection-accent-ink);
      font: inherit;
      cursor: pointer;
    }
    .transfer-config-file input:focus-visible {
      outline: 2px solid var(--collection-accent-ink);
      outline-offset: 2px;
    }
    .transfer-config-file input:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    @media (max-width: 1100px) {
      .transfer-grid {
        grid-template-columns: minmax(0, 1fr);
      }
      .transfer-wide {
        grid-column: auto;
      }
    }
  }
`;
