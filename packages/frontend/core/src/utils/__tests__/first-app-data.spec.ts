/**
 * @vitest-environment happy-dom
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const originalBuildConfig = globalThis.BUILD_CONFIG;

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('BUILD_CONFIG', {
    ...originalBuildConfig,
    isMobileEdition: false,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function createWorkspacesService({
  existing = [],
  createWorkspace,
}: {
  existing?: Array<{ id: string; flavour: string }>;
  createWorkspace?: (
    flavour: string
  ) => Promise<{ id: string; flavour: string }>;
} = {}) {
  const workspaces = [...existing];
  const createMock = vi.fn(
    createWorkspace ??
      (async (flavour: string) => {
        const meta = { id: `workspace-${workspaces.length + 1}`, flavour };
        workspaces.push(meta);
        return meta;
      })
  );
  const setMeta = vi.fn();
  const create = vi.fn(
    async (
      flavour: string,
      setup: (docCollection: {
        meta: { initialize: () => void };
        doc: { getMap: () => { set: (key: string, value: string) => void } };
      }) => Promise<void>
    ) => {
      const meta = await createMock(flavour);
      await setup({
        meta: { initialize: vi.fn() },
        doc: {
          getMap: () => ({
            set: setMeta,
          }),
        },
      });
      return meta;
    }
  );
  const service = {
    list: {
      ['workspaces$']: {
        get value() {
          return workspaces;
        },
      },
    },
    create,
  };

  return {
    service,
    createMock,
    setMeta,
    workspaces,
  };
}

describe('buildNewWorkspace', () => {
  test('creates an empty workspace with the given name', async () => {
    const { buildNewWorkspace } = await import('../first-app-data');
    const { service, setMeta } = createWorkspacesService();

    await expect(
      buildNewWorkspace(service as never, 'local', 'Mi workspace')
    ).resolves.toEqual({ meta: { id: 'workspace-1', flavour: 'local' } });
    expect(setMeta).toHaveBeenCalledExactlyOnceWith('name', 'Mi workspace');
  });
});

describe('createFirstAppData', () => {
  test('does not create on desktop when the first-open marker exists', async () => {
    localStorage.setItem('is-first-open', 'false');
    const { createFirstAppData } = await import('../first-app-data');
    const { service, createMock } = createWorkspacesService();

    expect(createFirstAppData(service as never)).toBeUndefined();
    expect(createMock).not.toHaveBeenCalled();
  });

  test('creates on mobile when the first-open marker is stale and no workspace exists', async () => {
    vi.stubGlobal('BUILD_CONFIG', {
      ...originalBuildConfig,
      isMobileEdition: true,
    });
    localStorage.setItem('is-first-open', 'false');
    const { createFirstAppData } = await import('../first-app-data');
    const { service, createMock } = createWorkspacesService();

    await expect(createFirstAppData(service as never)).resolves.toMatchObject({
      meta: { id: 'workspace-1', flavour: 'local' },
      defaultPageId: undefined,
    });
    expect(createMock).toHaveBeenCalledOnce();
    expect(localStorage.getItem('is-first-open')).toBe('false');
  });

  test('does not create when any workspace already exists', async () => {
    vi.stubGlobal('BUILD_CONFIG', {
      ...originalBuildConfig,
      isMobileEdition: true,
    });
    const { createFirstAppData } = await import('../first-app-data');
    const { service, createMock } = createWorkspacesService({
      existing: [{ id: 'existing-workspace', flavour: 'local' }],
    });

    expect(createFirstAppData(service as never)).toBeUndefined();
    expect(createMock).not.toHaveBeenCalled();
  });

  test('coalesces concurrent creation attempts', async () => {
    vi.stubGlobal('BUILD_CONFIG', {
      ...originalBuildConfig,
      isMobileEdition: true,
    });
    const { createFirstAppData } = await import('../first-app-data');
    let resolveCreate:
      | ((meta: { id: string; flavour: string }) => void)
      | undefined;
    const { service, createMock, workspaces } = createWorkspacesService({
      createWorkspace: flavour =>
        new Promise(resolve => {
          resolveCreate = meta => {
            workspaces.push(meta);
            resolve(meta);
          };
          expect(flavour).toBe('local');
        }),
    });

    const first = createFirstAppData(service as never);
    const second = createFirstAppData(service as never);
    resolveCreate?.({ id: 'workspace-1', flavour: 'local' });

    await expect(Promise.all([first, second])).resolves.toEqual([
      {
        meta: { id: 'workspace-1', flavour: 'local' },
        defaultPageId: undefined,
      },
      {
        meta: { id: 'workspace-1', flavour: 'local' },
        defaultPageId: undefined,
      },
    ]);
    expect(createMock).toHaveBeenCalledOnce();
  });

  test('does not persist the first-open marker when creation fails', async () => {
    vi.stubGlobal('BUILD_CONFIG', {
      ...originalBuildConfig,
      isMobileEdition: true,
    });
    const { createFirstAppData } = await import('../first-app-data');
    const error = new Error('create failed');
    const { service, createMock } = createWorkspacesService({
      createWorkspace: async () => {
        throw error;
      },
    });

    await expect(createFirstAppData(service as never)).rejects.toThrow(error);
    await expect(createFirstAppData(service as never)).rejects.toThrow(error);
    expect(createMock).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem('is-first-open')).toBeNull();
  });
});
