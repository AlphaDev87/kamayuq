import type { DatabaseBlockModel } from '@blocksuite/affine/model';
import { expect, type Page } from '@playwright/test';

import {
  enterPlaygroundRoom,
  undoByKeyboard,
  waitNextFrame,
} from '../utils/actions/index.js';
import { test } from '../utils/playwright.js';

/** A table with a date column and two rows; the language is Spanish. */
async function init(page: Page) {
  await enterPlaygroundRoom(page);
  await page.evaluate(() => {
    document.documentElement.lang = 'es';
    const { doc } = window;
    const { Text } = window.$blocksuite.store;
    const rootId = doc.addBlock('affine:page', { title: new Text() });
    const noteId = doc.addBlock('affine:note', {}, rootId);
    const databaseId = doc.addBlock(
      'affine:database',
      { title: new Text('Agenda') },
      noteId
    );
    for (const text of ['Uno', 'Dos']) {
      doc.addBlock('affine:paragraph', { text: new Text(text) }, databaseId);
    }
    const model = doc.getModelById(databaseId) as DatabaseBlockModel;
    const source =
      new window.$blocksuite.blocks.database.DatabaseBlockDataSource(model);
    source.viewManager.viewAdd('table');
    source.propertyAdd('end', { type: 'date', name: 'Fecha' });
    doc.resetHistory();
  });
  await waitNextFrame(page, 200);
}

const cell = (page: Page, row: number) =>
  page.locator('affine-database-date-cell .date').nth(row);

const open = async (page: Page, row: number) => {
  const container = page
    .locator('dv-table-view-cell-container')
    .filter({ has: page.locator('affine-database-date-cell') })
    .nth(row);
  await container.click();
  // the first click may only select the cell
  if (!(await page.getByTestId('date-edge-start').isVisible())) {
    await container.click();
  }
  await expect(page.getByTestId('date-edge-start')).toBeFocused();
};

const type = async (page: Page, text: string) => {
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type(text);
};

const pick = (page: Page, day: number) =>
  page
    .locator('date-picker button.date-cell:not(.date-cell--not-curr-month)')
    .filter({ hasText: new RegExp(`^\\s*${day}\\s*$`) })
    .click();

test('typing a day, undoing it', async ({ page }) => {
  await init(page);
  await open(page, 0);
  await type(page, '5/12/2026');
  await page.keyboard.press('Enter');
  await expect(cell(page, 0)).toHaveText('05/12/2026');
  await undoByKeyboard(page);
  await expect(cell(page, 0)).toHaveText('');
});

test('a day that does not exist is not saved', async ({ page }) => {
  await init(page);
  await open(page, 0);
  await type(page, '5/12/2026');
  await page.keyboard.press('Tab');
  await page.getByTestId('date-edge-start').focus();
  await type(page, '31/02/2026');
  await page.keyboard.press('Enter');
  await expect(cell(page, 0)).toHaveText('05/12/2026');
});

test('range with time, and the start is next after the end', async ({
  page,
}) => {
  await init(page);
  await open(page, 0);
  await type(page, '25/11/2026');
  await page.keyboard.press('Tab');
  await page.getByTestId('date-toggle-end').click();
  await pick(page, 28);
  await expect(page.locator('date-picker .date-cell--in-range')).toHaveCount(4);
  await pick(page, 24);
  await page.getByTestId('date-toggle-time').click();
  await page.getByTestId('date-time-end').fill('17:00');
  await page.keyboard.press('Escape');
  await expect(cell(page, 0)).toHaveText('24/11/2026 09:00 → 28/11/2026 17:00');
});

test('the format is of the whole column', async ({ page }) => {
  await init(page);
  for (const row of [0, 1]) {
    await open(page, row);
    await type(page, `${row + 5}/12/2025`);
    await page.keyboard.press('Enter');
  }
  await open(page, 0);
  await page.getByTestId('dateFormat').click();
  await page.getByTestId('dateFormat-full').click();
  await expect(cell(page, 1)).toHaveText('6 de diciembre de 2025');
  // the list is closed and Escape still closes the panel
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('date-edge-start')).toBeHidden();
  await expect(cell(page, 0)).toHaveText('5 de diciembre de 2025');
});

test('the panel stays on the screen when it grows', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 620 });
  await init(page);
  await open(page, 1);
  await type(page, '5/12/2026');
  await page.keyboard.press('Tab');
  await page.getByTestId('date-toggle-end').click();
  await page.getByTestId('date-toggle-time').click();
  await expect(page.getByTestId('date-clear')).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId('date-edge-start')).toBeInViewport({
    ratio: 1,
  });
});
