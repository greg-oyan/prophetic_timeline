import assert from 'node:assert/strict';
import test from 'node:test';
import { eras } from '../src/data/timeline.js';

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
