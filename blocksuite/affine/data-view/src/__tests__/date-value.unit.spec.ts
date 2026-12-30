import { afterEach, describe, expect, test, vi } from 'vitest';

import { datePropertyModelConfig } from '../property-presets/date/define.js';
import {
  formatDateValue,
  formatDayInput,
  parseDateText,
  parseDayInput,
} from '../property-presets/date/format.js';
import {
  dateValueToString,
  fromDateParts,
  moveDateValue,
  parseDateValue,
  setDateEdge,
} from '../property-presets/date/value.js';

const at = (day: number, hour = 0, minute = 0) =>
  new Date(2026, 11, day, hour, minute).getTime();

describe('date with time and range', () => {
  test('a plain day is still stored as a number', () => {
    expect(fromDateParts({ start: at(20), time: false })).toBe(at(20));
    expect(formatDateValue(at(20, 14))).toBe('2026/12/20');
    expect(datePropertyModelConfig.config.rawValue.schema.parse(at(20))).toBe(
      at(20)
    );
  });

  test('shows the time and the end', () => {
    expect(formatDateValue({ start: at(20, 9, 30), time: true })).toBe(
      '2026/12/20 09:30'
    );
    expect(formatDateValue({ start: at(20), end: at(22) })).toBe(
      '2026/12/20 → 2026/12/22'
    );
    expect(
      formatDateValue({ start: at(20, 9), end: at(20, 10), time: true })
    ).toBe('2026/12/20 09:00 → 10:00');
  });

  test('the exported text is read back', () => {
    for (const value of [
      at(20),
      { start: at(20, 9, 30), time: true },
      { start: at(20), end: at(22) },
      { start: at(20, 9), end: at(20, 10), time: true },
    ]) {
      expect(parseDateValue(dateValueToString(value))).toEqual(value);
    }
    expect(parseDateValue('hola')).toBeNull();
  });

  test('the edges do not cross', () => {
    const parts = { start: at(20), end: at(22), time: false };
    expect(setDateEdge(parts, 'end', at(18))).toEqual({
      start: at(18),
      end: at(18),
      time: false,
    });
    expect(setDateEdge(parts, 'start', at(25)).end).toBe(at(25));
    expect(setDateEdge(parts, 'start', at(21)).end).toBe(at(22));
  });

  test('moving to another day keeps the time and the length', () => {
    expect(
      moveDateValue({ start: at(20, 9), end: at(21, 10), time: true }, at(24))
    ).toEqual({ start: at(24, 9), end: at(25, 10), time: true });
    expect(moveDateValue({ start: at(20), end: at(22) }, at(24))).toEqual({
      start: at(24),
      end: at(26),
    });
    expect(moveDateValue(null, at(24))).toBe(at(24));
  });
});

describe('date and time format', () => {
  const inLanguage = (lang: string) =>
    vi.stubGlobal('document', { documentElement: { lang } });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });
  const range = { start: at(25, 12), end: at(31, 17), time: true };

  test('without a chosen format it follows the language', () => {
    inLanguage('es');
    expect(formatDateValue(at(28))).toBe('28/12/2026');
    inLanguage('en');
    expect(formatDateValue(at(28))).toBe('2026/12/28');
  });

  test('every format', () => {
    vi.useFakeTimers({ now: at(30, 14) });
    inLanguage('es');
    const day = (dateFormat: 'full' | 'short' | 'mdy' | 'ymd' | 'relative') =>
      formatDateValue(at(28), { dateFormat });
    expect(day('full')).toBe('28 de diciembre de 2026');
    expect(day('short')).toBe('28 dic');
    expect(day('mdy')).toBe('12/28/2026');
    expect(day('ymd')).toBe('2026/12/28');
    expect(day('relative')).toBe('Anteayer');
    expect(formatDateValue(at(1), { dateFormat: 'relative' })).toBe(
      '1 de diciembre de 2026'
    );
    expect(formatDateValue(range, { dateFormat: 'short' })).toBe(
      '25 dic 12:00 → 31 dic 17:00'
    );
    expect(formatDateValue(range, { timeFormat: '12h' })).toBe(
      '25/12/2026 12:00 PM → 31/12/2026 5:00 PM'
    );
    expect(formatDateValue(range, { timeFormat: 'hidden' })).toBe(
      '25/12/2026 → 31/12/2026'
    );
  });

  test('reads what is typed in the order of the format', () => {
    vi.useFakeTimers({ now: at(30, 14) });
    inLanguage('es');
    expect(parseDayInput('5/12/2026')).toBe(at(5));
    expect(parseDayInput('5-12-26')).toBe(at(5));
    expect(parseDayInput('5/12')).toBe(at(5));
    expect(parseDayInput('2026/12/05')).toBe(at(5));
    expect(parseDayInput('12/5/2026', { dateFormat: 'mdy' })).toBe(at(5));
    expect(parseDayInput('05/12/2026', { dateFormat: 'ymd' })).toBe(at(5));
    for (const text of ['', 'hola', '31/02/2026', '12/28/2026', '5']) {
      expect(parseDayInput(text)).toBeUndefined();
    }
    for (const dateFormat of ['full', 'mdy', 'dmy', 'ymd'] as const) {
      const text = formatDayInput(at(5), { dateFormat });
      expect(parseDayInput(text, { dateFormat })).toBe(at(5));
    }
  });

  test('reads the text of a cell when it is pasted', () => {
    inLanguage('es');
    for (const value of [at(28), range, { start: at(28), end: at(30) }]) {
      for (const timeFormat of ['12h', '24h'] as const) {
        const text = formatDateValue(value, { timeFormat });
        expect(parseDateText(text, { timeFormat })).toEqual(value);
      }
    }
    expect(parseDateText('5-12-26')).toBe(at(5));
    expect(parseDateText('1.5')).toBeNull();
    expect(parseDateText('')).toBeNull();
  });
});
