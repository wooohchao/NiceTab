import styled from 'styled-components';

/* The frozen popup sheets own the editor visuals; only React controls need adapters. */
export const StyledSiteIconEditor = styled.section`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  color: var(--text);
  background: var(--white);
  font: inherit;
  .icon-target > .target-text {
    min-width: 0;
  }
  .target-icon {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
  }
  .target-icon :is(img, .favicon-box) {
    width: 28px;
    height: 28px;
    margin: 0;
    object-fit: contain;
  }
  .icon-scope[aria-pressed='true'] {
    background: var(--white);
    border-color: var(--purple-line);
    box-shadow: 0 1px 4px #29203908;
    color: var(--purple);
  }
  .icon-scope {
    border: 1px solid transparent;
  }
  .hint {
    font-size: var(--secondary-caption);
    line-height: 1.6;
    color: var(--muted);
  }
  .match-state {
    margin-top: 8px;
    font-size: var(--secondary-caption);
    color: var(--purple);
  }
  .saved-rules {
    margin-bottom: 24px;
    font-size: var(--secondary-caption);
    overflow-wrap: anywhere;
  }
  .saved-rules summary {
    cursor: pointer;
    color: var(--muted);
  }
  .saved-rule {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
  }
  .saved-rule > img {
    width: 24px;
    height: 24px;
    flex: none;
    object-fit: contain;
  }
  .saved-rule-text {
    flex: 1;
    min-width: 0;
  }
  .saved-rule-text strong {
    display: block;
    font-weight: 500;
  }
  .saved-rule-text span {
    color: var(--muted);
  }
  .saved-rule .nicetab-btn {
    flex: none;
  }
  .icon-editor-footer .button {
    min-width: 112px;
    height: 40px;
    padding: 8px 16px;
  }
  .icon-editor-footer .button.primary:disabled {
    background: var(--purple);
    color: #fff;
    opacity: 0.45;
  }
  .nicetab-alert {
    margin-bottom: 12px;
    font-size: var(--secondary-caption);
  }
  :is(button, input, summary):focus-visible {
    outline: 2px solid var(--purple);
    outline-offset: 2px;
  }
`;
