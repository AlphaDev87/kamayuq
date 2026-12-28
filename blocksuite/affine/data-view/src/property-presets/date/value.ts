import { format } from 'date-fns/format';
import { isSameDay } from 'date-fns/isSameDay';
import { isValid } from 'date-fns/isValid';
import { parse } from 'date-fns/parse';
import { startOfDay } from 'date-fns/startOfDay';
import zod from 'zod';

/**
 * kamayuq: a plain day is stored as a number, as it always was. Only a date
 * with a time or an end uses an object, so existing cells and older clients
 * keep working with plain days.
 */
export const dateValueSchema = zod.union([
  zod.number(),
  zod.object({
    start: zod.number(),
    end: zod.number().optional(),
    time: zod.boolean().optional(),
  }),
]);
export type DateValue = zod.infer<typeof dateValueSchema>;
export type DateParts = { start: number; end?: number; time: boolean };

const RANGE_SEPARATOR = ' → ';

export const toDateParts = (
  value: DateValue | null | undefined
): DateParts | undefined => {
  if (value == null) return;
  if (typeof value === 'number') return { start: value, time: false };
  return { start: value.start, end: value.end, time: value.time ?? false };
};

export const fromDateParts = ({ start, end, time }: DateParts): DateValue => {
  if (end === undefined && !time) return start;
  return {
    start,
    ...(end === undefined ? {} : { end }),
    ...(time ? { time } : {}),
  };
};

/** The given day at the time of day of `time`. */
export const withTimeOf = (day: number | Date, time: number | Date): number => {
  const result = new Date(day);
  const source = new Date(time);
  result.setHours(source.getHours(), source.getMinutes(), 0, 0);
  return result.getTime();
};

const isBefore = (a: number, b: number, time: boolean) =>
  time ? a < b : startOfDay(a) < startOfDay(b);

/** Sets one edge of the range; the other one follows if they would cross. */
export const setDateEdge = (
  parts: DateParts,
  edge: 'start' | 'end',
  value: number
): DateParts => {
  const next = { ...parts, [edge]: value };
  if (next.end !== undefined && isBefore(next.end, next.start, next.time)) {
    next.start = value;
    next.end = value;
  }
  return next;
};

/** Moves the value to another day, keeping its time of day and its length. */
export const moveDateValue = (
  value: DateValue | null | undefined,
  day: number
): DateValue => {
  if (value == null || typeof value === 'number') return day;
  const start = value.time ? withTimeOf(day, value.start) : day;
  return {
    ...value,
    start,
    ...(value.end === undefined
      ? {}
      : { end: start + (value.end - value.start) }),
  };
};

const formatParts = (
  value: DateValue | null | undefined,
  dayFormat: string,
  shortEnd: boolean
) => {
  const parts = toDateParts(value);
  if (!parts) return '';
  const { start, end, time } = parts;
  const full = time ? `${dayFormat} HH:mm` : dayFormat;
  if (end === undefined) return format(start, full);
  const sameDay = shortEnd && isSameDay(start, end);
  if (sameDay && !time) return format(start, full);
  return `${format(start, full)}${RANGE_SEPARATOR}${format(
    end,
    sameDay ? 'HH:mm' : full
  )}`;
};

/** Text of the cell. */
export const formatDateValue = (value: DateValue | null | undefined) =>
  formatParts(value, 'yyyy/MM/dd', true);

/** Text to copy, export or convert; `parseDateValue` reads it back. */
export const dateValueToString = (value: DateValue | null | undefined) =>
  formatParts(value, 'yyyy-MM-dd', false);

const parseEdge = (text: string) => {
  for (const [pattern, time] of [
    ['yyyy-MM-dd HH:mm', true],
    ['yyyy-MM-dd', false],
  ] as const) {
    const date = parse(text.trim(), pattern, startOfDay(new Date()));
    if (isValid(date)) return { value: date.getTime(), time };
  }
  return;
};

export const parseDateValue = (text: string): DateValue | null => {
  const [first = '', second] = text.split(RANGE_SEPARATOR.trim());
  const start = parseEdge(first);
  if (!start) return null;
  const end = second ? parseEdge(second) : undefined;
  return fromDateParts({
    start: start.value,
    end: end && end.value >= start.value ? end.value : undefined,
    time: start.time,
  });
};
