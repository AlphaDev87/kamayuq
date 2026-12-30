import { menuT } from '@blocksuite/affine-components/context-menu';
import { addDays } from 'date-fns/addDays';
import { endOfDay } from 'date-fns/endOfDay';
import { endOfMonth } from 'date-fns/endOfMonth';
import { endOfWeek } from 'date-fns/endOfWeek';
import { isSameDay } from 'date-fns/isSameDay';
import { startOfDay } from 'date-fns/startOfDay';
import { startOfMonth } from 'date-fns/startOfMonth';
import { startOfWeek } from 'date-fns/startOfWeek';
import { subDays } from 'date-fns/subDays';

import { formatDateValue } from '../../../property-presets/date/format.js';
import { t } from '../../logical/type-presets.js';
import { createFilter } from './create.js';

export const dateFilter = [
  createFilter({
    name: 'before',
    self: t.date.instance(),
    args: [t.date.instance()] as const,
    label: 'Before',
    shortString: v => (v ? ` < ${formatDateValue(v.value)}` : undefined),
    impl: (self, value) => {
      if (self == null) {
        return false;
      }
      return self < value;
    },
    defaultValue: args => subDays(args[0], 1).getTime(),
  }),
  createFilter({
    name: 'after',
    self: t.date.instance(),
    args: [t.date.instance()] as const,
    label: 'After',
    shortString: v => (v ? ` > ${formatDateValue(v.value)}` : undefined),
    impl: (self, value) => {
      if (self == null) {
        return false;
      }
      return self > value;
    },
    defaultValue: args => addDays(args[0], 1).getTime(),
  }),
  // kamayuq: exact day and dates relative to today, as in Notion.
  // Filters are looked up by name: names must not repeat other filters.
  createFilter({
    name: 'isOnDay',
    self: t.date.instance(),
    args: [t.date.instance()] as const,
    label: 'Is',
    shortString: v => (v ? `: ${formatDateValue(v.value)}` : undefined),
    impl: (self, value) => self != null && isSameDay(self, value),
    defaultValue: args => args[0],
  }),
  createFilter({
    name: 'onOrBefore',
    self: t.date.instance(),
    args: [t.date.instance()] as const,
    label: 'On or before',
    shortString: v => (v ? ` ≤ ${formatDateValue(v.value)}` : undefined),
    impl: (self, value) => self != null && self <= endOfDay(value).getTime(),
    defaultValue: args => args[0],
  }),
  createFilter({
    name: 'onOrAfter',
    self: t.date.instance(),
    args: [t.date.instance()] as const,
    label: 'On or after',
    shortString: v => (v ? ` ≥ ${formatDateValue(v.value)}` : undefined),
    impl: (self, value) => self != null && self >= startOfDay(value).getTime(),
    defaultValue: args => args[0],
  }),
  ...relativeDateFilters(),
];

type Range = (now: Date) => [Date, Date];
// weeks start on Monday, as in Argentina
const WEEK = { weekStartsOn: 1 } as const;

function relativeDateFilters() {
  const ranges: [name: string, label: string, range: Range][] = [
    ['isToday', 'Today', now => [startOfDay(now), endOfDay(now)]],
    [
      'isYesterday',
      'Yesterday',
      now => [startOfDay(subDays(now, 1)), endOfDay(subDays(now, 1))],
    ],
    [
      'isTomorrow',
      'Tomorrow',
      now => [startOfDay(addDays(now, 1)), endOfDay(addDays(now, 1))],
    ],
    [
      'isThisWeek',
      'This week',
      now => [startOfWeek(now, WEEK), endOfWeek(now, WEEK)],
    ],
    ['isThisMonth', 'This month', now => [startOfMonth(now), endOfMonth(now)]],
    [
      'isPastWeek',
      'Past 7 days',
      now => [startOfDay(subDays(now, 6)), endOfDay(now)],
    ],
    [
      'isNextWeek',
      'Next 7 days',
      now => [startOfDay(now), endOfDay(addDays(now, 6))],
    ],
  ];
  return ranges.map(([name, label, range]) =>
    createFilter({
      name,
      self: t.date.instance(),
      args: [] as const,
      label,
      shortString: () => `: ${menuT(label)}`,
      impl: self => {
        if (self == null) return false;
        const [from, to] = range(new Date());
        return self >= from.getTime() && self <= to.getTime();
      },
    })
  );
}
