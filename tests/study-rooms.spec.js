import { expect, test } from '@playwright/test';
import { connections } from '../src/data/connections.js';
import { dateRanges } from '../src/data/dateRanges.js';
import { guidedPath } from '../src/data/guidedPath.js';
import { traditions } from '../src/data/traditions.js';
import { approveInBundle } from './approve.js';

const rooms = [
  { view: 'web', name: 'Web View', entries: connections, content: (page) => page.locator('.study-card') },
  { view: 'passage', name: 'Passage View', entries: connections },
  { view: 'traditions', name: 'Traditions', entries: traditions, content: (page) => page.getByRole('article') },
  { view: 'dates', name: 'Date Ranges', entries: dateRanges, content: (page) => page.getByRole('article') },
  { view: 'guided', name: 'Guided Path', entries: [guidedPath], content: (page) => page.locator('.study-path-intro') },
];
const hasApproved = ({ entries }) => entries.some(({ status }) => status === 'approved');
const bottomLinks = (page) => page.getByRole('complementary', { name: 'Study views' }).getByRole('link');

async function expectListed(page, names) {
  await expect(page.locator('.event-card')).toHaveCount(42);
  await expect(bottomLinks(page)).toHaveText(names);
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('option', { name: /^Text View/ })).toHaveCount(1);
  for (const { name } of rooms) {
    await expect(page.getByRole('option', { name: new RegExp(`^${name}`) })).toHaveCount(names.includes(name) ? 1 : 0);
  }
  await page.keyboard.press('Escape');
}

test('offers only the study views that have approved content', async ({ page }) => {
  await page.goto('./');
  await expectListed(page, rooms.filter(hasApproved).map(({ name }) => name));
});

for (const room of rooms) {
  test(`offers ${room.name} once one of its records is approved`, async ({ page }) => {
    const record = room.entries.find(({ status }) => status === 'proposed');
    test.skip(!record, 'Every record is already approved');
    await approveInBundle(page, record.id);
    await page.goto('./');
    // Passage View reads the same connections as Web View.
    const expected = rooms.filter((other) => hasApproved(other) || other.entries === room.entries);
    await expectListed(page, expected.map(({ name }) => name));

    await bottomLinks(page).filter({ hasText: room.name }).click();
    await expect(page).toHaveURL((url) => url.searchParams.get('view') === room.view && !url.searchParams.has('preview'));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (room.content) await expect(room.content(page)).toHaveCount(1 + room.entries.filter(({ status }) => status === 'approved').length);
  });
}

test('lists study views in search while previewing proposals', async ({ page }) => {
  await page.goto('./?view=web&preview=proposed');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  for (const { name } of rooms) {
    await expect(page.getByRole('option', { name: new RegExp(`^${name}`) })).toHaveCount(1);
  }
});
