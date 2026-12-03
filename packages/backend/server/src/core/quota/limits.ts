import { defineModuleConfig } from '../../base';

/**
 * kamayuq: no hay planes. Estos son límites técnicos del servidor (protegen el
 * disco y la base), iguales para todos. Se cambian en config.json:
 *
 *   { "quota": { "blobLimit": ..., "storageQuota": ..., "historyPeriod": ... } }
 *
 * o con las variables de entorno indicadas.
 */
declare global {
  interface AppConfigSchema {
    quota: {
      blobLimit: number;
      storageQuota: number;
      historyPeriod: number;
    };
  }
}

const GB = 1024 * 1024 * 1024;
const TB = 1024 * GB;
const DAY_SECONDS = 24 * 60 * 60;

defineModuleConfig('quota', {
  blobLimit: {
    desc: 'Tamaño máximo de un archivo adjunto, en bytes.',
    default: 10 * GB,
    env: ['AFFINE_QUOTA_BLOB_LIMIT', 'integer'],
  },
  storageQuota: {
    desc: 'Almacenamiento máximo por workspace, en bytes.',
    default: 1024 * TB,
    env: ['AFFINE_QUOTA_STORAGE', 'integer'],
  },
  historyPeriod: {
    desc: 'Cuánto tiempo se guarda el historial de versiones de un documento, en segundos.',
    default: 365 * DAY_SECONDS,
    env: ['AFFINE_QUOTA_HISTORY_PERIOD', 'integer'],
  },
});
