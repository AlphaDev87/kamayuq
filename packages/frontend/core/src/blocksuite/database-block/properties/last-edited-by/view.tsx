import { uniReactRoot } from '@affine/component';
import { createIcon } from '@blocksuite/affine/blocks/database';

import { CreatedByCell } from '../created-by/view';
import { lastEditedByPropertyModelConfig } from './define';

export const lastEditedByPropertyConfig =
  lastEditedByPropertyModelConfig.createPropertyMeta({
    icon: createIcon('MemberIcon'),
    cellRenderer: {
      view: uniReactRoot.createUniComponent(CreatedByCell),
    },
  });
