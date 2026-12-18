import { stopPropagation } from '@blocksuite/affine-shared/utils';
import {
  BaseCellRenderer,
  createFromBaseCellRenderer,
  createIcon,
} from '@blocksuite/data-view';
import { html, type PropertyValues } from 'lit';
import { createRef, ref } from 'lit/directives/ref.js';

import {
  inlineLinkNodeStyle,
  linkCellStyle,
  linkContainerStyle,
  linkEditingStyle,
  normalTextStyle,
} from '../link/cell-renderer-css.js';
import {
  emailPropertyModelConfig,
  phonePropertyModelConfig,
} from './define.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s().-]{6,}$/;

abstract class ContactCell extends BaseCellRenderer<string, string> {
  protected abstract hrefOf(value: string): string | undefined;

  private readonly _input = createRef<HTMLInputElement>();

  protected override firstUpdated(changed: PropertyValues) {
    super.firstUpdated(changed);
    this.classList.add(linkCellStyle);
  }

  private readonly _onKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.isComposing) {
      this.selectCurrentCell(false);
    }
  };

  override afterEnterEditingMode() {
    const input = this._input.value;
    if (!input) return;
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  override beforeExitEditingMode() {
    const value = (this._input.value?.value ?? '').trim();
    this.valueSetNextTick(value);
  }

  override render() {
    const value = this.value ?? '';
    if (this.isEditing$.value) {
      return html`<input
        class="${linkEditingStyle}"
        ${ref(this._input)}
        .value="${value}"
        @keydown="${this._onKeydown}"
        @pointerdown="${stopPropagation}"
      />`;
    }
    const href = value ? this.hrefOf(value) : undefined;
    return html`<div class="${linkContainerStyle}">
      ${
        href
          ? html`<a
              class="${inlineLinkNodeStyle}"
              href="${href}"
              @click="${stopPropagation}"
              >${value}</a
            >`
          : html`<span class="${normalTextStyle}">${value}</span>`
      }
    </div>`;
  }
}

export class EmailCell extends ContactCell {
  protected hrefOf(value: string) {
    return EMAIL_RE.test(value) ? `mailto:${value}` : undefined;
  }
}

export class PhoneCell extends ContactCell {
  protected hrefOf(value: string) {
    return PHONE_RE.test(value)
      ? `tel:${value.replace(/[^\d+]/g, '')}`
      : undefined;
  }
}

export const emailColumnConfig = emailPropertyModelConfig.createPropertyMeta({
  icon: createIcon('EmailIcon'),
  cellRenderer: {
    view: createFromBaseCellRenderer(EmailCell),
  },
});

export const phoneColumnConfig = phonePropertyModelConfig.createPropertyMeta({
  icon: createIcon('PhonePanelIcon'),
  cellRenderer: {
    view: createFromBaseCellRenderer(PhoneCell),
  },
});
