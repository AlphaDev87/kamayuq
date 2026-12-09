import { type ReactNode } from 'react';

import { KamayuqLogo } from '../kamayuq-logo';
import * as styles from './index.css';

export const AffineOtherPageLayout = ({
  children,
}: {
  children: ReactNode;
}) => {
  // Kamayuq: fondo liso, sin la grilla de puntos de AFFiNE.
  return (
    <div className={styles.root}>
      {BUILD_CONFIG.isElectron ? (
        <div className={styles.draggableHeader} />
      ) : (
        <div className={styles.topNav}>
          <a href="/" rel="noreferrer" className={styles.affineLogo}>
            <KamayuqLogo width={24} height={24} />
          </a>
        </div>
      )}

      {children}
    </div>
  );
};
