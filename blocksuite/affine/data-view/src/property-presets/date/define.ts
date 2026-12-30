import zod from 'zod';

import { t } from '../../core/logical/type-presets.js';
import { propertyType } from '../../core/property/property-config.js';
import {
  type DateDisplay,
  dateDisplaySchema,
  parseDateText,
} from './format.js';
import {
  dateValueSchema,
  dateValueToString,
  moveDateValue,
  toDateParts,
} from './value.js';

export const datePropertyType = propertyType('date');
export const datePropertyModelConfig = datePropertyType.modelConfig({
  name: 'Date',
  propertyData: {
    schema: dateDisplaySchema,
    default: (): DateDisplay => ({}),
  },
  jsonValue: {
    schema: zod.number().nullable(),
    isEmpty: () => false,
    type: () => t.date.instance(),
  },
  rawValue: {
    schema: dateValueSchema.nullable(),
    default: () => null,
    toString: ({ value }) => dateValueToString(value),
    fromString: ({ value, data }) => ({
      value: parseDateText(value, data),
    }),
    // filters, sorting, groups and the calendar work with the start
    toJson: ({ value }) => toDateParts(value)?.start ?? null,
    fromJson: ({ value, oldValue }) =>
      value === null ? null : moveDateValue(oldValue, value),
  },
});
