import { Badge } from '@affine/admin/components/ui/badge';
import { Button } from '@affine/admin/components/ui/button';
import { ScrollArea } from '@affine/admin/components/ui/scroll-area';
import { useMutation } from '@affine/admin/use-mutation';
import { useQuery } from '@affine/admin/use-query';
import { notify } from '@affine/component';
import type { UserFriendlyError } from '@affine/error';
import {
  type AccessRequestsQuery,
  accessRequestsQuery,
  approveAccessRequestMutation,
  declineAccessRequestMutation,
  resendAccessRequestMutation,
} from '@affine/graphql';
import { useCallback, useState } from 'react';

import { Header } from '../header';
import { ACCESS_REQUESTS_REFRESH_MS, useRefreshAccessRequests } from './hooks';

// Kamayuq (#35): todas las solicitudes de acceso del servidor. Los dueños y
// administradores de cada espacio ven las suyas en la configuración del espacio.
// La lista y el contador del menú se refrescan solos (#73).

type AccessRequest = AccessRequestsQuery['accessRequests'][number];

const FILTERS = [
  { label: 'Open', status: ['pending', 'approved'] },
  { label: 'Pending', status: ['pending'] },
  { label: 'All', status: undefined },
] as const;

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending',
  approved: 'Approved, waiting for password',
  completed: 'Completed',
  declined: 'Declined',
};

const formatDate = (value: string) =>
  new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

function AccessRequestRow({
  request,
  onChanged,
}: {
  request: AccessRequest;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const { trigger: approve } = useMutation({
    mutation: approveAccessRequestMutation,
  });
  const { trigger: decline } = useMutation({
    mutation: declineAccessRequestMutation,
  });
  const { trigger: resend } = useMutation({
    mutation: resendAccessRequestMutation,
  });

  const run = useCallback(
    (action: (args: { id: string }) => Promise<unknown>, done: string) => {
      setBusy(true);
      action({ id: request.id })
        .then(() => {
          notify.success({ title: done, message: request.email });
          onChanged();
        })
        .catch((err: UserFriendlyError) => {
          notify.error({ title: 'Something went wrong', message: err.message });
        })
        .finally(() => setBusy(false));
    },
    [onChanged, request.email, request.id]
  );

  return (
    <div className="flex items-start justify-between gap-4 border-b px-6 py-4">
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="font-medium">{request.name}</span>
          <span className="truncate text-sm text-muted-foreground">
            {request.email}
          </span>
        </div>
        <div className="text-sm">
          Workspace:{' '}
          <span className="font-medium">{request.workspaceName}</span>
        </div>
        {request.reason ? (
          <div className="whitespace-pre-wrap text-sm text-muted-foreground">
            “{request.reason}”
          </div>
        ) : null}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge
            variant={request.status === 'declined' ? 'destructive' : 'outline'}
          >
            {STATUS_LABEL[request.status] ?? request.status}
          </Badge>
          <span>Requested {formatDate(request.createdAt)}</span>
          {request.decidedAt ? (
            <span>· Decided {formatDate(request.decidedAt)}</span>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        {request.status === 'pending' ? (
          <>
            <Button
              size="sm"
              disabled={busy}
              onClick={() => run(approve, 'Request approved')}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => run(decline, 'Request declined')}
            >
              Decline
            </Button>
          </>
        ) : null}
        {request.status === 'approved' ? (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => run(resend, 'Link sent again')}
          >
            Resend link
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function AccessRequestsPage() {
  const [filter, setFilter] = useState(0);
  const { data } = useQuery(
    {
      query: accessRequestsQuery,
      variables: { status: FILTERS[filter].status as string[] | undefined },
    },
    { refreshInterval: ACCESS_REQUESTS_REFRESH_MS }
  );
  const onChanged = useRefreshAccessRequests();
  const requests = data.accessRequests;

  return (
    <div className="h-dvh flex-1 flex-col flex">
      <Header title="Access requests" />
      <div className="flex items-center gap-2 border-b px-6 py-3">
        {FILTERS.map((item, index) => (
          <Button
            key={item.label}
            size="sm"
            variant={index === filter ? 'default' : 'outline'}
            onClick={() => setFilter(index)}
          >
            {item.label}
          </Button>
        ))}
        <span className="ml-auto text-xs text-muted-foreground">
          Workspaces receive requests only when their owner turns it on in
          Settings → Members.
        </span>
      </div>
      <ScrollArea>
        {requests.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-muted-foreground">
            No requests here.
          </div>
        ) : (
          requests.map(request => (
            <AccessRequestRow
              key={request.id}
              request={request}
              onChanged={onChanged}
            />
          ))
        )}
      </ScrollArea>
    </div>
  );
}

export { AccessRequestsPage as Component };
