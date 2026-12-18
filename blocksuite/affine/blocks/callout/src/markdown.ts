import {
  CalloutBlockModel,
  ParagraphBlockModel,
} from '@blocksuite/affine-model';
import { focusTextModel } from '@blocksuite/affine-rich-text';
import type { AffineTextAttributes } from '@blocksuite/affine-shared/types';
import { matchModels } from '@blocksuite/affine-shared/utils';
import type { BlockComponent } from '@blocksuite/std';
import { InlineMarkdownExtension } from '@blocksuite/std/inline';

// kamayuq: typing "!> " at the start of a paragraph turns it into a callout
export const CalloutMarkdownExtension =
  InlineMarkdownExtension<AffineTextAttributes>({
    name: 'callout',
    pattern: /^!>\s$/,
    action: ({ inlineEditor, inlineRange }) => {
      if (inlineEditor.yTextString.slice(0, inlineRange.index).includes('\n')) {
        return;
      }
      if (!inlineEditor.rootElement) return;
      const blockComponent =
        inlineEditor.rootElement.closest<BlockComponent>('[data-block-id]');
      if (!blockComponent) return;

      const { model, std, store } = blockComponent;
      if (
        !matchModels(model, [ParagraphBlockModel]) ||
        model.props.type !== 'text'
      ) {
        return;
      }
      const parent = store.getParent(model);
      if (!parent || matchModels(parent, [CalloutBlockModel])) return;
      if (parent.flavour === 'affine:edgeless-text') return;
      const index = parent.children.indexOf(model);

      store.captureSync();
      inlineEditor.deleteText({ index: 0, length: inlineRange.index });
      const calloutId = store.addBlock('affine:callout', {}, parent, index);
      const callout = store.getModelById(calloutId);
      if (!callout) return;
      store.moveBlocks([model], callout);
      focusTextModel(std, model.id);
    },
  });
