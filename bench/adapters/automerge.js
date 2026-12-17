// Automerge adapter. Same 8 functions as ./yjs.js (spec: docs/tasks/member-2-adapters.md).
// Automerge documents are immutable: every function that changes one returns the new doc.
import * as A from '@automerge/automerge';

// In Automerge 3 a plain string is a collaborative text that A.splice can edit.
export function create() {
  return A.from({ text: '' });
}

// One A.change (= one commit) per patch [pos, delCount, insText].
export function applyPatches(doc, patches) {
  for (const [pos, del, ins] of patches) {
    doc = A.change(doc, (d) => A.splice(d, ['text'], pos, del, ins));
  }
  return doc;
}

export function text(doc) {
  return doc.text;
}

// Full document with its whole change history.
export function encode(doc) {
  return A.save(doc);
}

// clone() generates a new actor id (see implementation.d.ts).
export function fork(doc) {
  return A.clone(doc);
}

export function version(doc) {
  return A.getHeads(doc);
}

export function diffSince(doc, since) {
  return A.saveSince(doc, since);
}

export function applyUpdate(doc, bytes) {
  return A.loadIncremental(doc, bytes);
}
