import { nanoid } from '@blocksuite/store';
import { cssVarV2 } from '@toeverything/theme/v2';

import type { SelectTag } from '../../logical/index.js';

// kamayuq: default options of the "Status" column. The app provides the
// translated labels; they are copied into the column when it is created.
export type StatusLabels = {
  column: string;
  notStarted: string;
  inProgress: string;
  done: string;
};

let labelsProvider = (): StatusLabels => ({
  column: 'Status',
  notStarted: 'Not started',
  inProgress: 'In progress',
  done: 'Done',
});

export const setStatusLabelsProvider = (provider: () => StatusLabels) => {
  labelsProvider = provider;
};

export const getStatusLabels = () => labelsProvider();

export const createStatusOptions = (): SelectTag[] => {
  const statusLabels = getStatusLabels();
  return [
    {
      id: nanoid(),
      value: statusLabels.notStarted,
      color: cssVarV2('chip/label/grey'),
    },
    {
      id: nanoid(),
      value: statusLabels.inProgress,
      color: cssVarV2('chip/label/blue'),
    },
    {
      id: nanoid(),
      value: statusLabels.done,
      color: cssVarV2('chip/label/green'),
    },
  ];
};
