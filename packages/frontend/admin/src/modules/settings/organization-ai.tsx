import { Button } from '@affine/admin/components/ui/button';
import { Checkbox } from '@affine/admin/components/ui/checkbox';
import { Input } from '@affine/admin/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@affine/admin/components/ui/select';
import { Switch } from '@affine/admin/components/ui/switch';
import { useQuery } from '@affine/admin/use-query';
import { cn } from '@affine/admin/utils';
import {
  type AiModelCatalogQuery,
  aiModelCatalogQuery,
  ByokModelInput,
  ByokModelOutput,
} from '@affine/graphql';
import { get } from 'lodash-es';
import { useEffect, useMemo } from 'react';

import type { CustomConfigInputProps } from './config-input-row';

// Kamayuq (#33): editores de la IA de la organización en el panel de admin.
// Guardan `copilot.providers.profiles` y `copilot.providers.tasks`.

type CatalogProvider =
  AiModelCatalogQuery['aiModelCatalog']['providers'][number];
type CatalogModel = CatalogProvider['models'][number];

export type OrganizationAiProfile = {
  id: string;
  type: string;
  displayName?: string;
  enabled?: boolean;
  models?: string[];
  config: { apiKey?: string; baseURL?: string } & Record<string, unknown>;
};

const PROVIDER_LABELS: Record<string, string> = {
  gemini: 'Google Gemini',
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  fal: 'fal',
};

function useCatalog() {
  const { data } = useQuery({ query: aiModelCatalogQuery });
  return data.aiModelCatalog.providers;
}

function capabilityTags(model: CatalogModel) {
  const tags = new Set<string>();
  for (const capability of model.capabilities) {
    for (const output of capability.output) {
      if (output === 'text') tags.add('chat');
      if (output === 'structured') tags.add('structured');
      if (output === 'embedding') tags.add('embedding');
      if (output === 'rerank') tags.add('rerank');
      if (output === 'image') tags.add('image');
    }
    if (capability.input.includes(ByokModelInput.audio)) tags.add('audio');
  }
  return [...tags];
}

function newProfileId(type: string) {
  return `${type}-${Date.now().toString(36)}`;
}

/** Problema de un perfil que impide guardarlo, o `undefined`. */
export function profileProblem(profile: OrganizationAiProfile) {
  const name =
    profile.displayName || PROVIDER_LABELS[profile.type] || profile.type;
  if (!profile.config?.apiKey?.trim())
    return `${name}: the API key is missing.`;
  if (!profile.models?.length) return `${name}: choose at least one model.`;
  return undefined;
}

export function OrganizationAiProvidersInput({
  defaultValue,
  onChange,
  onValidationChange,
}: CustomConfigInputProps) {
  const catalog = useCatalog();
  const profiles = useMemo(
    () =>
      (Array.isArray(defaultValue)
        ? defaultValue
        : []) as OrganizationAiProfile[],
    [defaultValue]
  );

  const problem = useMemo(
    () => profiles.map(profileProblem).find(Boolean),
    [profiles]
  );
  useEffect(() => {
    onValidationChange?.(problem);
  }, [onValidationChange, problem]);

  const update = (index: number, patch: Partial<OrganizationAiProfile>) => {
    onChange(
      profiles.map((profile, i) =>
        i === index ? { ...profile, ...patch } : profile
      )
    );
  };

  const add = () => {
    const type =
      catalog.find(p => p.provider === 'gemini')?.provider ?? 'openai';
    onChange([
      ...profiles,
      { id: newProfileId(type), type, enabled: true, models: [], config: {} },
    ]);
  };

  return (
    <div
      className="flex flex-col gap-3"
      data-testid="organization-ai-providers"
    >
      {profiles.length === 0 ? (
        <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          No providers yet. Without one, only people with their own AI key can
          use AI.
        </div>
      ) : null}
      {profiles.map((profile, index) => {
        const provider = catalog.find(p => p.provider === profile.type);
        const selected = new Set(profile.models ?? []);
        return (
          <div
            key={profile.id}
            className="flex flex-col gap-3 rounded-lg border p-4"
            data-testid="organization-ai-provider"
          >
            <div className="flex items-center gap-3">
              <Select
                value={profile.type}
                onValueChange={type =>
                  update(index, { type, models: [], id: newProfileId(type) })
                }
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {catalog.map(p => (
                    <SelectItem key={p.provider} value={p.provider}>
                      {PROVIDER_LABELS[p.provider] ?? p.provider}
                    </SelectItem>
                  ))}
                  {provider ? null : (
                    <SelectItem value={profile.type}>{profile.type}</SelectItem>
                  )}
                </SelectContent>
              </Select>
              <Input
                placeholder="Name (optional)"
                value={profile.displayName ?? ''}
                onChange={e =>
                  update(index, { displayName: e.target.value || undefined })
                }
              />
              <div className="flex items-center gap-2 text-sm">
                <Switch
                  checked={profile.enabled !== false}
                  onCheckedChange={enabled => update(index, { enabled })}
                />
                Enabled
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => onChange(profiles.filter((_, i) => i !== index))}
              >
                Remove
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-sm">
                API key
                <Input
                  type="password"
                  autoComplete="off"
                  value={profile.config?.apiKey ?? ''}
                  onChange={e =>
                    update(index, {
                      config: { ...profile.config, apiKey: e.target.value },
                    })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                Endpoint (optional)
                <Input
                  placeholder="Provider default"
                  value={profile.config?.baseURL ?? ''}
                  onChange={e => {
                    const { baseURL: _, ...config } = profile.config ?? {};
                    update(index, {
                      config: e.target.value
                        ? { ...config, baseURL: e.target.value }
                        : config,
                    });
                  }}
                />
              </label>
            </div>
            <div className="flex flex-col gap-2 text-sm">
              Models
              <div className="grid grid-cols-2 gap-2">
                {(provider?.models ?? []).map(model => (
                  <label
                    key={model.modelId}
                    className="flex items-center gap-2 text-sm font-normal"
                  >
                    <Checkbox
                      checked={selected.has(model.modelId)}
                      onCheckedChange={checked => {
                        const next = new Set(selected);
                        if (checked) next.add(model.modelId);
                        else next.delete(model.modelId);
                        update(index, { models: [...next] });
                      }}
                    />
                    <span>{model.displayName}</span>
                    <span className="text-xs text-muted-foreground">
                      {capabilityTags(model).join(' · ')}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );
      })}
      <div>
        <Button type="button" variant="outline" onClick={add}>
          Add provider
        </Button>
      </div>
    </div>
  );
}

export const ORGANIZATION_AI_TASKS: Array<{
  key: string;
  label: string;
  desc: string;
  fits: (model: CatalogModel) => boolean;
}> = [
  {
    key: 'chat',
    label: 'Chat',
    desc: 'The AI chat panel',
    fits: m =>
      m.capabilities.some(c => c.output.includes(ByokModelOutput.text)),
  },
  {
    key: 'text',
    label: 'Text actions',
    desc: 'Summaries, translations, rewriting and conversation titles',
    fits: m =>
      m.capabilities.some(c => c.output.includes(ByokModelOutput.text)),
  },
  {
    key: 'structured',
    label: 'Structured output',
    desc: 'Mind maps, slides and other structured results',
    fits: m =>
      m.capabilities.some(c => c.output.includes(ByokModelOutput.structured)),
  },
  {
    key: 'image',
    label: 'Images',
    desc: 'Image generation and filters',
    fits: m =>
      m.capabilities.some(c => c.output.includes(ByokModelOutput.image)),
  },
  {
    key: 'embedding',
    label: 'Embeddings',
    desc: 'Indexing documents for AI search',
    fits: m =>
      m.capabilities.some(c => c.output.includes(ByokModelOutput.embedding)),
  },
  {
    key: 'rerank',
    label: 'Rerank',
    desc: 'Ordering search results for the AI',
    fits: m =>
      m.capabilities.some(c => c.output.includes(ByokModelOutput.rerank)),
  },
  {
    key: 'transcription',
    label: 'Transcription',
    desc: 'Audio and meeting transcription',
    fits: m => m.capabilities.some(c => c.input.includes(ByokModelInput.audio)),
  },
];

// Kamayuq (#33): sin modelo elegido, la tarea usa "Automático": el primer
// modelo activo que sirva para ella, en el orden de los proveedores (igual que
// el ruteo del servidor). Ya no hay modelos de fábrica.
const AUTOMATIC = '__automatic__';

export function OrganizationAiTasksInput({
  defaultValue,
  onChange,
  moduleConfig,
}: CustomConfigInputProps) {
  const catalog = useCatalog();
  const tasks = (defaultValue ?? {}) as Record<string, string>;
  const profiles = useMemo(
    () =>
      (get(moduleConfig, 'providers.profiles') ??
        []) as OrganizationAiProfile[],
    [moduleConfig]
  );

  // Modelos elegidos en algún proveedor activo, con sus datos del catálogo.
  const configured = useMemo(() => {
    const models = new Map<string, CatalogModel>();
    for (const profile of profiles) {
      if (profile.enabled === false) continue;
      const provider = catalog.find(p => p.provider === profile.type);
      for (const modelId of profile.models ?? []) {
        const model = provider?.models.find(m => m.modelId === modelId);
        if (model) models.set(modelId, model);
      }
    }
    return [...models.values()];
  }, [catalog, profiles]);

  return (
    <div className="flex flex-col gap-3" data-testid="organization-ai-tasks">
      {ORGANIZATION_AI_TASKS.map(task => {
        const options = configured.filter(task.fits);
        const value = tasks[task.key];
        const missing = value && !options.some(m => m.modelId === value);
        const automatic = options[0];
        return (
          <div
            key={task.key}
            className="flex items-center justify-between gap-4"
          >
            <div className="flex flex-col">
              <span className="text-sm font-medium">{task.label}</span>
              <span className="text-xs text-muted-foreground">{task.desc}</span>
              {missing ? (
                <span className="text-xs text-destructive">
                  {value} is not enabled in any provider.
                </span>
              ) : null}
              {!automatic ? (
                <span
                  className="text-xs text-destructive"
                  data-testid={`organization-ai-task-${task.key}-empty`}
                >
                  No model for this task: enable one that supports it in a
                  provider.
                </span>
              ) : null}
            </div>
            <Select
              value={value ?? AUTOMATIC}
              onValueChange={next => {
                const { [task.key]: _, ...rest } = tasks;
                onChange(
                  next === AUTOMATIC ? rest : { ...rest, [task.key]: next }
                );
              }}
            >
              <SelectTrigger
                className={cn('w-64', !automatic && 'border-destructive')}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={AUTOMATIC}>
                  {automatic
                    ? `Automatic (${automatic.displayName})`
                    : 'Automatic (no model)'}
                </SelectItem>
                {options.map(model => (
                  <SelectItem key={model.modelId} value={model.modelId}>
                    {model.displayName}
                  </SelectItem>
                ))}
                {missing ? (
                  <SelectItem value={value}>{value}</SelectItem>
                ) : null}
              </SelectContent>
            </Select>
          </div>
        );
      })}
    </div>
  );
}
