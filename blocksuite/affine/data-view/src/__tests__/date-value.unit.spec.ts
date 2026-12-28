import { describe, expect, test } from 'vitest';

import { datePropertyModelConfig } from '../property-presets/date/define.js';
import {
  dateValueToString,
  formatDateValue,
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
