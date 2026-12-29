import { css } from 'lit';

// kamayuq: the arrow (24px) and its gap (6px); the content lines up with the title
export const TOGGLE_CONTENT_PADDING_LEFT = 30;

export const listPrefix = css`
  .affine-list-block__prefix {
    display: flex;
    color: var(--affine-blue-700);
    font-size: var(--affine-font-sm);
    user-select: none;
    position: relative;
  }

  .affine-list-block__toggle {
    flex-shrink: 0;
    width: 24px;
    height: 24px;
    margin-right: 6px;
    align-items: center;
    justify-content: center;
    border-radius: 4px;
    color: var(--affine-icon-color);
    cursor: pointer;
  }
  .affine-list-block__toggle.has-content {
    color: var(--affine-text-primary-color);
  }
  .affine-list-block__toggle > svg {
    transition: transform 0.15s ease;
  }
  .affine-list-block__toggle:hover {
    background: var(--affine-hover-color);
  }

  .affine-list-block__numbered {
    min-width: 22px;
    height: 24px;
    margin-left: 2px;
  }

  .affine-list-block__todo-prefix {
    display: flex;
    align-items: center;
    cursor: pointer;
    width: 24px;
    height: 24px;
    color: var(--affine-icon-color);
  }

  .affine-list-block__todo-prefix.readonly {
    cursor: default;
  }

  .affine-list-block__todo-prefix > svg {
    width: 20px;
    height: 20px;
  }
`;

export const listBlockStyles = css`
  affine-list {
    display: block;
    font-size: var(--affine-font-base);
  }

  affine-list code {
    font-size: calc(var(--affine-font-base) - 3px);
    padding: 0px 4px 2px;
  }

  .affine-list-block-container {
    box-sizing: border-box;
    border-radius: 4px;
    position: relative;
  }
  .affine-list-block-container .affine-list-block-container {
    margin-top: 0;
  }
  .affine-list-rich-text-wrapper {
    position: relative;
    display: flex;
  }
  .affine-list-rich-text-wrapper rich-text {
    flex: 1;
  }

  .affine-list-toggle-placeholder {
    position: absolute;
    top: 0;
    left: ${TOGGLE_CONTENT_PADDING_LEFT}px;
    color: var(--affine-text-secondary-color);
    opacity: 0.7;
    pointer-events: none;
    user-select: none;
  }

  .affine-list-toggle-empty {
    margin: 3px 0 5px -8px;
    padding: 7px 8px;
    border-radius: 4px;
    color: var(--affine-text-secondary-color);
    opacity: 0.7;
    cursor: pointer;
    user-select: none;
  }
  .affine-list-toggle-empty:hover {
    background: var(--affine-hover-color);
  }
  @media print {
    .affine-list-toggle-placeholder,
    .affine-list-toggle-empty {
      display: none;
    }
  }

  .affine-list--checked {
    color: var(--affine-text-secondary-color);
  }

  ${listPrefix}
`;
