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
  --editor-label-start: 44px;
  .editor-leading {
    width: 32px;
    flex: none;
    justify-content: center;
    margin-right: 12px;
    font-size: 17px;
    color: var(--purple);
  }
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
  .scope-pattern {
    margin-top: 10px;
    position: relative;
  }
  .scope-pattern .editor-leading {
    position: absolute;
    top: 0;
    height: 36px;
    z-index: 1;
    pointer-events: none;
  }
  .scope-pattern input.icon-custom-pattern {
    margin: 0;
    height: 36px;
    min-height: 36px;
    padding: 0 10px 0 var(--editor-label-start);
    border: 0;
    box-shadow: inset 0 0 0 1px var(--line);
    border-radius: 8px;
  }
  .scope-pattern input.icon-custom-pattern:focus {
    box-shadow: inset 0 0 0 1px var(--purple);
  }
  .scope-pattern .hint,
  .match-state {
    margin: 4px 0 0 var(--editor-label-start);
    font-size: var(--secondary-caption);
    line-height: 18px;
  }
  .match-state {
    color: var(--muted);
  }
  .match-state[data-matched='true'] {
    color: var(--purple);
  }
  .icon-editor-body {
    scrollbar-width: none;
    scroll-padding-top: 58px;
    &::-webkit-scrollbar {
      display: none;
    }
  }
  .icon-target {
    margin-block: 10px;
    padding: 0;
    background: transparent;
    border: none;
    box-shadow: none;
  }
  .icon-target :is(strong, small) {
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
  .icon-editor-section {
    margin-bottom: 10px;
  }
  .catalog-title h3 {
    display: flex;
    align-items: center;
    min-height: 24px;
  }
  .catalog-title h3 small {
    margin-left: 8px;
    padding: 0 7px;
    border-radius: 6px;
    background: var(--purple-soft);
    color: var(--purple);
    font-weight: 500;
    line-height: 20px;
  }
  .catalog-filters {
    --control-size: 34px;
    display: grid;
    grid-template-columns: minmax(0, 1fr) clamp(100px, 30%, 130px) repeat(
        2,
        var(--control-size)
      );
    gap: 8px;
    align-items: center;
    position: sticky;
    top: 0;
    z-index: 1;
    padding: 8px 0 10px;
    background: var(--canvas);
  }
  .catalog-title small,
  .catalog-empty {
    color: var(--muted);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .builtin-icon-grid {
    margin: 0 -4px;
    padding: 4px;
  }
  .catalog-filters > :is(span, select, button) {
    box-sizing: border-box;
    min-width: 0;
    height: var(--control-size);
    border-radius: 8px;
    font-size: 13px;
  }
  .catalog-filters select,
  .catalog-action {
    color: var(--text);
    background: var(--white);
    border: 1px solid var(--line);
    cursor: pointer;
  }
  .catalog-filters select {
    padding: 0 8px;
  }
  .catalog-action {
    display: grid;
    place-items: center;
    padding: 0;
  }
  .catalog-action .icon {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .catalog-action:enabled:is(:hover, :focus-visible) {
    color: var(--purple);
    background: var(--purple-soft);
    border-color: var(--purple-line);
  }
  .catalog-action:disabled {
    cursor: default;
    opacity: 0.45;
  }
  .builtin-icon img {
    width: min(26px, 100%);
    border-radius: 0;
  }
  .builtin-icon[aria-pressed='true'] {
    background: var(--purple-soft);
    outline-offset: 0;
  }
  .catalog-empty {
    grid-column: 1 / -1;
    padding: 24px 0;
    text-align: center;
  }
  .saved-rules {
    margin-bottom: 10px;
    font-size: var(--secondary-caption);
    overflow-wrap: anywhere;
  }
  .saved-rules summary {
    display: flex;
    align-items: center;
    min-height: 34px;
    padding-right: 10px;
    border-radius: 8px;
    background: var(--surface);
    box-shadow: inset 0 0 0 1px var(--line);
    cursor: pointer;
    font-size: 13px;
    color: var(--text);
    list-style: none;
  }
  .saved-rules summary::-webkit-details-marker {
    display: none;
  }
  .saved-rules summary:hover,
  .saved-rules[open] summary {
    background: var(--purple-soft);
    color: var(--purple);
  }
  .rules-chevron {
    margin-left: auto;
    font-size: 12px;
  }
  .saved-rules[open] .rules-chevron {
    transform: rotate(180deg);
  }
  .saved-rules > .hint {
    margin: 6px 0 0 var(--editor-label-start);
  }
  .saved-rule {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-left: 4px;
    margin-top: 12px;
  }
  .saved-rule > img {
    width: 24px;
    height: 24px;
    flex: none;
    object-fit: contain;
    margin-right: 4px;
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
  .icon-editor-footer {
    flex-wrap: wrap;
  }
  .icon-editor-footer .icon-selection {
    margin: 0 auto 0 0;
    padding: 0;
    border: 0;
    background: transparent;
    gap: 6px;
  }
  .icon-selection > span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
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
