import { expect, type Page } from '@playwright/test';

import {
  enterPlaygroundRoom,
  focusRichText,
  initEmptyParagraphState,
  undoByKeyboard,
} from './utils/actions/index.js';
import { test } from './utils/playwright.js';

type Tree = string | [string, Tree[]];

/** Creates the blocks and returns the id of each one by its text. */
async function init(page: Page, blocks: Tree[], collapsed = false) {
  await enterPlaygroundRoom(page);
  const { noteId } = await initEmptyParagraphState(page);
  const ids = await page.evaluate(
    ({ noteId, json, collapsed }) => {
      const { doc } = window;
      const blocks: Tree[] = JSON.parse(json);
      const ids: Record<string, string> = {};
      doc.deleteBlock(doc.getModelById(noteId)!.children[0]);
      const add = (block: Tree, parent: string) => {
        const [text, children] = typeof block === 'string' ? [block] : block;
        const props = { text: new window.$blocksuite.store.Text(text) };
        ids[text] = children
          ? doc.addBlock(
              'affine:list',
              { ...props, type: 'toggle', collapsed },
              parent
            )
          : doc.addBlock('affine:paragraph', props, parent);
        children?.forEach(child => add(child, ids[text]));
      };
      blocks.forEach(block => add(block, noteId));
      doc.resetHistory();
      return ids;
    },
    { noteId, json: JSON.stringify(blocks), collapsed }
  );
  await focusRichText(page);

  const tree = async (): Promise<Tree[]> => {
    const json = await page.evaluate(noteId => {
      type Model = { flavour: string; text?: unknown; children: Model[] };
      const read = (model: Model): Tree =>
        model.flavour === 'affine:list'
          ? [String(model.text), model.children.map(read)]
          : String(model.text);
      return JSON.stringify(
        window.doc
          .getModelById(noteId)!
          .children.map(child => read(child as never))
      );
    }, noteId);
    return JSON.parse(json);
  };
  const box = async (text: string) =>
    (await page.locator(`[data-block-id="${ids[text]}"]`).boundingBox())!;

  /** Drags a block by its handle; `x` and `y` are offsets from the target. */
  const drag = async (
    source: string,
    target: string,
    at: (rect: { width: number; height: number }) => { x: number; y: number }
  ) => {
    const from = await box(source);
    await page.mouse.move(from.x + 40, from.y + 12, { steps: 5 });
    await page.waitForTimeout(100);
    const container = page.locator('.affine-drag-handle-container');
    await container.hover();
    const handle = (await container.boundingBox())!;
    await page.mouse.move(
      handle.x + handle.width / 2,
      handle.y + handle.height / 2,
      { steps: 5 }
    );
    await page.mouse.down();
    const to = await box(target);
    const { x, y } = at(to);
    await page.mouse.move(to.x + x, to.y + y, { steps: 25 });
    await page.waitForTimeout(50);
    await page.mouse.up();
    await page.waitForTimeout(200);
  };
  return { ids, tree, drag };
}

test.describe('drag blocks into and out of a toggle', () => {
  for (const [where, x] of [
    ['the drag handle', -12],
    ['the left margin', 2],
    ['the text', 45],
    ['the middle', 300],
  ] as const) {
    test(`into an empty open toggle, over ${where}`, async ({ page }) => {
      const { tree, drag } = await init(page, ['a', ['T', []], 'b']);
      await drag('b', 'T', ({ height }) => ({ x, y: height - 15 }));
      expect(await tree()).toEqual(['a', ['T', ['b']]]);
      await undoByKeyboard(page);
      expect(await tree()).toEqual(['a', ['T', []], 'b']);

      await drag('a', 'T', ({ height }) => ({ x, y: height - 15 }));
      expect(await tree()).toEqual([['T', ['a']], 'b']);
    });

    test(`into an open toggle with content, over ${where}`, async ({
      page,
    }) => {
      const { tree, drag } = await init(page, ['a', ['T', ['1', '2']], 'b']);
      // lower half of the title: first position
      await drag('b', 'T', () => ({ x, y: 20 }));
      expect(await tree()).toEqual(['a', ['T', ['b', '1', '2']]]);
      // lower half of the last block: last position
      await drag('a', 'T', ({ height }) => ({ x, y: height - 5 }));
      expect(await tree()).toEqual([['T', ['b', '1', '2', 'a']]]);
    });
  }

  test('above the title and after the toggle', async ({ page }) => {
    const { tree, drag } = await init(page, ['a', ['T', ['1']], 'b', 'c']);
    await drag('c', 'T', () => ({ x: 45, y: 4 }));
    expect(await tree()).toEqual(['a', 'c', ['T', ['1']], 'b']);
    await drag('a', 'b', () => ({ x: 45, y: 4 }));
    expect(await tree()).toEqual(['c', ['T', ['1']], 'a', 'b']);
  });

  test('out of the toggle', async ({ page }) => {
    const { tree, drag } = await init(page, ['a', ['T', ['1', '2']], 'b']);
    await drag('1', 'b', ({ height }) => ({ x: 45, y: height - 4 }));
    expect(await tree()).toEqual(['a', ['T', ['2']], 'b', '1']);
    await drag('2', 'a', () => ({ x: 45, y: 4 }));
    expect(await tree()).toEqual(['2', 'a', ['T', []], 'b', '1']);
  });

  test('out of a toggle that is the last block', async ({ page }) => {
    const { tree, drag } = await init(page, ['a', ['T', ['1', '2']]]);
    await drag('1', 'T', ({ height }) => ({ x: 45, y: height + 12 }));
    expect(await tree()).toEqual(['a', ['T', ['2']], '1']);
  });

  test('into nested toggles', async ({ page }) => {
    const { tree, drag } = await init(page, [['T', ['1', ['U', []]]], 'b']);
    await drag('b', 'U', ({ height }) => ({ x: 45, y: height - 15 }));
    expect(await tree()).toEqual([['T', ['1', ['U', ['b']]]]]);
    // a toggle dropped on its own content stays where it was
    await drag('U', 'U', ({ height }) => ({ x: 45, y: height - 5 }));
    expect(await tree()).toEqual([['T', ['1', ['U', ['b']]]]]);
    await drag('T', 'T', ({ height }) => ({ x: 45, y: height - 5 }));
    expect(await tree()).toEqual([['T', ['1', ['U', ['b']]]]]);
  });

  test('straight up and down from the handle, without toggles', async ({
    page,
  }) => {
    const { tree, drag } = await init(page, ['a', 'b', 'c']);
    await drag('c', 'a', () => ({ x: -12, y: 4 }));
    expect(await tree()).toEqual(['c', 'a', 'b']);
    await drag('c', 'a', ({ height }) => ({ x: -12, y: height - 4 }));
    expect(await tree()).toEqual(['a', 'c', 'b']);
    // too far from the text: nothing changes
    await drag('b', 'a', () => ({ x: -95, y: 4 }));
    expect(await tree()).toEqual(['a', 'c', 'b']);
  });

  test('over a closed toggle', async ({ page }) => {
    const { tree, drag } = await init(page, ['a', ['T', ['1']], 'b'], true);
    await drag('a', 'T', ({ height }) => ({ x: 45, y: height - 4 }));
    expect(await tree()).toEqual([['T', ['1']], 'a', 'b']);
    // the right edge opens it
    await drag('b', 'T', ({ width }) => ({ x: width - 3, y: 14 }));
    expect(await tree()).toEqual([['T', ['b', '1']], 'a']);
  });
});
