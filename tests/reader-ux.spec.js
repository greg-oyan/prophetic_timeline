/* global window */
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { connections } from '../src/data/connections.js';
import { eras } from '../src/data/timeline.js';

test('uses the skip link, keyboard search, event permalink and shortcuts without a pointer', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Control+k');
  const search = page.getByRole('combobox');
  await expect(search).toBeFocused();
  await page.keyboard.type('genesis 22');
  await expect(page.getByRole('option', { name: /Isaac/ }).first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Control+k');
  await page.keyboard.type('new heavn new earth');
  await page.keyboard.press('Enter');
  const card = page.locator('#event-42');
  await expect(page).toHaveURL(/#event-42$/);
  await expect(card).toBeFocused();
  await expect(card).toHaveAttribute('data-linked', 'true');
  await expect(card).toBeInViewport();
  await page.keyboard.press('?');
  await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(card).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(card.getByRole('button', { name: `Copy link to ${eras.at(-1).events.at(-1).title}` })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(card.getByText('Link copied', { exact: true })).toHaveAttribute('aria-live', 'polite');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
  await page.reload();
  await expect(card).toHaveAttribute('data-linked', 'true');
  await expect(card.getByRole('heading')).toBeInViewport();
});

test('keeps one search icon in the header and keyboard hints off small or touch screens', async ({ page, isMobile }) => {
  for (const path of ['./', './?view=text', './?view=web']) {
    await page.goto(path);
    const search = page.getByRole('button', { name: 'Search', exact: true });
    await expect(search).toHaveCount(1);
    await expect(search).toHaveAttribute('title', /Ctrl\+K/);
    await expect(page.getByRole('button', { name: /^Shortcuts/ })).toHaveCount(0);
    await expect(page.locator('kbd:visible')).toHaveCount(0);
  }

  const help = page.getByRole('button', { name: 'Keyboard shortcuts' });
  const hintsShown = async (shown) => {
    await expect(help).toBeVisible({ visible: shown });
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByRole('option', { name: /^Keyboard shortcuts/ })).toHaveCount(shown ? 1 : 0);
    await expect(page.locator('kbd:visible').first()).toBeVisible({ visible: shown });
    await page.keyboard.press('Escape');
  };
  await page.goto('./');
  await hintsShown(!isMobile);
  await page.setViewportSize({ width: 390, height: 844 });
  await hintsShown(false);
  await page.setViewportSize({ width: 1024, height: 768 });
  await hintsShown(!isMobile);

  if (!isMobile) {
    await help.click();
    await expect(page.getByRole('dialog', { name: 'Keyboard shortcuts' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(help).toBeFocused();
  }
});

test('keeps a valid search selection when the window narrows while search is open', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('option', { selected: true })).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('scrubs all 42 events, zooms the active era, and leaves browser scrolling intact', async ({ page }) => {
  await page.goto('./');
  const overview = page.locator('.hero').getByRole('button', { name: 'Overview' });
  await expect(overview).toBeInViewport();
  await overview.click();
  const dialog = page.getByRole('dialog', { name: 'Timeline overview' });
  const track = dialog.getByRole('slider', { name: 'Scrub timeline events' });
  await expect(dialog.locator('.minimap-era')).toHaveCount(8);
  await expect(dialog.locator('.minimap-event')).toHaveCount(42);
  const box = await track.boundingBox();
  await page.mouse.move(box.x + 10, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 6, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(track).toHaveAttribute('aria-valuetext', eras.at(-1).events.at(-1).title);
  await expect(dialog.locator('.minimap-event[data-in-view="true"]')).not.toHaveCount(0);
  const zoom = dialog.getByRole('button', { name: 'Zoom to current era' });
  await zoom.click();
  await expect(zoom).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.locator('.minimap-event')).toHaveCount(eras.at(-1).events.length);
  await track.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(track).toHaveAttribute('aria-valuetext', eras.at(-1).events.at(-2).title);
  await page.keyboard.press('Escape');
  await expect(overview).toBeFocused();
  await expect(page.getByText('Event 41 / 42')).toBeInViewport();
  await expect(page.getByRole('progressbar', { name: 'Reading progress' })).not.toHaveAttribute('aria-valuenow', '0');
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, -300);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(before);
});

test('committing a minimap jump moves focus to the event instead of returning to the hero', async ({ page }) => {
  await page.goto('./');
  const overview = page.locator('.hero').getByRole('button', { name: 'Overview' });
  const dialog = page.getByRole('dialog', { name: 'Timeline overview' });
  const track = dialog.getByRole('slider', { name: 'Scrub timeline events' });
  const lastEvent = eras.at(-1).events.at(-1);

  await overview.focus();
  await page.keyboard.press('Enter');
  await track.focus();
  await page.keyboard.press('End');
  await expect(track).toHaveAttribute('aria-valuetext', lastEvent.title);
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
  const card = page.locator(`#event-${lastEvent.id}`);
  await expect(card).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(card.getByRole('button', { name: `Copy link to ${lastEvent.title}` })).toBeFocused();
  await expect(card.getByRole('heading')).toBeInViewport();

  await page.locator('.reader-hud').getByRole('button', { name: 'Overview' }).click();
  await track.focus();
  await page.keyboard.press('Home');
  await dialog.getByRole('button', { name: 'Jump to selected event' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('#event-1')).toBeFocused();
});

test('offers visible search across views, no-match recovery and a clipboard error fallback', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('permission denied')) },
    });
  });
  await page.goto('./');
  await page.getByRole('button', { name: /^Search/ }).click();
  const search = page.getByRole('combobox');
  await search.fill('zzzz-not-a-result');
  await expect(page.getByText('No matching events')).toBeVisible();
  await page.getByRole('button', { name: 'Reset search' }).click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await search.fill('txt view');
  await page.getByRole('option', { name: /^Text View/ }).click();
  await expect(page).toHaveURL(/\?view=text$/);
  await page.getByRole('button', { name: 'Copy view link' }).click();
  await expect(page.getByText(/Could not copy automatically/)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Permalink' })).toHaveValue(page.url());
});

test('loads linked events in both readers and gates contextual references', async ({ page }) => {
  const proposed = connections.find(({ status }) => status === 'proposed');
  const target = `#event-${proposed.targetEventId}`;
  for (const [view, query] of [['', `?event=${proposed.targetEventId}`], ['text', `?view=text${target}`]]) {
    await page.goto(`./${query}`);
    const event = page.locator(target);
    await expect(event.getByRole('heading')).toBeInViewport();
    await expect(event).toHaveAttribute('data-linked', 'true');
    const tools = view ? event.locator('xpath=following-sibling::div[1]') : event;
    await expect(tools.getByText('Referenced by', { exact: true })).toHaveCount(0);
    await expect(page.getByText(proposed.note, { exact: true })).toHaveCount(0);
  }
  await page.goto(`./?preview=proposed${target}`);
  const card = page.locator(target);
  await card.getByText('Referenced by', { exact: true }).click();
  await expect(card.getByText(proposed.note, { exact: true })).toBeVisible();
  await card.locator(`a[href$="#event-${proposed.sourceEventId}"]`).click();
  await expect(page.locator(`#event-${proposed.sourceEventId}`)).toHaveAttribute('data-linked', 'true');
});

test('disables motion, prints both readers, and has clean accessible chrome', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#event-12');
  const main = page.getByRole('main');
  const target = page.locator('#event-12');
  await expect(target.getByRole('heading')).toBeInViewport();
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  await expect(target).toHaveCSS('transition-duration', '0s');
  await expect(target.locator('xpath=ancestor::section').locator('.layer')).toHaveCSS('transform', 'none');
  const assertAxe = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.filter(({ impact, id }) => ['critical', 'serious'].includes(impact) || ['landmark-one-main', 'region'].includes(id))
      .map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  };
  await assertAxe();
  await page.keyboard.press('Meta+k');
  await expect(page.getByRole('combobox')).toBeFocused();
  await assertAxe();
  await page.keyboard.press('Escape');
  await page.emulateMedia({ media: 'print' });
  await expect(main.getByRole('heading', { level: 3 })).toHaveCount(42);
  await expect(target).toHaveCSS('break-inside', 'avoid');
  await expect(target.getByRole('heading')).toHaveCSS('color', 'rgb(0, 0, 0)');
  await expect(page.getByRole('progressbar')).toBeHidden();
  await expect(main.getByRole('button', { name: 'Copy view link' })).toBeHidden();
  await page.goto('./?view=text#event-12');
  await expect(main.getByRole('article')).toHaveCount(42);
  await expect(target).toHaveCSS('break-inside', 'avoid');
  await expect(page.getByRole('button', { name: 'Print', exact: true })).toBeHidden();
});

test('keeps the event counter, minimap and era zoom on the chosen event on tall screens', async ({ page }) => {
  await page.setViewportSize({ width: page.viewportSize().width, height: 1400 });
  await page.goto('./#event-1');
  await expect(page.locator('.reader-hud span')).toHaveText('Event 1 / 42');
  await page.locator('.hero').getByRole('button', { name: 'Overview' }).evaluate((button) => button.click());
  const dialog = page.getByRole('dialog', { name: 'Timeline overview' });
  const track = dialog.getByRole('slider');
  await track.focus();
  for (const event of eras[0].events.slice(1)) {
    await page.keyboard.press('ArrowRight');
    await expect(track).toHaveAttribute('aria-valuetext', event.title);
  }
  await dialog.getByRole('button', { name: 'Zoom to current era' }).click();
  await expect(dialog.locator('.minimap-caption')).toContainText(eras[0].name);
  await expect(track).toHaveAttribute('aria-valuetext', eras[0].events.at(-1).title);
  await page.keyboard.press('Escape');
  await page.goto('./?last#event-42');
  await expect(page.getByText('Event 42 / 42')).toBeInViewport();
});

test('selects the finale in the overview after scrolling to the bottom on a tall screen', async ({ page }) => {
  await page.setViewportSize({ width: page.viewportSize().width, height: 1400 });
  await page.goto('./');
  await page.keyboard.press('Control+End');
  await expect(page.getByRole('progressbar', { name: 'Reading progress' })).toHaveAttribute('aria-valuenow', '100');
  await expect(page.getByText('Event 42 / 42')).toBeInViewport();
  await page.locator('.reader-hud').getByRole('button', { name: 'Overview' }).click();
  const track = page.getByRole('dialog', { name: 'Timeline overview' }).getByRole('slider');
  await expect(track).toHaveAttribute('aria-valuetext', eras.at(-1).events.at(-1).title);
});

test('keeps typed search text when a selection drag ends on the backdrop', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: /^Search/ }).click();
  const search = page.getByRole('combobox');
  await search.fill('exodus');
  const box = await search.boundingBox();
  await page.mouse.move(box.x + 60, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(2, box.y + box.height / 2, { steps: 4 });
  await page.mouse.up();
  await expect(search).toHaveValue('exodus');
  await page.mouse.click(2, 2);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('accepts search typing immediately and survives a failed references download', async ({ page }) => {
  await page.route(/\/assets\/(SearchPanel|EventReferences).*\.js$/, (route) => route.abort());
  const target = `#event-${connections.find(({ status }) => status === 'proposed').targetEventId}`;
  await page.goto(`./?preview=proposed${target}`);
  await expect(page.locator(target).getByRole('heading')).toBeInViewport();
  await page.keyboard.press('Control+k');
  await page.keyboard.type('exodus');
  await expect(page.getByRole('combobox')).toHaveValue('exodus');
  await page.keyboard.press('Escape');
  await page.locator(target).getByText('Referenced by', { exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Could not load references.');
  await expect(page.locator('.event-card')).toHaveCount(42);
});
