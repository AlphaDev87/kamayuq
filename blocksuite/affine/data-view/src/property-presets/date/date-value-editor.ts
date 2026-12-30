import { menuT } from '@blocksuite/affine-components/context-menu';
import { SignalWatcher, WithDisposable } from '@blocksuite/global/lit';
import { DoneIcon } from '@blocksuite/icons/lit';
import { ShadowlessElement } from '@blocksuite/std';
import { css } from '@emotion/css';
import { signal } from '@preact/signals-core';
import { format } from 'date-fns/format';
import { isSameDay } from 'date-fns/isSameDay';
import { startOfDay } from 'date-fns/startOfDay';
import { html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';

import { stopPropagation } from '../../core/utils/event.js';
import {
  type DateDisplay,
  dateFormatOf,
  dateFormats,
  formatDayInput,
  parseDayInput,
  timeFormatOf,
  timeFormats,
} from './format.js';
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
  gap: '6px',
  padding: '12px 20px 0',
  '&[data-time="true"]': { flexDirection: 'column' },
});

const edgeStyle = css({
  display: 'flex',
  flex: '1',
  minWidth: '0',
  minHeight: '28px',
  boxSizing: 'border-box',
  borderRadius: '6px',
  border: '1px solid var(--affine-border-color)',
  background: 'var(--affine-background-primary-color)',
  '&[data-active="true"]': { borderColor: 'var(--affine-primary-color)' },
  '& > input': {
    flex: '1',
    // the calendar sets the width of the panel
    width: '0',
    minWidth: '0',
    boxSizing: 'border-box',
    padding: '0 8px',
    border: 'none',
    outline: 'none',
    background: 'none',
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
  '&:hover, &[aria-expanded="true"]': {
    background: 'var(--affine-hover-color)',
  },
});

const formatRowStyle = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
});

const currentFormatStyle = css({
  color: 'var(--affine-text-secondary-color)',
  fontSize: '12px',
});

const formatListStyle = css({
  display: 'flex',
  flexDirection: 'column',
  '&[data-popup="true"]': {
    position: 'absolute',
    top: '0',
    left: '100%',
    zIndex: '1',
    width: 'max-content',
    minWidth: '160px',
    padding: '8px 0',
    borderRadius: '8px',
    background: 'var(--affine-background-overlay-panel-color)',
    boxShadow: 'var(--affine-menu-shadow)',
    '& > button': { margin: '0 8px', gap: '16px' },
  },
  '&[data-popup="true"][data-side="left"]': { left: 'auto', right: '100%' },
});

/** Calendar with an optional end date and an optional time. */
export class DateValueEditor extends SignalWatcher(
  WithDisposable(ShadowlessElement)
) {
  private readonly parts$ = signal<DateParts | undefined>();

  private readonly edge$ = signal<'start' | 'end'>('start');

  private readonly display$ = signal<DateDisplay>({});

  /** list of formats that is open, and where it fits */
  private readonly formats$ = signal<
    { of: keyof DateDisplay; side: 'left' | 'right' } | undefined
  >();

  @property({ attribute: false })
  accessor value: DateValue | null | undefined;

  @property({ attribute: false })
  accessor display: DateDisplay = {};

  @property({ attribute: false })
  accessor onDisplayChange: (display: DateDisplay) => void = () => {};

  @property({ attribute: false })
  accessor popup = true;

  @property({ attribute: false })
  accessor onChange: (value: DateValue | undefined) => void = () => {};

  @property({ attribute: false })
  accessor onClose: () => void = () => {};

  override connectedCallback() {
    super.connectedCallback();
    this.parts$.value = toDateParts(this.value);
    this.display$.value = this.display;
    // the table listens to the keyboard: what is typed here stays here
    this.disposables.addFromEvent(this, 'keydown', event => {
      event.stopPropagation();
      if (event.key === 'Escape' || event.key === 'Enter') {
        if (event.target instanceof HTMLButtonElement && event.key === 'Enter')
          return;
        event.preventDefault();
        if (event.key === 'Escape' && this.formats$.value) {
          this.formats$.value = undefined;
          return;
        }
        // what is being typed is only read when the field loses the focus
        if (event.target instanceof HTMLInputElement) event.target.blur();
        this.onClose();
      }
    });
  }

  focusStart() {
    const input = this.querySelector<HTMLInputElement>(
      '[data-testid="date-edge-start"]'
    );
    input?.focus();
    input?.select();
  }

  private setParts(parts: DateParts | undefined) {
    this.parts$.value = parts;
    if (!parts) this.edge$.value = 'start';
    this.onChange(parts && fromDateParts(parts));
  }

  private get partsOrToday(): DateParts {
    return (
      this.parts$.value ?? {
        start: startOfDay(Date.now()).getTime(),
        time: false,
      }
    );
  }

  private setDay(edge: 'start' | 'end', day: number | Date) {
    const parts = this.partsOrToday;
    const current = parts[edge] ?? parts.start;
    this.setParts(
      setDateEdge(
        parts,
        edge,
        parts.time ? withTimeOf(day, current) : startOfDay(day).getTime()
      )
    );
  }

  private readonly pickDay = (day: Date) => {
    this.setDay(this.edge$.value, day);
    // as in Notion: once the end is chosen, the start is next
    this.edge$.value = 'start';
  };

  private readonly pickNow = () => {
    this.setParts(
      setDateEdge(
        this.partsOrToday,
        this.edge$.value,
        new Date().setSeconds(0, 0)
      )
    );
  };

  private typeDay(edge: 'start' | 'end', input: HTMLInputElement) {
    const value = this.parts$.value?.[edge];
    const shown =
      value === undefined ? '' : formatDayInput(value, this.display$.value);
    const text = input.value.trim();
    if (text === shown) return;
    const day = parseDayInput(text, this.display$.value);
    if (day === undefined) {
      input.value = shown;
      return;
    }
    this.setDay(edge, day);
    const typed = this.parts$.value?.[edge];
    if (typed !== undefined) {
      input.value = formatDayInput(typed, this.display$.value);
    }
  }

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
      // a plain day starts at midnight
      const day = (at: number) => startOfDay(at).getTime();
      this.setParts({
        start: day(parts.start),
        end: parts.end === undefined ? undefined : day(parts.end),
        time: false,
      });
      return;
    }
    const at = (day: number, hour: number) =>
      new Date(day).setHours(hour, 0, 0, 0);
    this.setParts({
      start: at(parts.start, DEFAULT_HOUR),
      end:
        parts.end === undefined
          ? undefined
          : at(
              parts.end,
              isSameDay(parts.start, parts.end)
                ? DEFAULT_HOUR + 1
                : DEFAULT_HOUR
            ),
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
    if (edge === 'end' && value === undefined) return nothing;
    const label = menuT(edge === 'start' ? 'Start Date' : 'End Date');
    const display = this.display$.value;
    const activate = () => {
      this.edge$.value = edge;
    };
    return html`<div
      class=${edgeStyle}
      data-active=${parts?.end !== undefined && this.edge$.value === edge}
    >
      <input
        type="text"
        autocomplete="off"
        data-testid="date-edge-${edge}"
        aria-label=${label}
        placeholder=${formatDayInput(Date.now(), display)}
        .value=${value === undefined ? '' : formatDayInput(value, display)}
        @focus=${activate}
        @change=${(event: Event) =>
          this.typeDay(edge, event.target as HTMLInputElement)}
      />
      ${
        parts?.time && value !== undefined
          ? html`<input
              type="time"
              data-testid="date-time-${edge}"
              aria-label="${label}: ${menuT('Time')}"
              .value=${format(value, 'HH:mm')}
              @focus=${activate}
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

  private toggleFormats(of: keyof DateDisplay, row: HTMLElement) {
    if (this.formats$.value?.of === of) {
      this.formats$.value = undefined;
      return;
    }
    const room = window.innerWidth - row.getBoundingClientRect().right;
    this.formats$.value = { of, side: room < 200 ? 'left' : 'right' };
  }

  private renderFormats(
    name: string,
    of: keyof DateDisplay,
    formats: readonly { type: string; name: string }[],
    current: string
  ) {
    const open = this.formats$.value?.of === of ? this.formats$.value : null;
    return html`<div class=${formatRowStyle}>
      <button
        class=${optionStyle}
        aria-haspopup="listbox"
        aria-expanded=${!!open}
        data-testid=${of}
        @click=${(event: Event) =>
          this.toggleFormats(of, event.currentTarget as HTMLElement)}
      >
        ${menuT(name)}
        <span class=${currentFormatStyle}>
          ${menuT(formats.find(format => format.type === current)?.name ?? '')}
          ›
        </span>
      </button>
      ${
        open
          ? html`<div
              class=${formatListStyle}
              role="listbox"
              aria-label=${menuT(name)}
              data-popup=${this.popup}
              data-side=${open.side}
            >
              ${formats.map(
                format =>
                  html`<button
                    class=${optionStyle}
                    role="option"
                    aria-selected=${format.type === current}
                    data-testid="${of}-${format.type}"
                    @click=${() => {
                      const display = {
                        ...this.display$.value,
                        [of]: format.type,
                      } as DateDisplay;
                      this.display$.value = display;
                      this.formats$.value = undefined;
                      this.onDisplayChange(display);
                      // the list is gone: Escape still has to close the panel
                      this.querySelector<HTMLElement>(
                        `[data-testid="${of}"]`
                      )?.focus();
                    }}
                  >
                    ${menuT(format.name)}
                    ${format.type === current ? DoneIcon() : nothing}
                  </button>`
              )}
            </div>`
          : nothing
      }
    </div>`;
  }

  override render() {
    const parts = this.parts$.value;
    const display = this.display$.value;
    const shown = parts?.[this.edge$.value] ?? parts?.start ?? Date.now();
    // the panel closes with a click outside: a clicked option may be gone by
    // the time the document gets the click
    return html`<div
      class=${panelStyle}
      data-popup=${this.popup}
      tabindex="-1"
      @click=${stopPropagation}
    >
      <div class=${edgesStyle} data-time=${parts?.time ?? false}>
        ${this.renderEdge('start')} ${this.renderEdge('end')}
      </div>
      <date-picker
        .value=${live(shown)}
        .range=${
          parts?.end === undefined ? undefined : [parts.start, parts.end]
        }
        .padding=${this.popup ? 20 : 8}
        .onChange=${this.pickDay}
        .onNow=${parts?.time ? this.pickNow : undefined}
        .onEscape=${() => this.onClose()}
      ></date-picker>
      ${this.renderOption(
        'End Date',
        'date-toggle-end',
        parts?.end !== undefined,
        this.toggleEnd
      )}
      ${this.renderFormats(
        'Date Format',
        'dateFormat',
        dateFormats,
        dateFormatOf(display)
      )}
      ${this.renderOption(
        'Include Time',
        'date-toggle-time',
        parts?.time ?? false,
        this.toggleTime
      )}
      ${
        parts?.time
          ? this.renderFormats(
              'Time Format',
              'timeFormat',
              timeFormats,
              timeFormatOf(display)
            )
          : nothing
      }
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
