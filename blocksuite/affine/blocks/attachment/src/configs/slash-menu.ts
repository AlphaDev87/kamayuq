import { openSingleFileWith } from '@blocksuite/affine-shared/utils';
import { type SlashMenuConfig } from '@blocksuite/affine-widget-slash-menu';
import {
  ExportToPdfIcon,
  FileIcon,
  MicrophoneIcon,
  PlayIcon,
} from '@blocksuite/icons/lit';
import type { BlockStdScope } from '@blocksuite/std';
import type { BlockModel } from '@blocksuite/store';

import { addSiblingAttachmentBlocks } from '../utils';
import { AttachmentTooltip, PDFTooltip } from './tooltips';

export const attachmentSlashMenuConfig: SlashMenuConfig = {
  items: [
    {
      name: 'Attachment',
      description: 'Attach a file to document.',
      icon: FileIcon(),
      tooltip: {
        figure: AttachmentTooltip,
        caption: 'Attachment',
      },
      searchAlias: ['file'],
      group: '4_Content & Media@3',
      when: ({ model }) =>
        model.store.schema.flavourSchemaMap.has('affine:attachment'),
      action: ({ std, model }) => {
        (async () => {
          const file = await openSingleFileWith();
          if (!file) return;

          await addSiblingAttachmentBlocks(std, [file], model);
          if (model.text?.length === 0) {
            std.store.deleteBlock(model);
          }
        })().catch(console.error);
      },
    },
    {
      name: 'PDF',
      description: 'Upload a PDF to document.',
      icon: ExportToPdfIcon(),
      tooltip: {
        figure: PDFTooltip,
        caption: 'PDF',
      },
      group: '4_Content & Media@4',
      when: ({ model }) =>
        model.store.schema.flavourSchemaMap.has('affine:attachment'),
      action: ({ std, model }) => {
        (async () => {
          const file = await openSingleFileWith();
          if (!file) return;

          await addSiblingAttachmentBlocks(std, [file], model);
          if (model.text?.length === 0) {
            std.store.deleteBlock(model);
          }
        })().catch(console.error);
      },
    },
    // kamayuq: video and audio, uploaded and shown with a player
    ...(
      [
        [
          'Video',
          'Upload a video and play it in the page.',
          'Videos',
          PlayIcon,
          '@5',
        ],
        [
          'Audio',
          'Upload an audio file and play it in the page.',
          'Audios',
          MicrophoneIcon,
          '@6',
        ],
      ] as const
    ).map(([name, description, accept, icon, order]) => ({
      name,
      description,
      icon: icon(),
      searchAlias: name === 'Video' ? ['movie', 'mp4'] : ['sound', 'mp3'],
      group: `4_Content & Media${order}` as const,
      when: ({ model }: { model: BlockModel }) =>
        model.store.schema.flavourSchemaMap.has('affine:attachment'),
      action: ({ std, model }: { std: BlockStdScope; model: BlockModel }) => {
        (async () => {
          const file = await openSingleFileWith(accept);
          if (!file) return;

          await addSiblingAttachmentBlocks(std, [file], model, 'after', true);
          if (model.text?.length === 0) {
            std.store.deleteBlock(model);
          }
        })().catch(console.error);
      },
    })),
  ],
};
