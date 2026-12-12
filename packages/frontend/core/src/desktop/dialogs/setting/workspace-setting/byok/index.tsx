import { Button, notify } from '@affine/component';
import {
  SettingHeader,
  SettingWrapper,
} from '@affine/component/setting-components';
import {
  GraphQLService,
  WorkspaceServerService,
} from '@affine/core/modules/cloud';
import { WorkspaceService } from '@affine/core/modules/workspace';
import {
  byokPolicyQuery,
  type ByokSettingsFragment,
  deleteWorkspaceByokProfileMutation,
  probeWorkspaceByokProfileMutation,
  reorderWorkspaceByokProfilesMutation,
  userByokSettingsQuery,
  workspaceByokSettingsQuery,
} from '@affine/graphql';
import { useI18n } from '@affine/i18n';
import { useService } from '@toeverything/infra';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { AddKeyModal } from './add-key-modal';
import { CoveragePanel } from './coverage';
import { logByokError } from './errors';
import * as styles from './index.css';
import { KeyList } from './key-list';
import {
  clearLocalKeys,
  deleteLocalKey,
  localByokStorageSupported,
  readLocalKeys,
  reorderLocalKeys,
} from './local-storage';
import { byokT, capabilitiesFor } from './metadata';
import { probeChecks } from './model-utils';
import type { ByokKey, ByokSettings, ByokUsagePoint, GqlFn } from './types';
import { ByokStorage } from './types';
import { UsagePanel } from './usage';

/** Claves de IA del espacio de trabajo (dueños y administradores). */
// Textos que cambian en la pantalla de claves personales.
const PERSONAL_TEXT = new Set([
  'title',
  'header',
  'keys.description',
  'empty.description',
]);

/**
 * Kamayuq (#33): si el servidor permite claves por espacio de trabajo
 * (`copilot.byok.workspaceKeys`). Mientras no se sabe, devuelve `false`, así la
 * pantalla no aparece y desaparece.
 */
export function useWorkspaceKeysEnabled() {
  const server = useService(WorkspaceServerService).server;
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (!server) return;
    let cancelled = false;
    server
      .gql({ query: byokPolicyQuery })
      .then(data => {
        if (!cancelled)
          setEnabled(!!data.currentUser?.byokSettings.policy.workspaceKeys);
      })
      .catch(() => {
        if (!cancelled) setEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, [server]);
  return enabled;
}

export const WorkspaceByokSetting = () => {
  const workspace = useService(WorkspaceService).workspace;
  const server = useService(WorkspaceServerService).server;
  return (
    <ByokSetting
      workspaceId={workspace.id}
      gql={server?.gql as GqlFn | undefined}
    />
  );
};

/** Claves de IA personales: siempre disponibles para cualquier persona. */
export const PersonalByokSetting = () => {
  const graphql = useService(GraphQLService);
  return <ByokSetting gql={graphql.gql as GqlFn} />;
};

async function loadServerSettings(
  gql: GqlFn,
  workspaceId: string | undefined,
  from: Date,
  to: Date
): Promise<{ settings: ByokSettingsFragment; usage: ByokUsagePoint[] }> {
  const range = { from: from.toISOString(), to: to.toISOString() };
  if (workspaceId) {
    const data = await gql({
      query: workspaceByokSettingsQuery,
      variables: { id: workspaceId, ...range },
    });
    return {
      settings: data.workspace.byokSettings,
      usage: data.workspace.byokUsage,
    };
  }
  const data = await gql({ query: userByokSettingsQuery, variables: range });
  if (!data.currentUser) throw new Error('Not signed in');
  return {
    settings: data.currentUser.byokSettings,
    usage: data.currentUser.byokUsage,
  };
}

/**
 * Lista, prueba, ordena y borra claves de IA. Con `workspaceId` son las del
 * espacio de trabajo (más las locales del escritorio); sin él, las
 * personales de quien está usando la app.
 */
const ByokSetting = ({
  workspaceId,
  gql,
}: {
  workspaceId?: string;
  gql?: GqlFn;
}) => {
  const t = useI18n();
  const personal = !workspaceId;
  const text = (key: string) =>
    byokT(t, personal && PERSONAL_TEXT.has(key) ? `personal.${key}` : key);
  const [settings, setSettings] = useState<ByokSettings | null>(null);
  const [usage, setUsage] = useState<ByokUsagePoint[]>([]);
  const [localKeys, setLocalKeys] = useState<ByokKey[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<ByokKey | null>(null);
  const [testingKeyId, setTestingKeyId] = useState<string | null>(null);
  const [draggingKey, setDraggingKey] = useState<{
    id: string;
    storage: ByokStorage;
  } | null>(null);

  const load = useCallback(async () => {
    if (!gql) {
      return;
    }
    const to = new Date();
    const from = new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
    const data = await loadServerSettings(gql, workspaceId, from, to);
    // Las claves locales del escritorio son siempre de un espacio de trabajo.
    const [localStorageSupported, nextLocalKeys] = workspaceId
      ? await Promise.all([
          localByokStorageSupported(),
          readLocalKeys(workspaceId),
        ])
      : [false, []];
    const serverKeys = data.settings.profiles.map(profile => {
      const key: ByokKey = {
        id: profile.profileId,
        provider: profile.provider,
        name: profile.name,
        description: profile.description,
        storage: ByokStorage.server,
        configured: true,
        enabled: profile.enabled,
        sortOrder: profile.sortOrder,
        revision: profile.revision,
        definition: profile.definition,
        capabilities: [],
        validation: profile.validation,
      };
      key.capabilities = capabilitiesFor(key);
      return key;
    });
    setSettings({
      ...data.settings,
      keys: serverKeys,
      localStorageSupported,
    });
    setUsage(data.usage);
    setLocalKeys(nextLocalKeys);
  }, [gql, workspaceId]);

  useEffect(() => {
    load().catch(error => {
      logByokError('Failed to load BYOK settings', error);
      notify.error({
        title: byokT(t, 'notify.load-failed.title'),
        message: byokT(t, 'notify.operation-failed.message'),
      });
    });
  }, [load, t]);

  const keys = useMemo(() => {
    return [...localKeys, ...(settings?.keys ?? [])].toSorted((a, b) => {
      if (a.storage !== b.storage) {
        return a.storage === ByokStorage.local ? -1 : 1;
      }
      return a.sortOrder - b.sortOrder;
    });
  }, [localKeys, settings?.keys]);
  const policyAllowsCreation =
    (settings?.policy.enabled ?? false) &&
    (settings?.policy.allowedProviders.length ?? 0) > 0;
  // kamayuq: sin planes, BYOK permitido para todos.
  const canAddServerKey = policyAllowsCreation;
  const canAddLocalKey =
    (settings?.localStorageSupported ?? false) && policyAllowsCreation;
  const canManageKeys = canAddServerKey || canAddLocalKey;

  const clearAll = useCallback(async () => {
    if (!settings) {
      return;
    }
    const deletions: Promise<unknown>[] = [];
    if (gql) {
      deletions.push(
        ...settings.keys.map(key =>
          gql({
            query: deleteWorkspaceByokProfileMutation,
            variables: { workspaceId, profileId: key.id },
          })
        )
      );
    }
    if (workspaceId && settings.localStorageSupported) {
      deletions.push(clearLocalKeys(workspaceId));
    }
    const results = await Promise.allSettled(deletions);
    await load();
    if (
      results.some(
        result => result.status === 'rejected' || result.value === false
      )
    ) {
      throw new Error('Some BYOK profiles could not be deleted');
    }
  }, [gql, load, settings, workspaceId]);

  const deleteKey = useCallback(
    async (key: ByokKey) => {
      if (key.storage === ByokStorage.local) {
        if (!workspaceId) return;
        await deleteLocalKey(workspaceId, key.id);
        setLocalKeys(await readLocalKeys(workspaceId));
        return;
      }
      await gql?.({
        query: deleteWorkspaceByokProfileMutation,
        variables: { workspaceId, profileId: key.id },
      });
      await load();
    },
    [gql, load, workspaceId]
  );

  const testKey = useCallback(
    async (key: ByokKey) => {
      if (key.storage !== ByokStorage.server || !gql) {
        return;
      }
      setTestingKeyId(key.id);
      try {
        await gql({
          query: probeWorkspaceByokProfileMutation,
          variables: {
            input: {
              workspaceId,
              profileId: key.id,
              checks: probeChecks(key.definition.models, false),
            },
          },
        });
        await load();
      } finally {
        setTestingKeyId(null);
      }
    },
    [gql, load, workspaceId]
  );

  const reorderKey = useCallback(
    async (targetKey: ByokKey) => {
      if (!draggingKey || draggingKey.id === targetKey.id) {
        return;
      }
      if (draggingKey.storage !== targetKey.storage) {
        notify.error({
          title: byokT(t, 'notify.cross-storage-reorder.title'),
          message: byokT(t, 'notify.cross-storage-reorder.message'),
        });
        return;
      }

      const bucket = keys.filter(key => key.storage === targetKey.storage);
      const fromIndex = bucket.findIndex(key => key.id === draggingKey.id);
      const toIndex = bucket.findIndex(key => key.id === targetKey.id);
      if (fromIndex === -1 || toIndex === -1) {
        return;
      }

      const nextBucket = [...bucket];
      const [moved] = nextBucket.splice(fromIndex, 1);
      nextBucket.splice(toIndex, 0, moved);
      const nextBucketIds = nextBucket.map(key => key.id);

      if (targetKey.storage === ByokStorage.local) {
        if (!workspaceId) return;
        setLocalKeys(await reorderLocalKeys(workspaceId, nextBucketIds));
      } else if (gql) {
        if (nextBucket.some(key => key.revision === undefined)) {
          notify.error({
            title: byokT(t, 'notify.reload-required.title'),
            message: byokT(t, 'notify.reload-required.message'),
          });
          await load();
          return;
        }
        await gql({
          query: reorderWorkspaceByokProfilesMutation,
          variables: {
            input: {
              workspaceId,
              profiles: nextBucket.flatMap(key =>
                key.revision === undefined
                  ? []
                  : [
                      {
                        profileId: key.id,
                        expectedRevision: key.revision,
                      },
                    ]
              ),
            },
          },
        });
        await load();
      }
    },
    [draggingKey, gql, keys, load, t, workspaceId]
  );

  if (!settings) {
    return (
      <SettingHeader title={text('title')} subtitle={byokT(t, 'loading')} />
    );
  }

  // Kamayuq (#33): el admin del servidor puede apagar las claves por espacio de
  // trabajo. Las que ya existan se pueden ver y borrar, pero no agregar.
  const workspaceKeysOff = !personal && !settings.policy.workspaceKeys;

  return (
    <>
      <SettingHeader
        title={text('title')}
        subtitle={workspaceKeysOff ? byokT(t, 'disabled') : text('header')}
      />
      <SettingWrapper>
        <div className={styles.stack}>
          <div className={styles.panel} data-testid="workspace-byok-keys">
            <div className={styles.panelHeader}>
              <div>
                <div className={styles.title}>{byokT(t, 'keys.title')}</div>
                <div className={styles.description}>
                  {text('keys.description')}
                </div>
              </div>
              {workspaceKeysOff ? null : (
                <Button
                  variant="primary"
                  disabled={!canManageKeys}
                  onClick={() => {
                    setEditingKey(null);
                    setModalOpen(true);
                  }}
                >
                  {byokT(t, 'action.add-key')}
                </Button>
              )}
            </div>
            {keys.length ? (
              <KeyList
                keys={keys}
                testingKeyId={testingKeyId}
                onEdit={key => {
                  setEditingKey(key);
                  setModalOpen(true);
                }}
                onDelete={key => {
                  deleteKey(key).catch(error => {
                    logByokError('Failed to delete BYOK key', error);
                    notify.error({
                      title: byokT(t, 'notify.delete-failed.title'),
                      message: byokT(t, 'notify.operation-failed.message'),
                    });
                  });
                }}
                onTest={key => {
                  testKey(key).catch(error => {
                    logByokError('Failed to test BYOK provider', error);
                    notify.error({
                      title: byokT(t, 'notify.test-failed.title'),
                      message: byokT(t, 'notify.operation-failed.message'),
                    });
                  });
                }}
                onDragStart={key => {
                  setDraggingKey({ id: key.id, storage: key.storage });
                }}
                onDragEnd={() => setDraggingKey(null)}
                onDrop={key => {
                  reorderKey(key).catch(error => {
                    logByokError('Failed to reorder BYOK keys', error);
                    notify.error({
                      title: byokT(t, 'notify.reorder-failed.title'),
                      message: byokT(t, 'notify.operation-failed.message'),
                    });
                  });
                }}
              />
            ) : (
              <div className={styles.empty} data-testid="workspace-byok-empty">
                <div className={styles.title}>{byokT(t, 'empty.title')}</div>
                <div className={styles.description}>
                  {text('empty.description')}
                </div>
              </div>
            )}
          </div>

          <CoveragePanel keys={keys} />

          <UsagePanel
            keys={keys}
            usage={usage}
            onClearAll={() => {
              clearAll().catch(error => {
                logByokError('Failed to clear BYOK keys', error);
                notify.error({
                  title: byokT(t, 'notify.clear-failed.title'),
                  message: byokT(t, 'notify.operation-failed.message'),
                });
              });
            }}
          />
        </div>
      </SettingWrapper>
      <AddKeyModal
        workspaceId={workspaceId}
        settings={settings}
        editingKey={editingKey}
        open={modalOpen}
        onOpenChange={open => {
          setModalOpen(open);
          if (!open) {
            setEditingKey(null);
          }
        }}
        onSaved={load}
        localKeys={localKeys}
        setLocalKeys={setLocalKeys}
        localStorageSupported={settings.localStorageSupported}
        canAddServerKey={canAddServerKey}
        canAddLocalKey={canAddLocalKey}
        gql={gql}
      />
    </>
  );
};
