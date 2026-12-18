import {
  BaseCellRenderer,
  createFromBaseCellRenderer,
  createIcon,
} from '@blocksuite/data-view';
import { css } from '@emotion/css';
import { html } from 'lit';

import { uniqueIdPropertyModelConfig } from './define.js';

const uniqueIdCellStyle = css({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  height: '100%',
  fontVariantNumeric: 'tabular-nums',
});

export class UniqueIdCell extends BaseCellRenderer<number, number> {
  override connectedCallback(): void {
    super.connectedCallback();
    this.classList.add(uniqueIdCellStyle);
  }

  override beforeEnterEditMode() {
    return false;
  }

  override render() {
    return html`${this.value ?? ''}`;
  }
}

export const uniqueIdColumnConfig =
  uniqueIdPropertyModelConfig.createPropertyMeta({
    icon: createIcon('NumberIcon'),
    cellRenderer: {
      view: createFromBaseCellRenderer(UniqueIdCell),
    },
  });
