import { DebugLogger } from '@affine/debug';
import { I18n } from '@affine/i18n';

import type { WorkspacesService } from '../modules/workspace';

// Kamayuq: los workspaces nuevos arrancan vacíos, sin el documento de bienvenida de AFFiNE
// (onboarding.zip). Un documento de bienvenida propio queda para más adelante (#25).
export async function buildNewWorkspace(
  workspacesService: WorkspacesService,
  flavour: string,
  workspaceName: string
): Promise<{
  meta: Awaited<ReturnType<WorkspacesService['create']>>;
  defaultDocId?: string;
}> {
  const meta = await workspacesService.create(flavour, async docCollection => {
    docCollection.meta.initialize();
    docCollection.doc.getMap('meta').set('name', workspaceName);
  });

  return { meta };
}

const logger = new DebugLogger('createFirstAppData');

let firstAppDataPromise:
  | Promise<Awaited<ReturnType<typeof buildNewWorkspace>>>
  | undefined;

export function createFirstAppData(workspacesService: WorkspacesService) {
  if (workspacesService.list.workspaces$.value.length > 0) {
    return;
  }

  if (
    !BUILD_CONFIG.isMobileEdition &&
    localStorage.getItem('is-first-open') !== null
  ) {
    return;
  }

  firstAppDataPromise ??= buildNewWorkspace(
    workspacesService,
    'local',
    // Kamayuq: nombre en el idioma de la persona (antes "Demo Workspace" fijo en inglés)
    I18n['com.affine.workspace.local.default-name']()
  ).finally(() => {
    firstAppDataPromise = undefined;
  });

  return firstAppDataPromise.then(({ meta, defaultDocId }) => {
    localStorage.setItem('is-first-open', 'false');
    logger.info('create first workspace', defaultDocId);
    return { meta, defaultPageId: defaultDocId };
  });
}
