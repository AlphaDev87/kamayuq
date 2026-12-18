import { I18n } from '@affine/i18n';
import {
  type PropertyMetaConfig,
  setStatusLabelsProvider,
} from '@blocksuite/affine/blocks/database';
import { setMenuTranslator } from '@blocksuite/affine/components/context-menu';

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

// kamayuq: the menus of the database (column types, filters, sorting, views)
// are written in English inside blocksuite; each text has a key
// com.kamayuq.menu.<text in kebab-case> and keeps the English when it has none.
const menuTextKey = (text: string) =>
  'com.kamayuq.menu.' +
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

setMenuTranslator(text => {
  const key = menuTextKey(text);
  const translated = I18n.t(key);
  return translated === key ? text : translated;
});
