import { expect, test } from '@playwright/test';
import { eras } from '../src/data/timeline.js';

test('loads all seven bookmarked views without opting into proposals', async ({ page }) => {
  for (const [query, title, empty] of [
    ['', 'The Prophetic Timeline'],
    ['text', 'The Prophetic Timeline'],
    ['web', 'Connections Web', 'No approved connections yet'],
    ['passage', 'Passage View', 'No passage pair selected'],
    ['traditions', 'Traditions', 'No approved readings yet'],
    ['dates', 'Date Ranges', 'No approved date ranges yet'],
    ['guided', 'Guided Path', 'No approved guided path yet'],
  ]) {
    await page.goto(query ? `./?view=${query}` : './');
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page.getByText('Preview — pending Greg’s approval')).toHaveCount(0);
    if (empty) await expect(page.getByRole('heading', { name: empty })).toBeVisible();
  }
});

test('jumps to an era by keyboard and reloads a Text View event bookmark', async ({ page }) => {
  const era = eras[1];
  const event = era.events[0];
  await page.goto('./');
  await page.locator('.event-card').first().scrollIntoViewIfNeeded();
  const currentEra = page.locator('.current-era-btn');
  await expect(currentEra).toBeVisible();
  await currentEra.focus();
  await page.keyboard.press('Enter');
  await expect(currentEra).toHaveAttribute('aria-expanded', 'true');
  const eraLink = page.locator(`.era-dropdown a[href="#${era.id}"]`);
  await eraLink.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`#${era.id}$`));
  await expect(page.getByRole('heading', { name: era.name, exact: true })).toBeInViewport();

  await page.goto(`./?view=text#event-${event.id}`);
  await expect(page.getByRole('heading', { name: event.title, exact: true })).toBeInViewport();
  await page.reload();
  await expect(page.getByRole('heading', { name: event.title, exact: true })).toBeInViewport();
});
