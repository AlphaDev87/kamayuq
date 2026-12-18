import { addDays } from 'date-fns/addDays';
import { subDays } from 'date-fns/subDays';
import { describe, expect, test } from 'vitest';

import { booleanFilter } from '../core/filter/filter-fn/boolean.js';
import { dateFilter } from '../core/filter/filter-fn/date.js';
import { multiTagFilter } from '../core/filter/filter-fn/multi-tag.js';
import { numberFilter } from '../core/filter/filter-fn/number.js';
import { stringFilter } from '../core/filter/filter-fn/string.js';
import { tagFilter } from '../core/filter/filter-fn/tag.js';
import { unknownFilter } from '../core/filter/filter-fn/unknown.js';

const run = (name: string, self: number | undefined, ...args: number[]) => {
  const filter = dateFilter.find(f => f.name === name);
  if (!filter) throw new Error(`missing filter ${name}`);
  return (filter.impl as (s?: number, ...a: number[]) => boolean)(
    self,
    ...args
  );
};

describe('relative date filters', () => {
  test('names do not collide with other filters', () => {
    const names = [
      ...dateFilter,
      ...multiTagFilter,
      ...numberFilter,
      ...stringFilter,
      ...tagFilter,
      ...booleanFilter,
      ...unknownFilter,
    ].map(f => f.name);
    expect(new Set(names).size).toBe(names.length);
  });

  const now = new Date();
  test('today, yesterday and tomorrow', () => {
    expect(run('isToday', now.getTime())).toBe(true);
    expect(run('isToday', subDays(now, 1).getTime())).toBe(false);
    expect(run('isYesterday', subDays(now, 1).getTime())).toBe(true);
    expect(run('isTomorrow', addDays(now, 1).getTime())).toBe(true);
  });

  test('past and next 7 days', () => {
    expect(run('isPastWeek', subDays(now, 6).getTime())).toBe(true);
    expect(run('isPastWeek', subDays(now, 8).getTime())).toBe(false);
    expect(run('isNextWeek', addDays(now, 6).getTime())).toBe(true);
    expect(run('isNextWeek', addDays(now, 8).getTime())).toBe(false);
  });

  test('empty dates never match', () => {
    expect(run('isToday', undefined)).toBe(false);
    expect(run('isOnDay', undefined, now.getTime())).toBe(false);
  });

  test('is, on or before and on or after compare whole days', () => {
    const morning = new Date(now);
    morning.setHours(8, 0, 0, 0);
    const night = new Date(now);
    night.setHours(22, 0, 0, 0);
    expect(run('isOnDay', night.getTime(), morning.getTime())).toBe(true);
    expect(run('onOrBefore', night.getTime(), morning.getTime())).toBe(true);
    expect(run('onOrAfter', morning.getTime(), night.getTime())).toBe(true);
    expect(
      run('onOrAfter', subDays(morning, 1).getTime(), night.getTime())
    ).toBe(false);
  });
});
