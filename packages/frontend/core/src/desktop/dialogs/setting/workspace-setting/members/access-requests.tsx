import { Button, notify, Switch } from '@affine/component';
import { SettingRow } from '@affine/component/setting-components';
import { useAsyncCallback } from '@affine/core/components/hooks/affine-async-hooks';
import { WorkspaceServerService } from '@affine/core/modules/cloud';
import { NotificationCountService } from '@affine/core/modules/notification';
import { WorkspaceMembersService } from '@affine/core/modules/permissions';
import { WorkspaceQuotaService } from '@affine/core/modules/quota';
import {
  type AccessRequestsQuery,
  accessRequestsQuery,
  approveAccessRequestMutation,
  declineAccessRequestMutation,
  getWorkspaceAccessRequestsConfigQuery,
  resendAccessRequestMutation,
  setEnableAccessRequestsMutation,
} from '@affine/graphql';
import { useI18n } from '@affine/i18n';
import { useLiveData, useService } from '@toeverything/infra';
import { useCallback, useEffect, useState } from 'react';

import * as styles from './styles.css';

// Kamayuq (#35): solicitudes de acceso de personas sin cuenta. Lo ven los
// dueños y administradores del espacio.

type AccessRequest = AccessRequestsQuery['accessRequests'][number];

const ACTIVE = ['pending', 'approved'];

export const AccessRequestsSection = ({
  workspaceId,
}: {
  workspaceId: string;
}) => {
  const t = useI18n();
  const server = useService(WorkspaceServerService).server;
  const membersService = useService(WorkspaceMembersService);
  const quotaService = useService(WorkspaceQuotaService);
  // El contador de la campana cambia en vivo cuando llega una solicitud o
  // cuando otro revisor la decide (#73): con eso la lista se refresca sola.
  const notificationCount = useLiveData(
    useService(NotificationCountService).count$
  );
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!server) return;
    const [config, list] = await Promise.all([
      server.gql({
        query: getWorkspaceAccessRequestsConfigQuery,
        variables: { id: workspaceId },
      }),
      server.gql({
        query: accessRequestsQuery,
        variables: { workspaceId, status: ACTIVE },
      }),
    ]);
    setEnabled(config.workspace.enableAccessRequests);
    setRequests(list.accessRequests);
  }, [server, workspaceId]);

  useEffect(() => {
    load().catch(console.error);
  }, [load, notificationCount]);

  const toggle = useAsyncCallback(
    async (checked: boolean) => {
      if (!server) return;
      setEnabled(checked);
      try {
        await server.gql({
          query: setEnableAccessRequestsMutation,
          variables: { id: workspaceId, enableAccessRequests: checked },
        });
      } catch (err) {
        setEnabled(!checked);
        throw err;
      }
    },
    [server, workspaceId]
  );

  const act = useAsyncCallback(
    async (
      request: AccessRequest,
      action: 'approve' | 'decline' | 'resend'
    ) => {
      if (!server) return;
      setBusy(request.id);
      try {
        const query = {
          approve: approveAccessRequestMutation,
          decline: declineAccessRequestMutation,
          resend: resendAccessRequestMutation,
        }[action];
        await server.gql({ query, variables: { id: request.id } });
        // Al aprobar, la persona ya es miembro: se refresca la lista de abajo.
        if (action === 'approve') {
          membersService.members.revalidate();
          quotaService.quota.revalidate();
        }
        notify.success({
          title: t[`com.affine.access-request.${action}.done`]({
            name: request.name,
          }),
        });
      } catch (err) {
        notify.error({
          title: t['com.affine.access-request.error'](),
          message: err instanceof Error ? err.message : String(err),
        });
      } finally {
        setBusy(null);
        await load();
      }
    },
    [server, load, membersService, quotaService, t]
  );

  if (enabled === null) return null;

  return (
    <div id="access-requests" className={styles.accessRequestSection}>
      <SettingRow
        name={t['com.affine.access-request.settings.title']()}
        desc={t['com.affine.access-request.settings.description']()}
      >
        <Switch checked={enabled} onChange={toggle} />
      </SettingRow>
      {requests.length > 0 ? (
        <div className={styles.accessRequestList}>
          {requests.map(request => (
            <div key={request.id} className={styles.accessRequestItem}>
              <div className={styles.accessRequestInfo}>
                <div className={styles.accessRequestName}>
                  {request.name}{' '}
                  <span className={styles.accessRequestEmail}>
                    {request.email}
                  </span>
                </div>
                {request.reason ? (
                  <div className={styles.accessRequestReason}>
                    {request.reason}
                  </div>
                ) : null}
                <div className={styles.accessRequestMeta}>
                  {request.status === 'approved'
                    ? t['com.affine.access-request.status.approved']()
                    : t['com.affine.access-request.status.pending']({
                        date: new Date(request.createdAt).toLocaleDateString(),
                      })}
                </div>
              </div>
              <div className={styles.accessRequestActions}>
                {request.status === 'pending' ? (
                  <>
                    <Button
                      variant="primary"
                      loading={busy === request.id}
                      disabled={!!busy}
                      onClick={() => act(request, 'approve')}
                    >
                      {t['com.affine.access-request.approve']()}
                    </Button>
                    <Button
                      disabled={!!busy}
                      onClick={() => act(request, 'decline')}
                    >
                      {t['com.affine.access-request.decline']()}
                    </Button>
                  </>
                ) : (
                  <Button
                    loading={busy === request.id}
                    disabled={!!busy}
                    onClick={() => act(request, 'resend')}
                  >
                    {t['com.affine.access-request.resend']()}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};
