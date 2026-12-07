import { ServerDeploymentType } from '@affine/graphql';

import { DEFAULT_SELF_HOSTED_SERVER_NAME } from './server-name';
import type { ServerConfig, ServerMetadata } from './types';

/**
 * kamayuq has a single server: the one that serves the web app. AFFiNE also
 * listed its own cloud (app.affine.pro, insider.affine.pro, affine.fail,
 * apple.getaffineapp.com) for its desktop and mobile apps.
 *
 * The id stays 'affine-cloud' because workspaces and local state refer to it.
 */
export const BUILD_IN_SERVERS: (ServerMetadata & { config: ServerConfig })[] = [
  {
    id: 'affine-cloud',
    // TODO(desktop phase): the desktop app needs the URL of a kamayuq
    // server; in development it is the local server.
    baseUrl:
      BUILD_CONFIG.isElectron && BUILD_CONFIG.debug
        ? 'http://localhost:8080'
        : location.origin,
    config: {
      serverName: DEFAULT_SELF_HOSTED_SERVER_NAME,
      features: [],
      oauthProviders: [],
      type: ServerDeploymentType.Selfhosted,
      credentialsRequirement: {
        password: {
          minLength: 8,
          maxLength: 32,
        },
      },
    },
  },
];
