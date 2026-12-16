import { DocsService } from '@affine/core/modules/doc';
import { HomeDocService } from '@affine/core/modules/home-doc';
import { WorkbenchService } from '@affine/core/modules/workbench';
import { useLiveData, useService } from '@toeverything/infra';
import { useEffect, useMemo, useState } from 'react';

// Si la configuración o el documento tardan en llegar del servidor, no se espera más que esto
const MAX_WAIT_MS = 3000;

/**
 * Kamayuq (#32): entrada a un espacio de trabajo. Abre su página de inicio, o
 * "Todos los documentos" si no tiene una (o si está en la papelera o ya no existe).
 * Reemplaza la entrada en el historial: "Atrás" no vuelve a esta ruta.
 */
export const Component = () => {
  const homeDocService = useService(HomeDocService);
  const docsService = useService(DocsService);
  const workbench = useService(WorkbenchService).workbench;

  const homeDocId = useLiveData(homeDocService.homeDocId$);
  const settingLoading = useLiveData(homeDocService.isLoading$);
  const docsReady = useLiveData(docsService.list.isReady$);
  const record = useLiveData(
    useMemo(
      () => (homeDocId ? docsService.list.doc$(homeDocId) : null),
      [docsService, homeDocId]
    )
  );
  const inTrash = useLiveData(record?.trash$ ?? null);

  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (homeDocId && record && !inTrash) {
      workbench.openDoc(homeDocId, { replaceHistory: true });
      return;
    }
    const known = !settingLoading && (!homeDocId || docsReady);
    if (known || timedOut) {
      workbench.openAll({ replaceHistory: true });
    }
  }, [
    docsReady,
    homeDocId,
    inTrash,
    record,
    settingLoading,
    timedOut,
    workbench,
  ]);

  return null;
};
