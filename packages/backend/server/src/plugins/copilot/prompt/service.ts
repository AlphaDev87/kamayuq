import { Injectable, Logger } from '@nestjs/common';

import { Config } from '../../../base';
import type { PromptMessage, PromptParams } from '../providers/types';
import {
  getBuiltInPromptSpecNative,
  renderBuiltInPromptNative,
  renderBuiltInPromptSessionNative,
} from './native-contract';
import { withOrganizationRules } from './rules';
import type { PromptSpec, ResolvedPrompt } from './spec';

@Injectable()
export class PromptService {
  protected readonly logger = new Logger(PromptService.name);
  constructor(private readonly config: Config) {
    this.logger.log('Using native built-in prompt catalog.');
  }

  async get(name: string): Promise<ResolvedPrompt | null> {
    const builtInPromptSpec = this.lookupBuiltInPromptSpec(name);
    if (!builtInPromptSpec) return null;

    return this.describeBuiltInPromptSpec(builtInPromptSpec);
  }

  finish(
    prompt: ResolvedPrompt,
    params: PromptParams,
    sessionId?: string
  ): PromptMessage[] {
    const rendered = renderBuiltInPromptNative({
      name: prompt.name,
      renderParams: params,
    });

    this.logWarnings(rendered.warnings, sessionId);
    return this.applyRules(prompt.name, rendered.messages);
  }

  renderSession(
    prompt: ResolvedPrompt,
    turns: PromptMessage[],
    params: PromptParams,
    sessionId?: string
  ): PromptMessage[] {
    const rendered = renderBuiltInPromptSessionNative({
      name: prompt.name,
      turns,
      renderParams: params,
    });

    this.logWarnings(rendered.warnings, sessionId);
    return this.applyRules(prompt.name, rendered.messages);
  }

  /** Kamayuq (#38): reglas de la organización, leídas en cada pedido. */
  private applyRules(name: string, messages: PromptMessage[]) {
    return withOrganizationRules(name, messages, this.config.copilot.rules);
  }

  protected lookupBuiltInPromptSpec(name: string): PromptSpec | null {
    const spec = getBuiltInPromptSpecNative(name);
    return spec ? this.clonePromptSpec(spec) : null;
  }

  protected cloneMessages(messages: PromptMessage[]) {
    return messages.map(message => ({
      ...message,
      attachments: message.attachments ? [...message.attachments] : undefined,
      params: message.params ? structuredClone(message.params) : undefined,
      responseFormat: message.responseFormat
        ? structuredClone(message.responseFormat)
        : undefined,
    }));
  }

  protected clonePromptSpec(spec: PromptSpec): PromptSpec {
    return {
      ...spec,
      config: spec.config ? structuredClone(spec.config) : undefined,
      params: spec.params ? structuredClone(spec.params) : undefined,
      messages: spec.messages.map(message => ({ ...message })),
    };
  }

  private describeBuiltInPromptSpec(spec: PromptSpec): ResolvedPrompt {
    const params = this.normalizePromptSpecParams(spec.params);
    return {
      name: spec.name,
      action: spec.action,
      config: spec.config ? structuredClone(spec.config) : undefined,
      paramKeys: Object.keys(params),
      params,
    };
  }

  private normalizePromptSpecParams(
    params?: PromptSpec['params']
  ): PromptParams {
    if (!params) return {};

    return Object.fromEntries(
      Object.entries(params).map(([key, value]) => {
        if (value.enum?.length) {
          const normalized = value.default
            ? [
                value.default,
                ...value.enum.filter(option => option !== value.default),
              ]
            : [...value.enum];
          return [key, normalized];
        }

        return [key, value.default ?? ''];
      })
    );
  }

  private logWarnings(warnings: string[], sessionId?: string) {
    if (!sessionId) {
      return;
    }

    for (const warning of warnings) {
      this.logger.warn(`${warning} in session ${sessionId}`);
    }
  }
}
