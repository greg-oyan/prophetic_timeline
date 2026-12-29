/* global document, window */
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { eras } from '../src/data/timeline.js';

const eraNames = [
  'Creation & The Fall',
  'The Patriarchs',
  'Exodus & Wilderness',
  'Conquest & The Kingdom',
  'Exile & The Prophets',
  'The Life of Christ',
  'Early Church & Destruction',
  'The Second Coming',
];

test('presents the events in timeline order from Creation to New Creation', async ({ page }) => {
  await page.goto('./');
  const cards = page.locator('.event-card');
  await expect(cards.locator('h3')).toHaveText(eras.flatMap(({ events }) => events.map(({ title }) => title)));
  for (const card of [cards.first(), cards.last()]) {
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeInViewport();
    await expect(card).toHaveClass(/\brevealed\b/);
  }
});

test('scrolls the timeline and jumps to an era', async ({ page }) => {
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'The Prophetic Timeline' })).toBeInViewport();
  await expect(page.getByText(/From Creation to the New Creation — an immersive journey/)).toBeVisible();
  await expect(page.getByText('Begin the journey', { exact: false })).toBeVisible();
  await expect(page.locator('.era-section')).toHaveCount(8);
  await expect(page.locator('.event-card')).toHaveCount(42);

  for (const [index, name] of eraNames.entries()) {
    const era = page.locator(`#era-${index + 1}`);
    const heading = era.getByRole('heading', { name, exact: true });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeInViewport();
    await expect(era.locator('.era-header')).toHaveClass(/\brevealed\b/);
    const card = era.locator('.event-card').first();
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeInViewport();
    await expect(card).toHaveClass(/\brevealed\b/);
  }

  const closing = page.locator('.closing');
  await closing.scrollIntoViewIfNeeded();
  await expect(closing.getByText(/Revelation 22:20/)).toBeInViewport();

  const navigation = page.getByRole('navigation');
  const trigger = navigation.getByRole('button', { name: eraNames.at(-1) });
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.locator('.era-dropdown a[href="#era-2"]').click();
  await expect(page).toHaveURL(/#era-2$/);
  await expect(page.locator('#era-2').getByRole('heading', { name: 'The Patriarchs' })).toBeInViewport();
  await expect(navigation.getByRole('button', { name: 'The Patriarchs' })).toHaveAttribute('aria-expanded', 'false');
  expect(errors).toEqual([]);
});

async function expectNoSeriousViolations(page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const serious = violations.filter(({ impact }) => impact === 'serious' || impact === 'critical');
  expect(serious.map(({ id, impact, nodes }) => ({
    id,
    impact,
    targets: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  }))).toEqual([]);
}

test('has no serious or critical accessibility violations', async ({ page }) => {
  await page.goto('./');
  await expectNoSeriousViolations(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#era-1 .event-card').first().scrollIntoViewIfNeeded();
  await page.getByRole('navigation').getByRole('button').click();
  await expectNoSeriousViolations(page);
});

test('uses the named era selector and its links by keyboard', async ({ page }) => {
  await page.goto('./');
  const trigger = page.getByRole('navigation').getByRole('button', { name: 'Creation & The Fall' });
  await expect(trigger).toBeHidden();
  await page.locator('#era-1 .event-card').first().scrollIntoViewIfNeeded();
  await expect(trigger).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');

  const links = page.locator('#era-links').getByRole('link');
  await expect(links).toHaveCount(8);
  for (const [index, name] of eraNames.entries()) {
    await expect(links.nth(index)).toHaveAccessibleName(new RegExp(name));
  }
  await page.keyboard.press('Tab');
  await expect(links.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(links.nth(1)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#era-2$/);
  await expect(page.getByRole('navigation').getByRole('button', { name: 'The Patriarchs' }))
    .toHaveAttribute('aria-expanded', 'false');

  await page.locator('.event-card').last().focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const credit = page.getByRole('link', { name: 'Greg Oyan' });
  await expect(credit).toBeFocused();
  await expect(credit).toHaveAttribute('href', 'https://greg-oyan.github.io/');
});

test('scrolls with arrow keys without moving focus and keeps cards tabbable', async ({ page }) => {
  await page.goto('./');
  const body = page.locator('body');
  const textView = page.getByRole('button', { name: 'Text View' });
  await expect(textView).toBeInViewport();
  await expect(body).toBeFocused();

  await page.keyboard.press('ArrowDown');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(body).toBeFocused();

  await page.keyboard.press('ArrowUp');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(body).toBeFocused();

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(textView).toBeFocused();
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  await expect(page.locator('.event-card').first()).toBeFocused();
});

test('opens and leaves the readable text view with the keyboard', async ({ page }) => {
  await page.goto('./?view=unknown&source=bookmark');
  const textView = page.getByRole('button', { name: 'Text View' });
  await expect(textView).toBeInViewport();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(textView).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\?view=text&source=bookmark$/);

  const main = page.getByRole('main');
  await expect(main.getByRole('region')).toHaveCount(8);
  await expect(main.getByRole('article')).toHaveCount(42);
  await page.keyboard.press('Tab');
  await expect(main.getByRole('button', { name: 'Back to Timeline' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\?source=bookmark$/);
  await expect(main).toHaveAttribute('id', 'timeline-main');
  await expect(page.locator('.event-card')).toHaveCount(42);
  await expect(textView).toBeInViewport();
});

test('opens text view at the top even when the timeline URL has an era fragment', async ({ page }) => {
  await page.goto('./#era-4');
  await page.getByRole('button', { name: 'Text View' }).click();

  await expect(page).toHaveURL(/\?view=text$/);
  await expect(page.getByRole('button', { name: 'Print', exact: true })).toBeInViewport();
  await expect(page.getByRole('button', { name: 'Back to Timeline' })).toBeInViewport();
});

test('direct text view preserves timeline content and is accessible and printable', async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => { document.documentElement.dataset.printInvoked = 'true'; };
  });
  await page.goto('./?view=text');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'The Prophetic Timeline', level: 1 })).toBeInViewport();
  await expect(main.getByRole('region')).toHaveCount(8);
  await expect(main.getByRole('article')).toHaveCount(42);
  for (const era of eras) {
    const section = main.getByRole('region', { name: era.name, exact: true });
    await expect(section).toHaveAttribute('id', era.id);
    await expect(section.locator('header')).toContainText(era.dateRange);
    const content = await section.getByRole('article').evaluateAll((articles) =>
      articles.map((article) => Array.from(article.children, (child) => child.textContent))
    );
    expect(content).toEqual(era.events.map(({ date, title, desc, scripture, prophetic }) =>
      prophetic ? [date, title, desc, scripture, prophetic] : [date, title, desc, scripture]
    ));
  }
  await expectNoSeriousViolations(page);

  const print = main.getByRole('button', { name: 'Print', exact: true });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(print).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-print-invoked', 'true');

  await page.emulateMedia({ media: 'print' });
  await expect(print).toBeHidden();
  await expect(main.getByRole('button', { name: 'Back to Timeline' })).toBeHidden();
  await expect(main).toHaveCSS('color', 'rgb(0, 0, 0)');
  await expect(main.getByRole('article').first()).toHaveCSS('break-inside', 'avoid');
  await expect(main.getByRole('article')).toHaveCount(42);
});

test('states the approved date wording in the footer', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByText('All scripture references from the Bible. Dates are approximate, and many are debated.', { exact: true })).toBeVisible();
});
