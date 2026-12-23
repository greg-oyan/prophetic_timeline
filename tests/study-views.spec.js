import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { connections, threads } from '../src/data/connections.js';
import passages from '../src/data/scripture/passages.json' with { type: 'json' };

const first = connections[0];
const approved = connections.filter(({ status }) => status === 'approved');
const firstProposed = connections.find(({ status }) => status === 'proposed');

test('opens the web from the timeline and keeps proposed connections hidden by default', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('complementary', { name: 'Study views' }).getByRole('link', { name: 'Web View' }).click();
  await expect(page).toHaveURL(/\?view=web$/);
  const cards = page.locator('.study-card');
  const arcs = page.locator('.study-arc');
  await expect(cards).toHaveCount(approved.length);
  await expect(arcs).toHaveCount(approved.length);
  if (!approved.length) {
    await expect(page.getByRole('heading', { name: 'No approved connections yet' })).toBeVisible();
    await page.getByRole('link', { name: 'Preview proposed connections' }).click();
  } else {
    await expect(cards.getByText('Approved', { exact: true })).toHaveCount(approved.length);
    await page.goto('./?view=web&preview=proposed');
  }

  await expect(page).toHaveURL(/\?view=web&preview=proposed$/);
  await expect(cards).toHaveCount(connections.length);
  await page.getByRole('link', { name: 'Exit preview' }).click();
  await expect(page).toHaveURL(/\?view=web$/);
  await expect(cards).toHaveCount(approved.length);
});

test('keeps every passage pair and arc on screen while fading other threads', async ({ page }) => {
  await page.goto('./?view=web&preview=proposed');
  const cards = page.locator('.study-card');
  const arcs = page.locator('.study-arc');
  for (const thread of threads) {
    const selector = page.getByRole('button', { name: new RegExp(`^${thread}$`, 'i') });
    await selector.focus();
    await page.keyboard.press('Space');
    await expect(selector).toHaveAttribute('aria-pressed', 'true');

    const highlighted = connections.filter((connection) => connection.threads.includes(thread)).length;
    await expect(page.getByRole('status')).toHaveText(`${highlighted} of ${connections.length} connections highlighted`);
    await expect(cards).toHaveCount(connections.length);
    await expect(arcs).toHaveCount(connections.length);
    await expect(cards.and(page.locator('.faded'))).toHaveCount(connections.length - highlighted);
    await expect(arcs.and(page.locator('.faded'))).toHaveCount(connections.length - highlighted);
    await expect(arcs.and(page.locator('.faded')).first()).toHaveCSS('opacity', '0.21');
  }
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('.study-page .faded')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText(`Showing all ${connections.length} connections`);
});

test('tapping the Passover meal arc opens its pair, not the overlapping arc', async ({ page }, { project }) => {
  test.skip(!project.use.hasTouch, 'Mobile touch regression');
  await page.goto('./?view=web&preview=proposed');
  for (const filter of ['All', 'Covenant']) {
    await page.getByRole('button', { name: filter, exact: true }).click();
    const arc = page.locator('svg').getByRole('link', { name: 'Exodus 12:13-14 to Luke 22:14-20' });
    await arc.locator('.study-arc-line').scrollIntoViewIfNeeded();
    const { x, y } = await arc.locator('.study-arc-line').evaluate((path) => {
      const point = path.getPointAtLength(path.getTotalLength() / 2).matrixTransform(path.getScreenCTM());
      return { x: point.x, y: point.y };
    });
    await page.touchscreen.tap(x, y);
    await expect(page).toHaveURL((url) => (
      url.searchParams.get('view') === 'passage' && url.searchParams.get('connection') === 'passover-table'
    ));
    await page.getByRole('link', { name: 'Web View' }).click();
  }
});

test('opens a graph link by keyboard and shows both extracted passages', async ({ page }) => {
  await page.goto('./?view=web&preview=proposed');
  const arc = page.locator('svg').getByRole('link', { name: `${first.sourcePassage} to ${first.laterPassage}` });
  await arc.focus();
  await expect(arc).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL((url) => (
    url.searchParams.get('view') === 'passage' &&
    url.searchParams.get('connection') === first.id &&
    url.searchParams.get('preview') === 'proposed'
  ));

  const sections = [];
  for (const reference of [first.sourcePassage, first.laterPassage]) {
    const passage = page.getByRole('region', { name: reference, exact: true });
    for (const { ref, text } of passages[reference].verses) {
      await expect(passage.getByLabel(ref, { exact: true })).toHaveText(ref.split(':').at(-1));
      await expect(passage.getByText(text, { exact: false })).toBeVisible();
    }
    await expect(passage.getByRole('link', { name: 'World English Bible Classic' })).toHaveAttribute('href', passages[reference].sourceUrl);
    await expect(passage.getByText(/Public domain/)).toBeVisible();
    sections.push(await passage.boundingBox());
  }
  const [source, later] = sections;
  if (page.viewportSize().width > 640) {
    expect(later.x).toBeGreaterThan(source.x + source.width);
    expect(later.y).toBe(source.y);
  } else {
    expect(later.y).toBeGreaterThan(source.y + source.height);
  }
  await expect(page.getByText(first.status === 'approved' ? 'Approved' : 'Proposed — pending approval', { exact: true })).toBeVisible();
  await expect(page.getByText(first.note, { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Next pair' }).click();
  await expect(page.getByRole('heading', { name: connections[1].sourcePassage })).toBeVisible();
  await page.getByRole('link', { name: 'Previous pair' }).click();
  await expect(page.getByRole('heading', { name: first.sourcePassage })).toBeVisible();
  await page.getByRole('link', { name: 'Web View' }).click();
  await expect(page).toHaveURL(/\?view=web&preview=proposed$/);
  await page.getByRole('link', { name: 'Timeline', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'The Prophetic Timeline', level: 1 })).toBeInViewport();
});

test('handles unselected, unknown, and hidden passage pairs without showing proposed text', async ({ page }) => {
  for (const [query, heading] of [
    ['', 'No passage pair selected'],
    ['&connection=does-not-exist&preview=proposed', 'Connection not found'],
    ...(firstProposed ? [[`&connection=${firstProposed.id}`, 'Connection not found']] : []),
  ]) {
    await page.goto(`./?view=passage${query}`);
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
    await expect(page.locator('blockquote')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Browse visible connections' })).toBeVisible();
  }
});

test('study views have no serious or critical accessibility violations', async ({ page }) => {
  for (const query of [
    'view=web',
    'view=web&preview=proposed',
    `view=passage&connection=${first.id}&preview=proposed`,
  ]) {
    await page.goto(`./?${query}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    if (query === 'view=web&preview=proposed') {
      await page.getByRole('button', { name: 'Temple' }).click();
    }
    const { violations } = await new AxeBuilder({ page }).analyze();
    const serious = violations.filter(({ impact }) => impact === 'serious' || impact === 'critical');
    expect(serious.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  }
});
