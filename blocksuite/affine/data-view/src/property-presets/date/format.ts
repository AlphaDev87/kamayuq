import { differenceInCalendarDays } from 'date-fns/differenceInCalendarDays';
import { format } from 'date-fns/format';
import { isSameDay } from 'date-fns/isSameDay';
import { isSameYear } from 'date-fns/isSameYear';
import zod from 'zod';

import {
  type DateValue,
  fromDateParts,
  parseDateValue,
  toDateParts,
} from './value.js';

/** kamayuq: how the column shows its dates, as in Notion. */
export const dateFormats = [
  { type: 'full', name: 'Full Date' },
  { type: 'short', name: 'Short Date' },
  { type: 'mdy', name: 'Month/Day/Year' },
  { type: 'dmy', name: 'Day/Month/Year' },
  { type: 'ymd', name: 'Year/Month/Day' },
  { type: 'relative', name: 'Relative Date' },
] as const;
export const timeFormats = [
  { type: 'hidden', name: 'Hidden' },
  { type: '12h', name: '12 Hours' },
  { type: '24h', name: '24 Hours' },
] as const;

export type DateFormat = (typeof dateFormats)[number]['type'];
export type TimeFormat = (typeof timeFormats)[number]['type'];

export const dateDisplaySchema = zod.object({
  dateFormat: zod
    .enum(['full', 'short', 'mdy', 'dmy', 'ymd', 'relative'])
    .optional(),
  timeFormat: zod.enum(['hidden', '12h', '24h']).optional(),
});
export type DateDisplay = zod.infer<typeof dateDisplaySchema>;

type DayOrder = 'mdy' | 'dmy' | 'ymd';

const DAY_PATTERNS: Record<DayOrder, string> = {
  mdy: 'MM/dd/yyyy',
  dmy: 'dd/MM/yyyy',
  ymd: 'yyyy/MM/dd',
};

const RANGE_SEPARATOR = ' → ';

/** The app keeps its language in the document. */
const language = () =>
  (typeof document === 'undefined' ? '' : document.documentElement.lang) ||
  'en';

const languageOrder = (): DayOrder =>
  language().startsWith('es') ? 'dmy' : 'ymd';

/** A column without a chosen format follows the language of the reader. */
export const dateFormatOf = (display?: DateDisplay): DateFormat =>
  display?.dateFormat ?? languageOrder();

export const timeFormatOf = (display?: DateDisplay): TimeFormat =>
  display?.timeFormat ?? '24h';

const dayOrderOf = (display?: DateDisplay): DayOrder => {
  const type = dateFormatOf(display);
  return type in DAY_PATTERNS ? (type as DayOrder) : languageOrder();
};

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const formatDay = (day: number, display?: DateDisplay): string => {
  const type = dateFormatOf(display);
  if (type === 'short') {
    return new Intl.DateTimeFormat(language(), {
      day: 'numeric',
      month: 'short',
      year: isSameYear(day, Date.now()) ? undefined : 'numeric',
    }).format(day);
  }
  if (type === 'relative') {
    const days = differenceInCalendarDays(day, Date.now());
    if (Math.abs(days) < 7) {
      return capitalize(
        new Intl.RelativeTimeFormat(language(), { numeric: 'auto' }).format(
          days,
          'day'
        )
      );
    }
  }
  if (type === 'full' || type === 'relative') {
    return new Intl.DateTimeFormat(language(), { dateStyle: 'long' }).format(
      day
    );
  }
  return format(day, DAY_PATTERNS[type]);
};

const formatTime = (time: number, display?: DateDisplay) =>
  timeFormatOf(display) === '12h'
    ? format(time, 'h:mm a')
    : format(time, 'HH:mm');

/** Text of the cell. */
export const formatDateValue = (
  value: DateValue | null | undefined,
  display?: DateDisplay
): string => {
  const parts = toDateParts(value);
  if (!parts) return '';
  const { start, end } = parts;
  const time = parts.time && timeFormatOf(display) !== 'hidden';
  const text = (at: number, day = true) =>
    [day && formatDay(at, display), time && formatTime(at, display)]
      .filter(Boolean)
      .join(' ');
  if (end === undefined) return text(start);
  const sameDay = isSameDay(start, end);
  if (sameDay && !time) return text(start);
  return text(start) + RANGE_SEPARATOR + text(end, !sameDay);
};

/** Text of a day where it is typed: always with numbers. */
export const formatDayInput = (day: number, display?: DateDisplay) =>
  format(day, DAY_PATTERNS[dayOrderOf(display)]);

/** Reads a typed day; without a year it is the current one. */
export const parseDayInput = (
  text: string,
  display?: DateDisplay
): number | undefined => {
  const match = text
    .trim()
    .match(/^(\d{1,4})[/\-. ](\d{1,2})(?:[/\-. ](\d{1,4}))?$/);
  if (!match) return;
  const [a = '', b = '', c] = match.slice(1);
  const order = dayOrderOf(display);
  let year = c;
  let [month, day] = [a, b];
  if (a.length > 2) {
    if (c === undefined) return;
    [year, month, day] = [a, b, c];
  } else if (order === 'ymd' && c !== undefined && c.length <= 2) {
    [year, month, day] = [a, b, c];
  } else if (
    order === 'dmy' ||
    (order === 'ymd' && c !== undefined && language().startsWith('es'))
  ) {
    [day, month] = [a, b];
  }
  let fullYear = year === undefined ? new Date().getFullYear() : Number(year);
  if (fullYear < 100) fullYear += 2000;
  const date = new Date(fullYear, Number(month) - 1, Number(day));
  // the calendar goes from 1000 to 2099; 31/02 is not a day
  return fullYear >= 1000 &&
    fullYear <= 2099 &&
    date.getMonth() === Number(month) - 1 &&
    date.getDate() === Number(day)
    ? date.getTime()
    : undefined;
};

/** Reads the exported text and also the one a person would paste. */
export const parseDateText = (
  text: string,
  display?: DateDisplay
): DateValue | null => {
  const exported = parseDateValue(text);
  if (exported !== null) return exported;
  const edges = text.split(RANGE_SEPARATOR.trim()).map(edge => {
    const match = edge
      .trim()
      .match(/^(\d+[/-]\d+[/-]\d+)(?:\s+(\d{1,2}):(\d{2})(?:\s*([ap])m)?)?$/i);
    const day = match?.[1] && parseDayInput(match[1], display);
    if (!match || !day) return undefined;
    if (match[2] === undefined) return { at: day, time: false };
    const half = match[4]?.toLowerCase();
    const hours = half
      ? (Number(match[2]) % 12) + (half === 'p' ? 12 : 0)
      : Number(match[2]);
    const minutes = Number(match[3]);
    if (hours > 23 || minutes > 59) return undefined;
    return { at: new Date(day).setHours(hours, minutes), time: true };
  });
  const [start, end] = edges;
  if (!start || edges.length > 2 || (edges.length === 2 && !end)) return null;
  return fromDateParts({
    start: start.at,
    end: end && end.at >= start.at ? end.at : undefined,
    time: start.time,
  });
};
