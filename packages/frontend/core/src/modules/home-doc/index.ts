import { type Framework, LiveData, Service } from '@toeverything/infra';

import { WorkspaceDBService } from '../db';
import { WorkspaceScope } from '../workspace';

const SETTING_KEY = 'homeDoc';

type HomeDocSetting = { docId: string | null };

/**
 * Kamayuq (#32): página de inicio del espacio de trabajo. Al entrar a la app se abre
 * esta página en lugar de "Todos los documentos". La eligen sus dueños o administradores
 * y vale para todas las personas del espacio de trabajo.
 */
export class HomeDocService extends Service {
  constructor(private readonly dbService: WorkspaceDBService) {
    super();
  }

  private get table() {
    return this.dbService.db.settings;
  }

  readonly homeDocId$ = LiveData.from(this.table.get$(SETTING_KEY), null).map(
    row => {
      const docId = (row?.value as HomeDocSetting | undefined)?.docId;
      return typeof docId === 'string' ? docId : null;
    }
  );

  /** true mientras la configuración todavía no llegó del almacenamiento o del servidor */
  readonly isLoading$ = LiveData.computed(
    get => get(this.table.isLoading$) || get(this.table.isSyncing$)
  );

  setHomeDoc(docId: string | null) {
    const value: HomeDocSetting = { docId };
    if (this.table.get(SETTING_KEY)) {
      this.table.update(SETTING_KEY, { value });
    } else {
      this.table.create({ key: SETTING_KEY, value });
    }
  }
}

export function configureHomeDocModule(framework: Framework) {
  framework.scope(WorkspaceScope).service(HomeDocService, [WorkspaceDBService]);
}
