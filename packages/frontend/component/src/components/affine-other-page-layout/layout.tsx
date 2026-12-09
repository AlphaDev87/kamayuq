import { Logo1Icon } from '@blocksuite/icons/rc';
import { type ReactNode } from 'react';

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
            <Logo1Icon width={24} height={24} />
          </a>
        </div>
      )}

      {children}
    </div>
  );
};
