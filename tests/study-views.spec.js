import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { connections, threads } from '../src/data/connections.js';
import { dateRanges } from '../src/data/dateRanges.js';
import { guidedPath } from '../src/data/guidedPath.js';
import passages from '../src/data/scripture/passages.json' with { type: 'json' };
import { traditions } from '../src/data/traditions.js';

const first = connections[0];
const approved = connections.filter(({ status }) => status === 'approved');
const firstProposed = connections.find(({ status }) => status === 'proposed');

test('keeps the Connections Web within keyboard reach after the timeline credit', async ({ page }) => {
  await page.goto('./');
  await page.locator('.event-card').last().focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Greg Oyan' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Web View' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Connections Web', exact: true })).toBeVisible();
});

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

for (const [view, title, empty, previewHeading] of [
  ['traditions', 'Traditions', 'No approved readings yet', traditions[0].passage],
  ['dates', 'Date Ranges', 'No approved date ranges yet', dateRanges[0].title],
  ['guided', 'Guided Path', 'No approved guided path yet', guidedPath.title],
]) {
  test(`${title} hides proposals by default, has explicit preview, and passes axe in both states`, async ({ page }) => {
    await page.goto('./');
    const link = page.getByRole('complementary', { name: 'Study views' }).getByRole('link', { name: title });
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL((url) => url.searchParams.get('view') === view && !url.searchParams.has('preview'));

    await expect(page.getByRole('heading', { name: empty, exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: previewHeading, exact: true })).toHaveCount(0);
    await expectNoSeriousStudyViolations(page);

    await page.getByRole('link', { name: 'Preview proposed material' }).click();
    await expect(page).toHaveURL((url) => url.searchParams.get('view') === view && url.searchParams.get('preview') === 'proposed');
    await expect(page.getByRole('heading', { name: previewHeading, exact: true })).toBeVisible();
    await expect(page.getByText('Preview — pending Greg’s approval')).toBeVisible();
    await expectNoSeriousStudyViolations(page);

    await page.getByRole('link', { name: 'Exit preview' }).click();
    await expect(page.getByRole('heading', { name: empty, exact: true })).toBeVisible();
  });
}

async function expectNoSeriousStudyViolations(page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const serious = violations.filter(({ impact }) => impact === 'serious' || impact === 'critical');
  expect(serious.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
}

test('compares Christian and Jewish interpretations with citations and opens an existing passage pair', async ({ page }) => {
  await page.goto('./?view=traditions&preview=proposed');
  const articles = page.getByRole('article');
  await expect(articles).toHaveCount(traditions.length);
  for (const { passage } of traditions) {
    const article = page.getByRole('article', { name: passage, exact: true });
    await expect(article.getByRole('heading', { name: 'Christian readings', exact: true })).toBeVisible();
    await expect(article.getByRole('heading', { name: 'Jewish readings', exact: true })).toBeVisible();
  }
  const immanuel = page.getByRole('article', { name: 'Isaiah 7:14', exact: true });
  await expect(immanuel.getByRole('link', { name: 'Rashi on Isaiah 7:14' }))
    .toHaveAttribute('href', 'https://www.sefaria.org/Rashi_on_Isaiah.7.14');
  await immanuel.getByRole('link', { name: 'Matthew 1:22–23' }).click();
  await expect(page).toHaveURL((url) =>
    url.searchParams.get('connection') === 'the-immanuel-sign' && url.searchParams.get('preview') === 'proposed');
  await expect(page.getByRole('heading', { name: 'Passage View' })).toBeVisible();
});

test('shows alternative chronology and links to the existing era and event in Text View', async ({ page }) => {
  await page.goto('./?view=dates&preview=proposed');
  await expect(page.getByRole('article')).toHaveCount(dateRanges.length);
  const exodus = page.getByRole('article', { name: 'The Exodus', exact: true });
  await expect(exodus.getByText('Early proposal: c. 1446 BC · Late proposal: c. 1260 BC')).toBeVisible();
  await exodus.getByRole('link', { name: 'Exodus & Wilderness', exact: true }).click();
  await expect(page).toHaveURL(/\?view=text#era-3$/);
  await expect(page.locator('#era-3').getByRole('heading', { name: 'Exodus & Wilderness', exact: true })).toBeInViewport();

  await page.goBack();
  await exodus.getByRole('link', { name: 'The Crossing of the Red Sea', exact: true }).click();
  await expect(page).toHaveURL(/\?view=text#event-13$/);
  await expect(page.locator('#event-13').getByRole('heading', { name: 'The Crossing of the Red Sea', exact: true })).toBeInViewport();
});

test('shows a 20-minute path with timed questions and links to a visible passage pair', async ({ page }) => {
  await page.goto('./?view=guided&preview=proposed');
  await expect(page.getByText('20 minutes total · 5 stops', { exact: true })).toBeVisible();
  const stops = page.getByRole('list', { name: 'Guided path stops' }).locator(':scope > li');
  await expect(stops).toHaveCount(5);
  for (const [index, { title, minutes, questions }] of guidedPath.stops.entries()) {
    const stop = stops.nth(index);
    await expect(stop.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(stop.getByText(`Stop ${index + 1} · ${minutes} minutes`, { exact: true })).toBeVisible();
    await expect(stop.getByRole('list').getByRole('listitem')).toHaveText(questions);
  }
  await stops.first().getByRole('link', { name: 'Read Genesis 12:3 and Acts 3:25' }).click();
  await expect(page).toHaveURL((url) =>
    url.searchParams.get('connection') === 'abraham-blessing' && url.searchParams.get('preview') === 'proposed');
  await expect(page.getByRole('heading', { name: 'Acts 3:25', exact: true })).toBeVisible();
});
