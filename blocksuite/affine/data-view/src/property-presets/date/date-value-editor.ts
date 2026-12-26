import { menuT } from '@blocksuite/affine-components/context-menu';
import type { DatePicker } from '@blocksuite/affine-components/date-picker';
import { SignalWatcher, WithDisposable } from '@blocksuite/global/lit';
import { ShadowlessElement } from '@blocksuite/std';
import { css } from '@emotion/css';
import { signal } from '@preact/signals-core';
import { format } from 'date-fns/format';
import { html, nothing } from 'lit';
import { property } from 'lit/decorators.js';

import {
  type DateParts,
  type DateValue,
  fromDateParts,
  setDateEdge,
  toDateParts,
  withTimeOf,
} from './value.js';

const DEFAULT_HOUR = 9;

const panelStyle = css({
  display: 'flex',
  flexDirection: 'column',
  borderRadius: '12px',
  outline: 'none',
  color: 'var(--affine-text-primary-color)',
  fontFamily: 'var(--affine-font-family)',
  fontSize: '14px',
  '&[data-popup="true"]': {
    background: 'var(--affine-background-overlay-panel-color)',
    boxShadow: 'var(--affine-menu-shadow)',
    paddingBottom: '8px',
  },
  '& button': {
    fontFamily: 'inherit',
    fontSize: 'inherit',
    color: 'inherit',
    cursor: 'pointer',
  },
});

const edgesStyle = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  padding: '12px 20px 0',
});

const edgeStyle = css({
  display: 'flex',
  gap: '6px',
  '& > *': {
    height: '28px',
    boxSizing: 'border-box',
    padding: '0 8px',
    borderRadius: '6px',
    border: '1px solid var(--affine-border-color)',
    background: 'var(--affine-background-primary-color)',
  },
  '& > button': { flex: '1', textAlign: 'left' },
  '& > button[data-active="true"]': {
    borderColor: 'var(--affine-primary-color)',
  },
  '& > input': {
    color: 'inherit',
    fontFamily: 'inherit',
    fontSize: 'inherit',
  },
});

const optionStyle = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: '28px',
  margin: '0 12px',
  padding: '0 8px',
  border: 'none',
  borderRadius: '4px',
  background: 'none',
  textAlign: 'left',
  '&:hover': { background: 'var(--affine-hover-color)' },
});

/** Calendar with an optional end date and an optional time. */
export class DateValueEditor extends SignalWatcher(
  WithDisposable(ShadowlessElement)
) {
  private readonly parts$ = signal<DateParts | undefined>();

  private readonly edge$ = signal<'start' | 'end'>('start');

  @property({ attribute: false })
  accessor value: DateValue | null | undefined;

  @property({ attribute: false })
  accessor popup = true;

  @property({ attribute: false })
  accessor onChange: (value: DateValue | undefined) => void = () => {};

  @property({ attribute: false })
  accessor onClose: () => void = () => {};

  override connectedCallback() {
    super.connectedCallback();
    this.parts$.value = toDateParts(this.value);
    // the table listens to the keyboard: what is typed here stays here
    this.disposables.addFromEvent(this, 'keydown', event => {
      event.stopPropagation();
      if (event.key === 'Escape' || event.key === 'Enter') {
        if (event.target instanceof HTMLButtonElement && event.key === 'Enter')
          return;
        event.preventDefault();
        this.onClose();
      }
    });
  }

  focusCalendar() {
    this.querySelector<DatePicker>('date-picker')?.focusDateCell();
  }

  private setParts(parts: DateParts | undefined) {
    this.parts$.value = parts;
    if (!parts) this.edge$.value = 'start';
    this.onChange(parts && fromDateParts(parts));
  }

  private get partsOrToday(): DateParts {
    return this.parts$.value ?? { start: Date.now(), time: false };
  }

  private readonly pickDay = (day: Date) => {
    const parts = this.partsOrToday;
    const edge = this.edge$.value;
    const current = parts[edge] ?? parts.start;
    this.setParts(
      setDateEdge(
        parts,
        edge,
        parts.time ? withTimeOf(day, current) : day.getTime()
      )
    );
  };

  private readonly toggleEnd = () => {
    const parts = this.partsOrToday;
    if (parts.end === undefined) {
      this.setParts({ ...parts, end: parts.start });
      this.edge$.value = 'end';
    } else {
      this.setParts({ ...parts, end: undefined });
      this.edge$.value = 'start';
    }
  };

  private readonly toggleTime = () => {
    const parts = this.partsOrToday;
    if (parts.time) {
      this.setParts({ ...parts, time: false });
      return;
    }
    const at = (day: number, hour: number) =>
      new Date(day).setHours(hour, 0, 0, 0);
    this.setParts({
      start: at(parts.start, DEFAULT_HOUR),
      end:
        parts.end === undefined ? undefined : at(parts.end, DEFAULT_HOUR + 1),
      time: true,
    });
  };

  private setTime(edge: 'start' | 'end', text: string) {
    const parts = this.parts$.value;
    const current = parts?.[edge];
    const [hours, minutes] = text.split(':').map(Number);
    // an incomplete time gives an empty text
    if (!parts || current === undefined || !text) return;
    this.setParts(
      setDateEdge(
        parts,
        edge,
        new Date(current).setHours(hours ?? 0, minutes ?? 0, 0, 0)
      )
    );
  }

  private renderEdge(edge: 'start' | 'end') {
    const parts = this.parts$.value;
    const value = parts?.[edge];
    if (!parts || value === undefined) return nothing;
    const label = menuT(edge === 'start' ? 'Start Date' : 'End Date');
    return html`<div class=${edgeStyle}>
      <button
        data-testid="date-edge-${edge}"
        data-active=${parts.end !== undefined && this.edge$.value === edge}
        aria-label=${label}
        @click=${() => {
          this.edge$.value = edge;
        }}
      >
        ${format(value, 'yyyy/MM/dd')}
      </button>
      ${
        parts.time
          ? html`<input
              type="time"
              data-testid="date-time-${edge}"
              aria-label="${label}: ${menuT('Time')}"
              .value=${format(value, 'HH:mm')}
              @change=${(event: Event) =>
                this.setTime(edge, (event.target as HTMLInputElement).value)}
            />`
          : nothing
      }
    </div>`;
  }

  private renderOption(
    name: string,
    testId: string,
    on: boolean,
    toggle: () => void
  ) {
    return html`<button
      class=${optionStyle}
      role="switch"
      aria-checked=${on}
      data-testid=${testId}
      @click=${toggle}
    >
      ${menuT(name)}
      <toggle-switch style="pointer-events: none" .on=${on}></toggle-switch>
    </button>`;
  }

  override render() {
    const parts = this.parts$.value;
    const shown = parts?.[this.edge$.value] ?? parts?.start ?? Date.now();
    return html`<div class=${panelStyle} data-popup=${this.popup} tabindex="-1">
      ${
        parts
          ? html`<div class=${edgesStyle}>
              ${this.renderEdge('start')} ${this.renderEdge('end')}
            </div>`
          : nothing
      }
      <date-picker
        .value=${shown}
        .padding=${this.popup ? 20 : 8}
        .onChange=${this.pickDay}
        .onEscape=${() => this.onClose()}
      ></date-picker>
      ${this.renderOption(
        'End Date',
        'date-toggle-end',
        parts?.end !== undefined,
        this.toggleEnd
      )}
      ${this.renderOption(
        'Include Time',
        'date-toggle-time',
        parts?.time ?? false,
        this.toggleTime
      )}
      <button
        class=${optionStyle}
        data-testid="date-clear"
        @click=${() => this.setParts(undefined)}
      >
        ${menuT('Clear')}
      </button>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'affine-date-value-editor': DateValueEditor;
  }
}
