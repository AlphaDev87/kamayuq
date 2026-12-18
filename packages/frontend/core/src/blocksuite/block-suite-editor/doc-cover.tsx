import { Menu, MenuItem, MenuSeparator } from '@affine/component/ui/menu';
import { type DocRecord, DocsService } from '@affine/core/modules/doc';
import { useI18n } from '@affine/i18n';
import { openFilesWith } from '@blocksuite/affine/shared/utils';
import type { Store } from '@blocksuite/affine/store';
import { ImageIcon, UploadIcon } from '@blocksuite/icons/rc';
import { useLiveData, useService } from '@toeverything/infra';
import { type ReactNode, useEffect, useMemo, useState } from 'react';

import * as styles from './doc-cover.css';

// kamayuq: page cover, as in Notion. Saved in the doc properties as
// "gradient:<n>", "blob:<blob id>" or an image URL. Older docs may carry
// an image URL in their meta ("headerImage"), which is still shown.
const GRADIENTS = [
  'linear-gradient(120deg, #5c7740, #acc38f)',
  'linear-gradient(120deg, #9a4232, #db8d79)',
  'linear-gradient(120deg, #acc38f, #f3efe4)',
  'linear-gradient(120deg, #db8d79, #f6e3c5)',
  'linear-gradient(120deg, #2f4a5c, #8fb3c3)',
  'linear-gradient(120deg, #5a4a78, #c5b6e0)',
  'linear-gradient(120deg, #c9a227, #f2dc8d)',
  'linear-gradient(120deg, #37352f, #9b9a97)',
];
const GRADIENT_PREFIX = 'gradient:';
const BLOB_PREFIX = 'blob:';

const useBlobUrl = (store: Store, value: string | undefined) => {
  const blobId = value?.startsWith(BLOB_PREFIX)
    ? value.slice(BLOB_PREFIX.length)
    : undefined;
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!blobId) {
      setUrl(undefined);
      return;
    }
    let objectUrl: string | undefined;
    let cancelled = false;
    store.blobSync
      .get(blobId)
      .then(blob => {
        if (!blob || cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(console.error);
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [blobId, store]);
  return url;
};

export const DocCover = ({
  page,
  readonly,
  variant,
}: {
  page: Store;
  readonly?: boolean;
  /** banner: the cover itself; add-button: "Add cover" next to "Add icon" */
  variant: 'banner' | 'add-button';
}) => {
  const docsService = useService(DocsService);
  const record = useLiveData(docsService.list.doc$(page.id));
  if (!record) return null;
  return (
    <DocCoverInner
      page={page}
      record={record}
      readonly={readonly}
      variant={variant}
    />
  );
};

const DocCoverInner = ({
  page,
  record,
  readonly,
  variant,
}: {
  page: Store;
  record: DocRecord;
  readonly?: boolean;
  variant: 'banner' | 'add-button';
}) => {
  const t = useI18n();
  const properties = useLiveData(record.properties$);
  const meta = useLiveData(record.meta$) as { headerImage?: string } | null;
  const cover = properties?.cover || meta?.headerImage || undefined;
  const blobUrl = useBlobUrl(page, cover);

  const setCover = (value: string | undefined) => {
    record.setProperty('cover', value);
    if (!value && meta?.headerImage) {
      record.setMeta({ headerImage: undefined } as never);
    }
  };

  const upload = async () => {
    const files = await openFilesWith('Images', false);
    const file = files?.[0];
    if (!file) return;
    const blobId = await page.blobSync.set(file);
    setCover(BLOB_PREFIX + blobId);
  };

  const menuItems = (
    <>
      <div className={styles.swatches}>
        {GRADIENTS.map((gradient, index) => (
          <button
            key={gradient}
            className={styles.swatch}
            style={{ background: gradient }}
            aria-label={`${t['com.kamayuq.doc-cover.gradient']()} ${index + 1}`}
            onClick={() => setCover(GRADIENT_PREFIX + index)}
          />
        ))}
      </div>
      <MenuSeparator />
      <MenuItem prefixIcon={<UploadIcon />} onClick={() => void upload()}>
        {t['com.kamayuq.doc-cover.upload']()}
      </MenuItem>
    </>
  );

  const background = useMemo(() => {
    if (!cover?.startsWith(GRADIENT_PREFIX)) return undefined;
    const index = Number(cover.slice(GRADIENT_PREFIX.length));
    return GRADIENTS[index] ?? GRADIENTS[0];
  }, [cover]);

  if (variant === 'add-button') {
    if (cover || readonly || BUILD_CONFIG.isMobileEdition) return null;
    return (
      <Menu items={menuItems} rootOptions={{ modal: false }}>
        <button className={styles.addCover} data-testid="doc-add-cover">
          <ImageIcon />
          {t['com.kamayuq.doc-cover.add']()}
        </button>
      </Menu>
    );
  }

  if (!cover) return null;

  let content: ReactNode = null;
  if (!background) {
    const src = cover.startsWith(BLOB_PREFIX) ? blobUrl : cover;
    content = src ? (
      <img className={styles.coverImage} src={src} alt="" />
    ) : null;
  }

  return (
    <div className={styles.coverRow}>
      <div
        className={styles.cover}
        style={background ? { background } : undefined}
        data-testid="doc-cover"
      >
        {content}
        {readonly ? null : (
          <div className={styles.coverActions}>
            <Menu items={menuItems} rootOptions={{ modal: false }}>
              <button className={styles.coverButton}>
                {t['com.kamayuq.doc-cover.change']()}
              </button>
            </Menu>
            <button
              className={styles.coverButton}
              onClick={() => setCover(undefined)}
            >
              {t['com.kamayuq.doc-cover.remove']()}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
