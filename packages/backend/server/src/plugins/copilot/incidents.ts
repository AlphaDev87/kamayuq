import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';

import { URLHelper } from '../../base';
import { Mailer } from '../../core/mail';
import { Models } from '../../models';
import {
  llmSetGeminiRejectedFields,
  llmTakeAiProviderIncidents,
} from '../../native';

/** Cada cuánto se leen los incidentes que dejó el runtime nativo. */
const DRAIN_INTERVAL_MS = 15_000;

/**
 * Kamayuq (#33): incidentes del proveedor de IA.
 *
 * El cliente HTTP nativo corrige solo los campos de esquema que Gemini deja de
 * aceptar y deja un incidente en una cola (provider_incidents.rs). Este servicio:
 * - al arrancar, le pasa al runtime los campos ya aprendidos (desde la base);
 * - vacía la cola cada 15 s: guarda cada incidente, lo escribe en el log y
 *   avisa por mail a los administradores.
 * El admin los muestra en IA → Provider incidents.
 */
@Injectable()
export class AiProviderIncidentService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger('AiProviderIncident');
  private timer?: ReturnType<typeof setInterval>;
  private draining = false;

  constructor(
    private readonly models: Models,
    private readonly mailer: Mailer,
    private readonly url: URLHelper
  ) {}

  async onApplicationBootstrap() {
    try {
      const fields =
        await this.models.aiProviderIncident.rejectedFields('gemini');
      llmSetGeminiRejectedFields(fields);
      if (fields.length) {
        this.logger.log(
          `Gemini rejected schema fields loaded: ${fields.join(', ')}`
        );
      }
    } catch (error) {
      this.logger.error('Could not load the rejected schema fields', error);
    }
    this.timer = setInterval(() => void this.drain(), DRAIN_INTERVAL_MS);
    this.timer.unref?.();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async drain() {
    if (this.draining) return;
    this.draining = true;
    try {
      for (const incident of llmTakeAiProviderIncidents()) {
        await this.record(incident);
      }
    } finally {
      this.draining = false;
    }
  }

  private async record(
    incident: ReturnType<typeof llmTakeAiProviderIncidents>[number]
  ) {
    const summary =
      `provider=${incident.provider} model=${incident.model ?? '-'} ` +
      `kind=${incident.kind} field=${incident.field ?? '-'} ` +
      `tool=${incident.tool ?? '-'} autoFixed=${incident.autoFixed}`;
    if (incident.autoFixed) {
      this.logger.warn(
        `AI provider incident (fixed automatically): ${summary}`
      );
    } else {
      this.logger.error(
        `AI provider incident (needs a code fix): ${summary} detail=${incident.detail}`
      );
    }

    try {
      await this.models.aiProviderIncident.create({
        provider: incident.provider,
        model: incident.model ?? null,
        kind: incident.kind,
        field: incident.field ?? null,
        tool: incident.tool ?? null,
        autoFixed: incident.autoFixed,
        detail: incident.detail,
        occurredAt: new Date(incident.occurredAt),
      });
    } catch (error) {
      this.logger.error('Could not save the AI provider incident', error);
    }

    try {
      const url = this.url.link('/admin/settings');
      for (const to of await this.models.aiProviderIncident.adminEmails()) {
        // trySend no lanza: si el mail no está configurado, solo se registra.
        await this.mailer.trySend({
          name: 'AiProviderIncident',
          to,
          props: {
            provider: incident.provider,
            model: incident.model ?? null,
            field: incident.field ?? null,
            tool: incident.tool ?? null,
            autoFixed: incident.autoFixed,
            detail: incident.detail,
            url,
          },
        });
      }
    } catch (error) {
      this.logger.error('Could not email the AI provider incident', error);
    }
  }
}
