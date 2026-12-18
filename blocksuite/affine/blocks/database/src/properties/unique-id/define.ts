import { propertyType, t } from '@blocksuite/data-view';
import zod from 'zod';

// kamayuq: auto-numbered row id; the data source assigns the numbers
export const uniqueIdColumnType = propertyType('unique-id');
export const uniqueIdPropertyModelConfig = uniqueIdColumnType.modelConfig({
  name: 'Unique ID',
  propertyData: {
    schema: zod.object({ next: zod.number().optional() }),
    default: () => ({}),
  },
  jsonValue: {
    schema: zod.number().nullable(),
    isEmpty: ({ value }) => value == null,
    type: () => t.number.instance(),
  },
  rawValue: {
    schema: zod.number().nullable(),
    default: () => null,
    toString: ({ value }) => (value != null ? `${value}` : ''),
    fromString: () => ({ value: null }),
    toJson: ({ value }) => value,
    setValue: () => {},
  },
});
