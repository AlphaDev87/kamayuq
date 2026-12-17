import { z } from 'zod';

export const appSchemes = z.enum([
  'kamayuq',
  'kamayuq-canary',
  'kamayuq-beta',
  'kamayuq-internal',
  'kamayuq-dev',
]);

export type Scheme = z.infer<typeof appSchemes>;
export type Channel = 'stable' | 'canary' | 'beta' | 'internal';

export const schemeToChannel = {
  kamayuq: 'stable',
  'kamayuq-canary': 'canary',
  'kamayuq-beta': 'beta',
  'kamayuq-internal': 'internal',
  'kamayuq-dev': 'canary', // dev does not have a dedicated app. use canary as the placeholder.
} as Record<Scheme, Channel>;

export const channelToScheme = {
  stable: 'kamayuq',
  canary: BUILD_CONFIG.debug ? 'kamayuq-dev' : 'kamayuq-canary',
  beta: 'kamayuq-beta',
  internal: 'kamayuq-internal',
} as Record<Channel, Scheme>;

export const appIconMap = {
  stable: '/imgs/app-icon-stable.ico',
  canary: '/imgs/app-icon-canary.ico',
  beta: '/imgs/app-icon-beta.ico',
  internal: '/imgs/app-icon-internal.ico',
} satisfies Record<Channel, string>;

export const appNames = {
  stable: 'Kamayuq',
  canary: 'Kamayuq Canary',
  beta: 'Kamayuq Beta',
  internal: 'Kamayuq Internal',
} satisfies Record<Channel, string>;

export const appSchemaUrl = z.custom<string>(
  (url: string) => {
    try {
      return appSchemes.safeParse(new URL(url).protocol.replace(':', ''))
        .success;
    } catch {
      return false;
    }
  },
  { message: 'Invalid URL or protocol' }
);
