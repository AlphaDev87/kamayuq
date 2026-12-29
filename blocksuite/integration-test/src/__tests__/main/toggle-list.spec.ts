import { updateBlockType } from '@blocksuite/affine-block-note';
import type { ListBlockModel } from '@blocksuite/affine-model';
import { TextSelection } from '@blocksuite/std';
import { type BlockModel, Text } from '@blocksuite/store';
import { beforeEach, describe, expect, test } from 'vitest';

import {
  canDedentListCommand,
  canIndentListCommand,
  dedentListCommand,
  indentListCommand,
  splitListCommand,
} from '../../../../affine/blocks/list/src/commands/index.js';
import { wait } from '../utils/common.js';
import { addNote } from '../utils/edgeless.js';
import { setupEditor } from '../utils/setup.js';

let note: BlockModel;

beforeEach(async () => {
  const cleanup = await setupEditor('page');
  note = doc.getBlock(addNote(doc))!.model;
  await wait();
  return cleanup;
});

const toggles = () => note.children as ListBlockModel[];

const addToggle = (text: string, collapsed: boolean, parent = note) => {
  const id = doc.addBlock(
    'affine:list',
    { type: 'toggle', text: new Text(text), collapsed },
    parent
  );
  return doc.getBlock(id)!.model as ListBlockModel;
};

const toToggle = async (model: BlockModel) => {
  const { selection, command } = editor.host!.std;
  selection.setGroup('note', [
    selection.create(TextSelection, {
      from: { blockId: model.id, index: 0, length: 0 },
      to: null,
    }),
  ]);
  await wait();
  command.exec(updateBlockType, {
    flavour: 'affine:list',
    props: { type: 'toggle' },
  });
  await wait();
};

const element = (model: BlockModel) =>
  editor.host!.view.getBlock(model.id) as HTMLElement;

describe('toggle list', () => {
  test('a new toggle is closed and Enter adds another one below', async () => {
    await toToggle(note.children[0]);
    const [first] = toggles();
    expect(first.props.type).toBe('toggle');
    expect(first.props.collapsed).toBe(true);

    doc.updateBlock(first, { text: new Text('Item 1') });
    editor.host!.std.command.exec(splitListCommand, {
      blockId: first.id,
      inlineIndex: 6,
    });
    await wait();
    expect(toggles().map(t => [t.props.type, t.props.collapsed])).toEqual([
      ['toggle', true],
      ['toggle', true],
    ]);
    expect(first.children.length).toBe(0);
  });

  test('a block with content stays open when it becomes a toggle', async () => {
    const paragraph = note.children[0];
    doc.addBlock('affine:paragraph', { text: new Text('inside') }, paragraph);
    await wait();
    await toToggle(paragraph);
    expect(toggles()[0].props.collapsed).toBe(false);
    expect(toggles()[0].children.length).toBe(1);
  });

  test('a closed toggle opens when it receives blocks', async () => {
    const first = addToggle('first', true);
    const second = addToggle('second', true);
    const { command } = editor.host!.std;
    await wait();

    command
      .chain()
      .pipe(canIndentListCommand, { blockId: second.id, inlineIndex: 0 })
      .pipe(indentListCommand)
      .run();
    expect(first.children[0].id).toBe(second.id);
    expect(first.props.collapsed).toBe(false);

    const third = addToggle('third', true, first);
    command
      .chain()
      .pipe(canDedentListCommand, { blockId: second.id, inlineIndex: 0 })
      .pipe(dedentListCommand)
      .run();
    expect(second.children[0].id).toBe(third.id);
    expect(second.props.collapsed).toBe(false);
  });

  test('style: arrow color, spacing, alignment and empty hint', async () => {
    const empty = addToggle('empty', true);
    const full = addToggle('full', false);
    const inner = doc.getBlock(
      doc.addBlock('affine:paragraph', { text: new Text('inside') }, full)
    )!.model;
    await wait(300);

    const arrow = (m: BlockModel) =>
      element(m).querySelector('.affine-list-block__toggle')!;
    expect(arrow(empty).classList.contains('has-content')).toBe(false);
    expect(arrow(full).classList.contains('has-content')).toBe(true);

    const title = (m: BlockModel) =>
      element(m).querySelector('rich-text')!.getBoundingClientRect();
    expect(title(full).top - title(empty).top).toBeCloseTo(30, 0);
    expect(title(inner).left).toBeCloseTo(title(full).left, 0);
    expect(
      title(full).left - arrow(full).getBoundingClientRect().left
    ).toBeCloseTo(30, 0);

    const hint = () =>
      element(empty).querySelector<HTMLElement>(
        '[data-testid="toggle-empty"]'
      )!;
    expect(hint().getBoundingClientRect().height).toBe(0);
    doc.updateBlock(empty, { collapsed: false });
    await wait();
    expect(hint().getBoundingClientRect().height).toBeGreaterThan(34);
    hint().click();
    await wait();
    expect(empty.children[0].flavour).toBe('affine:paragraph');
    expect(arrow(empty).classList.contains('has-content')).toBe(true);
  });
});
