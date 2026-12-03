/**
 * kamayuq: plan único y fijo.
 *
 * AFFiNE original decidía el plan en core/entitlement (más plugins/license y
 * plugins/payment) a partir de suscripciones y licencias. En kamayuq esos
 * módulos no existen: todo workspace es Team y todo usuario es Pro, con estos
 * límites. Para cambiar un límite, se edita acá.
 */

const MB = 1024 * 1024;
const GB = 1024 * MB;
const TB = 1024 * GB;
const DAY_SECONDS = 24 * 60 * 60;

export interface Quota {
  blobLimit: number;
  storageQuota: number;
  seatLimit?: number;
  historyPeriod: number;
  copilotActionLimit?: number;
}

export interface Plan {
  plan: string;
  quota: Quota;
  flags: { unlimitedCopilot: boolean };
}

export const WORKSPACE_PLAN: Plan = {
  plan: 'team',
  quota: {
    blobLimit: 10 * GB, // tamaño máximo de un archivo adjunto
    storageQuota: 1024 * TB, // almacenamiento total del workspace (1 PB)
    seatLimit: 1_000_000, // miembros
    historyPeriod: 365 * DAY_SECONDS, // historial de versiones
  },
  flags: { unlimitedCopilot: true },
};

export const USER_PLAN: Plan = {
  plan: 'pro',
  quota: {
    blobLimit: 10 * GB,
    storageQuota: 1024 * TB,
    historyPeriod: 365 * DAY_SECONDS,
  },
  flags: { unlimitedCopilot: true },
};
