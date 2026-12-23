import assert from 'node:assert/strict';
import test from 'node:test';
import { eras } from '../src/data/timeline.js';
import { connections, getVisibleConnections, isProposedVisible, linkTypes, threads } from '../src/data/connections.js';
import passages from '../src/data/scripture/passages.json' with { type: 'json' };

test('timeline data preserves the era anchors in order', () => {
  assert.deepEqual(eras.map(({ id }) => id), [
    'era-1', 'era-2', 'era-3', 'era-4', 'era-5', 'era-6', 'era-7', 'era-8',
  ]);
});

test('each era has unique event IDs and each event has complete display data', () => {
  for (const { id, events } of eras) {
    assert.ok(events.length, `${id} has events`);
    assert.equal(new Set(events.map((event) => event.id)).size, events.length);
    for (const event of events) {
      for (const field of ['title', 'date', 'desc', 'scripture']) {
        assert.ok(event[field]?.trim(), `${id}/${event.id} is missing ${field}`);
      }
    }
  }
});

test('candidate connections use unique IDs, existing events and valid study metadata', () => {
  const eventIds = new Set(eras.flatMap(({ events }) => events.map(({ id }) => id)));
  assert.equal(connections.length, 25);
  assert.equal(new Set(connections.map(({ id }) => id)).size, connections.length);
  for (const connection of connections) {
    assert.match(connection.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(eventIds.has(connection.sourceEventId));
    assert.ok(eventIds.has(connection.targetEventId));
    assert.notEqual(connection.sourceEventId, connection.targetEventId);
    assert.ok(linkTypes.includes(connection.linkType));
    assert.ok(connection.threads.length && connection.threads.every((thread) => threads.includes(thread)));
    assert.ok(connection.note.trim());
    assert.ok(['proposed', 'approved'].includes(connection.status), `Invalid status for ${connection.id}`);
  }
});

test('the licensed scripture extract contains exactly the passages referenced by the connections', () => {
  const references = new Set(connections.flatMap(({ sourcePassage, laterPassage }) => [sourcePassage, laterPassage]));
  assert.deepEqual(new Set(Object.keys(passages)), references);
  for (const [reference, { translation, license, sourceUrl, verses }] of Object.entries(passages)) {
    const [, chapter, first, last = first] = reference.match(/^(.+ \d+):(\d+)(?:-(\d+))?$/);
    const expectedRefs = Array.from({ length: Number(last) - Number(first) + 1 }, (_, offset) => `${chapter}:${Number(first) + offset}`);
    assert.equal(translation, 'World English Bible Classic');
    assert.equal(license, 'Public domain');
    assert.equal(sourceUrl, 'https://ebible.org/Scriptures/eng-web_vpl.zip');
    assert.deepEqual(verses.map(({ ref }) => ref), expectedRefs);
    assert.ok(verses.every(({ text }) => text.trim()));
  }
});

test('only approved connections appear unless the proposed preview is enabled', () => {
  const approved = connections.filter(({ status }) => status === 'approved');
  for (const search of ['', '?preview', '?preview=true', '?preview=Proposed', '?other=proposed']) {
    assert.equal(isProposedVisible(search), false);
    assert.deepEqual(getVisibleConnections(search), approved);
  }
  assert.equal(isProposedVisible('?view=web&preview=proposed'), true);
  assert.deepEqual(getVisibleConnections('?preview=proposed'), connections);
});

test('approved and proposed connections coexist without exposing the proposal by default', (t) => {
  const approved = { id: 'approved-test-connection', status: 'approved' };
  const proposed = { id: 'proposed-test-connection', status: 'proposed' };
  const length = connections.length;
  connections.push(approved, proposed);
  t.after(() => connections.splice(length));
  assert.deepEqual(getVisibleConnections('').filter((entry) => entry === approved || entry === proposed), [approved]);
  assert.deepEqual(getVisibleConnections('?preview=proposed').slice(-2), [approved, proposed]);
});
