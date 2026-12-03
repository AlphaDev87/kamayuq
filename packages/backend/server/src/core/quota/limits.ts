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

const MB = 1024 * 1024;
const GB = 1024 * MB;
const DAY_SECONDS = 24 * 60 * 60;

defineModuleConfig('quota', {
  blobLimit: {
    desc: 'Tamaño máximo de un archivo adjunto, en bytes.',
    default: 500 * MB,
    env: ['AFFINE_QUOTA_BLOB_LIMIT', 'integer'],
  },
  storageQuota: {
    desc: 'Almacenamiento máximo por workspace, en bytes.',
    default: 100 * GB,
    env: ['AFFINE_QUOTA_STORAGE', 'integer'],
  },
  historyPeriod: {
    desc: 'Cuánto tiempo se guarda el historial de versiones de un documento, en segundos.',
    default: 30 * DAY_SECONDS,
    env: ['AFFINE_QUOTA_HISTORY_PERIOD', 'integer'],
  },
});
