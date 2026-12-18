import { createStatusOptions } from '../../core/component/tags/status.js';
import { propertyType } from '../../core/property/property-config.js';
import { createFromBaseCellRenderer } from '../../core/property/renderer.js';
import { createIcon } from '../../core/utils/uni-icon.js';
import { SelectCell } from './cell-renderer.js';
import { selectPropertyModelConfig, SelectPropertySchema } from './define.js';

// kamayuq: a select that starts with "not started / in progress / done"
export const statusPropertyType = propertyType('status');
export const statusPropertyModelConfig = statusPropertyType.modelConfig({
  ...selectPropertyModelConfig.config,
  name: 'Status',
  propertyData: {
    schema: SelectPropertySchema,
    default: () => ({
      options: createStatusOptions(),
    }),
  },
});

export const statusPropertyConfig =
  statusPropertyModelConfig.createPropertyMeta({
    icon: createIcon('DoneIcon'),
    cellRenderer: {
      view: createFromBaseCellRenderer(SelectCell),
    },
  });
