import { useConfirmModal, useLitPortalFactory } from '@affine/component';
import { getViewManager } from '@affine/core/blocksuite/manager/view';
import { FeatureFlagService } from '@affine/core/modules/feature-flag';
import { WorkspaceService } from '@affine/core/modules/workspace';
import { useFramework, useLiveData, useServices } from '@toeverything/infra';
import { createElement, Fragment, useMemo } from 'react';

import { useEnableAI } from './use-enable-ai';

// Kamayuq (#34): las menciones a páginas de las respuestas las dibuja React con
// `reactToLit`. Esos portales se tienen que montar en la pantalla del chat: si
// no, la mención queda vacía (sin ícono ni título) y no se puede hacer clic.
export const useAISpecs = () => {
  const framework = useFramework();
  const enableAI = useEnableAI();
  const confirmModal = useConfirmModal();
  const [reactToLit, portals] = useLitPortalFactory();

  const { workspaceService, featureFlagService } = useServices({
    WorkspaceService,
    FeatureFlagService,
  });

  const enablePDFEmbedPreview = useLiveData(
    featureFlagService.flags.enable_pdf_embed_preview.$
  );

  const isCloud = workspaceService.workspace.flavour !== 'local';

  const specs = useMemo(() => {
    const manager = getViewManager()
      .config.init()
      .foundation(framework)
      .ai(enableAI, framework)
      .editorConfig(framework)
      .editorView({
        framework,
        reactToLit,
        confirmModal,
        scope: 'workspace',
      })
      .cloud(framework, isCloud)
      .pdf(enablePDFEmbedPreview, reactToLit)
      .database(framework)
      .linkedDoc(framework)
      .paragraph(enableAI)
      .mobile(framework)
      .electron(framework)
      .linkPreview(framework)
      .iconPicker(framework)
      .codeBlockPreview(framework).value;

    return manager.get('page');
  }, [
    framework,
    reactToLit,
    enableAI,
    enablePDFEmbedPreview,
    isCloud,
    confirmModal,
  ]);

  const portalNodes = useMemo(
    () =>
      createElement(
        Fragment,
        null,
        portals.map(p => createElement(Fragment, { key: p.id }, p.portal))
      ),
    [portals]
  );

  return [specs, portalNodes] as const;
};
