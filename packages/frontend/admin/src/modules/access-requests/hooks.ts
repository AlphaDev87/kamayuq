import { useQuery } from '@affine/admin/use-query';
import { accessRequestsQuery } from '@affine/graphql';
import { useCallback } from 'react';
import { useSWRConfig } from 'swr';

// Kamayuq (#73): la lista de solicitudes y el globito del menú se refrescan
// solos. Separado de la página para que el menú no la cargue entera.

/** Cada cuánto se buscan solicitudes nuevas mientras el admin está abierto. */
export const ACCESS_REQUESTS_REFRESH_MS = 30_000;

/** Refresca todas las consultas de solicitudes: la lista y el contador. */
export function useRefreshAccessRequests() {
  const { mutate } = useSWRConfig();
  return useCallback(() => {
    mutate(
      key => Array.isArray(key) && key[1] === accessRequestsQuery.id
    ).catch(console.error);
  }, [mutate]);
}

/** Solicitudes esperando una decisión, para el globito del menú. */
export function usePendingAccessRequests() {
  const { data } = useQuery(
    { query: accessRequestsQuery, variables: { status: ['pending'] } },
    { suspense: false, refreshInterval: ACCESS_REQUESTS_REFRESH_MS }
  );
  return data?.accessRequests.length ?? 0;
}
