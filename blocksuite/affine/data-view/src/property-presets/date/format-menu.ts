import { menu } from '@blocksuite/affine-components/context-menu';

import type { Property } from '../../core/view-manager/property.js';
import {
  type DateDisplay,
  dateFormatOf,
  dateFormats,
  timeFormatOf,
  timeFormats,
} from './format.js';

/** kamayuq: date and time format in the menu of a date column. */
export const dateFormatConfig = (property: Property) => {
  const display = property.data$.value as DateDisplay;
  const items = <T extends string>(
    name: string,
    formats: readonly { type: T; name: string }[],
    current: T,
    data: (type: T) => DateDisplay
  ) =>
    menu.group({
      name,
      items: formats.map(format =>
        menu.action({
          name: format.name,
          isSelected: format.type === current,
          select: () => property.dataUpdate(() => data(format.type)),
        })
      ),
    });
  return menu.subMenu({
    name: 'Date Format',
    hide: () => property.type$.value !== 'date',
    options: {
      title: { text: 'Date Format' },
      items: [
        items(
          'Date Format',
          dateFormats,
          dateFormatOf(display),
          dateFormat => ({ dateFormat })
        ),
        items(
          'Time Format',
          timeFormats,
          timeFormatOf(display),
          timeFormat => ({ timeFormat })
        ),
      ],
    },
  });
};
