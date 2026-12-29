/* global document, window */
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

test('an explicit era anchor takes precedence over the event query bookmark', async ({ page }) => {
  const event = eras.at(-1).events.at(-1);
  const era = eras[1];

  await page.goto(`./?event=${event.id}`);
  const card = page.locator(`#event-${event.id}`);
  await expect(card).toHaveAttribute('data-linked', 'true');
  await expect(card.getByRole('heading')).toBeInViewport();

  await page.locator('.current-era-btn').click();
  await page.locator(`.era-dropdown a[href="#${era.id}"]`).click();
  await expect(page).toHaveURL(new RegExp(`#${era.id}$`));
  const heading = page.getByRole('heading', { name: era.name, exact: true });
  await expect(heading).toBeInViewport();
  await expect(card).toHaveAttribute('data-linked', 'false');

  await page.reload();
  await expect(heading).toBeInViewport();
  await expect(card).toHaveAttribute('data-linked', 'false');
});

async function holdFonts(page) {
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  await page.route('https://fonts.gstatic.com/**', async (route) => {
    await held;
    await route.continue();
  });
  return async () => {
    expect(await page.evaluate(() => document.fonts.status)).toBe('loading');
    // Scroll anchoring sometimes hides the shift, and not every browser has it.
    await page.addStyleTag({ content: '* { overflow-anchor: none !important; }' });
    release();
    await page.evaluate(() => document.fonts.ready);
  };
}

test('keeps a linked event in view when web fonts arrive after the jump', async ({ page }) => {
  const releaseFonts = await holdFonts(page);
  await page.goto('./?event=42', { waitUntil: 'domcontentloaded' });
  const heading = page.locator('#event-42').getByRole('heading');
  await expect(heading).toBeInViewport();
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const fallbackHeight = await height();

  await releaseFonts();
  expect(await height()).not.toBe(fallbackHeight);
  await expect(heading).toBeInViewport({ ratio: 1 });
});

test('keeps a search result chosen by keyboard in view when web fonts arrive late', async ({ page }) => {
  const event = eras.at(-1).events.at(-1);
  const releaseFonts = await holdFonts(page);
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill(event.title);
  await page.keyboard.press('Enter');
  const heading = page.locator(`#event-${event.id}`).getByRole('heading');
  await expect(heading).toBeInViewport();

  await releaseFonts();
  await expect(heading).toBeInViewport({ ratio: 1 });
});

test('does not jump back after a scrollbar drag when web fonts arrive late', async ({ page }) => {
  const releaseFonts = await holdFonts(page);
  await page.goto('./?event=42', { waitUntil: 'domcontentloaded' });
  const heading = page.locator('#event-42').getByRole('heading');
  await expect(heading).toBeInViewport();
  // Like a scrollbar drag, this scrolls without any wheel, touch, pointer or key event.
  await page.evaluate(() => new Promise((resolve) => {
    window.addEventListener('scroll', resolve, { once: true });
    window.scrollTo({ top: window.scrollY / 2, behavior: 'instant' });
  }));

  await releaseFonts();
  await expect(heading).not.toBeInViewport();
});
