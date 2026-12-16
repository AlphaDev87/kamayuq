import serverNativeModule from '@affine/server-native';
import { z } from 'zod';

import {
  defineNativeModuleConfig,
  StorageJSONSchema,
  StorageProviderConfig,
} from '../../base';
import { CopilotProviderType } from './providers/types';

/** Kamayuq (#38): tope de largo de las reglas de la IA. */
export const AI_RULES_MAX_LENGTH = 8000;

export type ProviderSpecificConfig = Record<string, unknown>;

export type RustRequestMiddleware =
  | 'normalize_messages'
  | 'clamp_max_tokens'
  | 'tool_schema_rewrite'
  | 'openai_request_compat'
  | 'omit_tool_choice';

export type RustStreamMiddleware =
  | 'stream_event_normalize'
  | 'citation_indexing';

export type NodeTextMiddleware =
  | 'citation_footnote'
  | 'callout'
  | 'thinking_format';

export type ProviderMiddlewareConfig = {
  rust?: { request?: RustRequestMiddleware[]; stream?: RustStreamMiddleware[] };
  node?: { text?: NodeTextMiddleware[] };
};

type CopilotProviderProfileCommon = {
  id: string;
  displayName?: string;
  priority?: number;
  enabled?: boolean;
  models?: string[];
  middleware?: ProviderMiddlewareConfig;
};

export type CopilotProviderProfile = CopilotProviderProfileCommon & {
  type: CopilotProviderType;
  config: ProviderSpecificConfig;
};

/** Kamayuq (#33): tareas para las que el admin elige el modelo de la organización. */
export type CopilotTask =
  | 'chat'
  | 'text'
  | 'structured'
  | 'image'
  | 'embedding'
  | 'rerank'
  | 'transcription';

declare global {
  interface AppConfigSchema {
    copilot: {
      enabled: boolean;
      byok: {
        enabled: ConfigItem<boolean>;
        allowedProviders: ConfigItem<
          Array<'openai' | 'anthropic' | 'gemini' | 'fal'>
        >;
        allowCustomEndpoint: ConfigItem<boolean>;
        allowPrivateEndpoint: ConfigItem<boolean>;
        workspaceKeys: ConfigItem<boolean>;
      };
      unsplash: ConfigItem<{
        key: string;
      }>;
      exa: ConfigItem<{
        key: string;
      }>;
      /** Kamayuq (#38): reglas de la organización que se suman al prompt. */
      rules: ConfigItem<string>;
      storage: ConfigItem<StorageProviderConfig>;
      providers: {
        profiles: ConfigItem<CopilotProviderProfile[]>;
        tasks: ConfigItem<Partial<Record<CopilotTask, string>>>;
      };
    };
  }
}

defineNativeModuleConfig(
  'copilot',
  serverNativeModule.appConfigDescriptors('copilot'),
  serverNativeModule.validateAppConfigValue,
  {
    enabled: {
      desc: 'Enable AI features. Workspace owners configure provider keys in Workspace Settings → Integrations → AI BYOK.',
      default: false,
    },
    unsplash: {
      desc: 'The config for the unsplash key.',
      default: {
        key: '',
      },
    },
    exa: {
      desc: 'The config for the exa web search key.',
      default: {
        key: '',
      },
    },
    rules: {
      desc: 'Rules for the AI written by the administrators (tone, language, vocabulary, what to prioritize and what to avoid). They are added after the built-in instructions, which take precedence.',
      default: '',
      shape: z.string().max(AI_RULES_MAX_LENGTH),
    },
    storage: {
      desc: 'The config for the storage provider.',
      default: {
        provider: 'fs',
        bucket: 'copilot',
        config: {
          path: '~/.affine/storage',
        },
      },
      schema: StorageJSONSchema,
    },
  }
);
