import { DateValue } from '@affine/core/components/workspace-property-types/date';
import {
  type DateDisplay,
  type DateValue as DateCellValue,
  formatDateValue,
  moveDateValue,
  toDateParts,
} from '@blocksuite/affine/blocks/database';
import type { LiveData } from '@toeverything/infra';
import { useLiveData } from '@toeverything/infra';
import dayjs from 'dayjs';

import type { DatabaseCellRendererProps } from '../../../types';

const fromInternalDateString = (date: string) => {
  return dayjs(date).toDate().getTime();
};

export const DateCell = ({
  cell,
  rowId,
  dataSource,
  onChange,
}: DatabaseCellRendererProps) => {
  const value = useLiveData(cell.value$ as LiveData<DateCellValue | undefined>);
  const start = toDateParts(value)?.start;
  return (
    <DateValue
      value={start === undefined ? '' : dayjs(start).format('YYYY-MM-DD')}
      // kamayuq: the same text as in the table, with its time and its end
      displayValue={formatDateValue(
        value,
        cell.property.data$.value as DateDisplay
      )}
      onChange={v => {
        // only the day changes here: the time and the length are kept
        const next = moveDateValue(value, fromInternalDateString(v));
        dataSource.cellValueChange(rowId, cell.property.id, next);
        onChange?.(next);
      }}
    />
  );
};
