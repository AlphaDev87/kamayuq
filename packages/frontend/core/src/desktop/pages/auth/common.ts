import { z } from 'zod';

export const supportedClient = z.enum([
  'web',
  'kamayuq',
  'kamayuq-canary',
  'kamayuq-beta',
  ...(BUILD_CONFIG.debug ? ['kamayuq-dev'] : []),
]);
