import { NoPageRootError } from '@affine/core/blocksuite/block-suite-editor/no-page-error';
import { useI18n } from '@affine/i18n';

import { ErrorDetail } from '../error-basic/error-detail';
import { createErrorFallback } from '../error-basic/fallback-creator';

export const NoPageRootFallback = createErrorFallback(
  NoPageRootError,
  props => {
    const { resetError } = props;
    const t = useI18n();

    return (
      <ErrorDetail
        title={t['com.affine.error.no-page-root.title']()}
        resetError={resetError}
      />
    );
  }
);
