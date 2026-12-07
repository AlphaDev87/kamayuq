import type { Server } from '@affine/core/modules/cloud';
import {
  isSupportedServerVersion,
  MIN_SUPPORTED_SERVER_VERSION,
} from '@affine/core/modules/cloud/stores/server-config';
import { useI18n } from '@affine/i18n';
import { useLiveData } from '@toeverything/infra';
import { cssVarV2 } from '@toeverything/theme/v2';

const rules = [
  {
    min: MIN_SUPPORTED_SERVER_VERSION,
    tip: (message: string) => (
      // kamayuq: server and client ship together, so there is no external
      // upgrade guide to point to
      <div>
        <p
          style={{
            color: cssVarV2('status/error'),
            fontSize: 14,
            lineHeight: '22px',
          }}
        >
          {message}
        </p>
      </div>
    ),
  },
];

/**
 * Return the error tip if the server version is not meet the requirement
 */
export const useSelfhostLoginVersionGuard = (server: Server) => {
  const t = useI18n();
  const serverVersion =
    useLiveData(server.config$.selector(c => c.version)) ?? '0.0.0';

  for (const rule of rules) {
    if (!isSupportedServerVersion(serverVersion)) {
      return rule.tip(
        t['error.UNSUPPORTED_SERVER_VERSION']({
          requiredVersion: `>=${rule.min}`,
        })
      );
    }
  }

  return null;
};
