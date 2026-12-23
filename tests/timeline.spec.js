import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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
  const credit = page.getByRole('link', { name: 'Greg Oyan' });
  await expect(credit).toBeFocused();
  await expect(credit).toHaveAttribute('href', 'https://greg-oyan.github.io/');
});
