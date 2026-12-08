import { type Framework } from '@toeverything/infra';

import { GlobalState } from '../storage';
import { WorkspacesService } from '../workspace';
import { OpenInAppService } from './services';

export {
  OPEN_IN_DESKTOP_APP_AVAILABLE,
  OpenInAppService,
  OpenLinkMode,
} from './services';
export * from './utils';
export * from './views/open-in-app-guard';

export const configureOpenInApp = (framework: Framework) => {
  framework.service(OpenInAppService, [GlobalState, WorkspacesService]);
};
