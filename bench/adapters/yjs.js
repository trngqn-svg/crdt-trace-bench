// Baseline adapter. Every adapter exports the same functions (see docs/tasks/member-2-adapters.md).
// Functions that may change the document RETURN it, because Automerge documents are immutable.
import * as Y from 'yjs';

export function create() {
  return new Y.Doc();
}

// One transaction per patch [pos, delCount, insText].
export function applyPatches(doc, patches) {
  const text = doc.getText('text');
  for (const [pos, del, ins] of patches) {
    doc.transact(() => {
      if (del > 0) text.delete(pos, del);
      if (ins) text.insert(pos, ins);
    });
  }
  return doc;
}

export function text(doc) {
  return doc.getText('text').toString();
}

// Full snapshot of the document. With the default gc, the content of deleted text is not kept.
export function encode(doc) {
  return Y.encodeStateAsUpdate(doc);
}

// An independent replica of `doc` with its own client id (new Y.Doc picks a random one).
export function fork(doc) {
  const copy = new Y.Doc();
  Y.applyUpdate(copy, Y.encodeStateAsUpdate(doc));
  return copy;
}

export function version(doc) {
  return Y.encodeStateVector(doc);
}

// The changes `doc` made after `since` (a value returned by version()).
export function diffSince(doc, since) {
  return Y.encodeStateAsUpdate(doc, since);
}

export function applyUpdate(doc, bytes) {
  Y.applyUpdate(doc, bytes);
  return doc;
}
