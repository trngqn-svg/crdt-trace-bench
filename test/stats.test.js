import { test } from 'node:test';
import assert from 'node:assert/strict';
import { median, summarize } from '../bench/stats.js';
import { randomPatches } from '../bench/trace.js';

test('median of odd and even lists', () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test('summarize gives min, max, n', () => {
  assert.deepEqual(summarize([5, 1, 9]), { median: 5, min: 1, max: 9, n: 3 });
});

test('randomPatches is deterministic and stays inside the document', () => {
  const a = randomPatches(1000, 10);
  assert.deepEqual(a, randomPatches(1000, 10));
  let len = 10;
  for (const [pos, del, ins] of a) {
    assert.ok(pos >= 0 && pos + del <= len);
    len += ins.length - del;
  }
});
