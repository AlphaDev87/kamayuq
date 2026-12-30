import {
  popMenu,
  popupTargetFromElement,
} from '@blocksuite/affine-components/context-menu';
import { createLitPortal } from '@blocksuite/affine-components/portal';
import { IS_MOBILE } from '@blocksuite/global/env';
import { flip, offset, shift } from '@floating-ui/dom';
import { computed, signal } from '@preact/signals-core';
import { html } from 'lit';

import { BaseCellRenderer } from '../../core/property/index.js';
import { createFromBaseCellRenderer } from '../../core/property/renderer.js';
import { createIcon } from '../../core/utils/uni-icon.js';
import {
  dateCellStyle,
  datePickerContainerStyle,
  dateValueContainerStyle,
} from './cell-renderer-css.js';
import { DateValueEditor } from './date-value-editor.js';
import { datePropertyModelConfig } from './define.js';
import { type DateDisplay, formatDateValue } from './format.js';
import type { DateValue } from './value.js';

export class DateCell extends BaseCellRenderer<DateValue, number, DateDisplay> {
  private _prevPortalAbortController: AbortController | null = null;

  private readonly openDatePicker = () => {
    if (
      this._prevPortalAbortController &&
      !this._prevPortalAbortController.signal.aborted
    )
      return;

    this.tempValue$.value = this.value ?? undefined;

    this._prevPortalAbortController?.abort();
    const abortController = new AbortController();
    abortController.signal.addEventListener(
      'abort',
      () => {
        this.selectCurrentCell(false);
      },
      { once: true }
    );
    this._prevPortalAbortController = abortController;
    if (IS_MOBILE) {
      // the menu renders its items again with every change
      const editor = this.createEditor(abortController);
      editor.popup = false;
      popMenu(popupTargetFromElement(this), {
        options: {
          title: {
            text: this.property.name$.value,
          },
          onClose: () => {
            abortController.abort();
          },
          items: [
            () =>
              html` <div class="${dateValueContainerStyle}">
                ${this.formattedTempValue$.value}
              </div>`,
            () =>
              html` <div class="${datePickerContainerStyle}">${editor}</div>`,
          ],
        },
      });
    } else {
      const { portal } = createLitPortal({
        abortController,
        closeOnClickAway: true,
        // the editor's styles live in the document
        shadowDom: false,
        computePosition: {
          referenceElement: this,
          placement: 'bottom-start',
          // the panel grows with its options and has to stay on the screen
          autoUpdate: true,
          middleware: [
            offset(4),
            flip(),
            shift({ crossAxis: true, padding: 8 }),
          ],
        },
        template: () => {
          const editor = this.createEditor(abortController);
          requestAnimationFrame(() => editor.focusStart());
          return editor;
        },
      });
      // TODO: use z-index from variable,
      //       for now the slide-layout-modal's z-index is `1001`
      //       the z-index of popover should be higher than it
      // root.style.zIndex = 'var(--affine-z-index-popover)';
      portal.style.zIndex = '1002';
    }
  };

  private createEditor(abortController: AbortController) {
    const editor = new DateValueEditor();
    editor.value = this.tempValue$.value;
    editor.onChange = value => {
      this.tempValue$.value = value;
    };
    editor.display = this.property.data$.value;
    editor.onDisplayChange = display => {
      this.property.dataUpdate(() => display);
    };
    editor.onClose = () => {
      abortController.abort();
      // the shortcuts of the editor, like undo, need the focus back
      this.closest<HTMLElement>('editor-host')?.focus({ preventScroll: true });
    };
    return editor;
  }

  private readonly updateValue = () => {
    const tempValue = this.tempValue$.value;
    const text = (value?: DateValue | null) => JSON.stringify(value ?? null);
    if (text(tempValue) !== text(this.value)) {
      this.valueSetNextTick(tempValue);
    }
    this.tempValue$.value = undefined;
  };

  tempValue$ = signal<DateValue | undefined>();

  formattedTempValue$ = computed(() =>
    formatDateValue(this.tempValue$.value, this.property.data$.value)
  );
  formattedValue$ = computed(() =>
    this.isEditing$.value
      ? this.formattedTempValue$.value
      : formatDateValue(this.value, this.property.data$.value)
  );

  override afterEnterEditingMode() {
    this.openDatePicker();
  }

  override beforeExitEditingMode() {
    this.updateValue();
    this._prevPortalAbortController?.abort();
  }

  override render() {
    return html` <div class="${dateCellStyle} date">
      ${this.formattedValue$.value}
    </div>`;
  }
}

export const datePropertyConfig = datePropertyModelConfig.createPropertyMeta({
  icon: createIcon('DateTimeIcon'),
  cellRenderer: {
    view: createFromBaseCellRenderer(DateCell),
  },
});
