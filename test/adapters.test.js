import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as Y from 'yjs';
import * as A from '@automerge/automerge';
import { LoroDoc } from 'loro-crdt';
import { loadTrace } from '../bench/trace.js';

const patches = loadTrace().patches.slice(0, 2000);

// The same patches applied to a plain JS string: the expected text.
const expected = patches.reduce((s, [pos, del, ins]) => s.slice(0, pos) + ins + s.slice(pos + del), '');

// Each library's own way to load a full snapshot back, and to read its replica id.
const libs = {
  yjs: {
    load: (bytes) => { const d = new Y.Doc(); Y.applyUpdate(d, bytes); return d.getText('text').toString(); },
    id: (doc) => doc.clientID,
  },
  automerge: { load: (bytes) => A.load(bytes).text, id: (doc) => A.getActorId(doc) },
  loro: { load: (bytes) => LoroDoc.fromSnapshot(bytes).getText('text').toString(), id: (doc) => doc.peerIdStr },
};

for (const [name, lib] of Object.entries(libs)) {
  const ad = await import(`../bench/adapters/${name}.js`);

  test(`${name}: applyPatches gives the same text as a plain string`, () => {
    assert.equal(ad.text(ad.applyPatches(ad.create(), patches)), expected);
  });

  test(`${name}: encode is a full snapshot that loads back to the same text`, () => {
    assert.equal(lib.load(ad.encode(ad.applyPatches(ad.create(), patches))), expected);
  });

  test(`${name}: fork has its own id, and both replicas converge with both edits`, () => {
    let a = ad.applyPatches(ad.create(), patches);
    let b = ad.fork(a);
    assert.notEqual(lib.id(a), lib.id(b));
    const va = ad.version(a);
    const vb = ad.version(b);
    a = ad.applyPatches(a, [[0, 0, 'AAA']]);
    b = ad.applyPatches(b, [[expected.length, 0, 'BBB']]);
    const ua = ad.diffSince(a, va);
    const ub = ad.diffSince(b, vb);
    a = ad.applyUpdate(a, ub);
    b = ad.applyUpdate(b, ua);
    assert.equal(ad.text(a), ad.text(b));
    assert.equal(ad.text(a), 'AAA' + expected + 'BBB');
  });
}
