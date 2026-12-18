import { propertyType, t } from '@blocksuite/data-view';
import zod from 'zod';

// kamayuq: email and phone columns, plain text shown as mailto:/tel: links
const contactConfig = (name: string) => ({
  name,
  propertyData: {
    schema: zod.object({}),
    default: () => ({}),
  },
  jsonValue: {
    schema: zod.string(),
    type: () => t.string.instance(),
    isEmpty: ({ value }: { value: string }) => !value,
  },
  rawValue: {
    schema: zod.string(),
    default: () => '',
    toString: ({ value }: { value: string }) => value,
    fromString: ({ value }: { value: string }) => ({ value: value.trim() }),
    toJson: ({ value }: { value: string }) => value,
    fromJson: ({ value }: { value: string }) => value,
  },
});

export const emailColumnType = propertyType('email');
export const emailPropertyModelConfig = emailColumnType.modelConfig(
  contactConfig('Email')
);

export const phoneColumnType = propertyType('phone');
export const phonePropertyModelConfig = phoneColumnType.modelConfig(
  contactConfig('Phone')
);
