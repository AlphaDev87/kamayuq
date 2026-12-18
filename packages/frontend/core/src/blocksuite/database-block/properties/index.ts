import { I18n } from '@affine/i18n';
import {
  type PropertyMetaConfig,
  setStatusLabelsProvider,
} from '@blocksuite/affine/blocks/database';

import { createdByPropertyConfig } from './created-by/view';
import { filePropertyConfig } from './file/view';
import { lastEditedByPropertyConfig } from './last-edited-by/view';
import { memberPropertyConfig } from './member/view';

export const propertiesPresets: PropertyMetaConfig<string, any, any, any>[] = [
  filePropertyConfig,
  memberPropertyConfig,
  createdByPropertyConfig,
  lastEditedByPropertyConfig,
];

// kamayuq: translated options of new "Status" columns
setStatusLabelsProvider(() => ({
  column: I18n['com.kamayuq.database.status.column'](),
  notStarted: I18n['com.kamayuq.database.status.not-started'](),
  inProgress: I18n['com.kamayuq.database.status.in-progress'](),
  done: I18n['com.kamayuq.database.status.done'](),
}));
