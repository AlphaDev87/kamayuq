import { Injectable } from '@nestjs/common';

import { BaseModel } from './base';

export type CreateAiProviderIncidentInput = {
  provider: string;
  model?: string | null;
  kind: string;
  field?: string | null;
  tool?: string | null;
  autoFixed: boolean;
  detail: string;
  occurredAt: Date;
};

/** Kamayuq (#33): rechazos del proveedor de IA. Ver provider_incidents.rs. */
@Injectable()
export class AiProviderIncidentModel extends BaseModel {
  async create(input: CreateAiProviderIncidentInput) {
    return await this.db.aiProviderIncident.create({ data: input });
  }

  async list(limit: number) {
    return await this.db.aiProviderIncident.findMany({
      orderBy: { occurredAt: 'desc' },
      take: limit,
    });
  }

  /** Campos de esquema que el proveedor rechazó alguna vez. */
  async rejectedFields(provider: string) {
    const rows = await this.db.aiProviderIncident.findMany({
      where: { provider, kind: 'schema_field_rejected', field: { not: null } },
      distinct: ['field'],
      select: { field: true },
    });
    return rows.map(row => row.field as string);
  }

  /** Correos de los administradores del servidor, para avisarles. */
  async adminEmails() {
    const rows = await this.db.userFeature.findMany({
      where: { name: 'administrator', activated: true },
      select: { user: { select: { email: true } } },
    });
    return [...new Set(rows.map(row => row.user.email))];
  }
}
