// Loro adapter. Same 8 functions as ./yjs.js (spec: docs/tasks/member-2-adapters.md).
import { LoroDoc } from 'loro-crdt';

export function create() {
  return new LoroDoc();
}

// One commit per patch [pos, delCount, insText]: Loro groups uncommitted ops into one transaction.
export function applyPatches(doc, patches) {
  const text = doc.getText('text');
  for (const [pos, del, ins] of patches) {
    if (del > 0) text.delete(pos, del);
    if (ins) text.insert(pos, ins);
    doc.commit();
  }
  return doc;
}

export function text(doc) {
  return doc.getText('text').toString();
}

// Full snapshot, history included (not 'shallow-snapshot').
export function encode(doc) {
  return doc.export({ mode: 'snapshot' });
}

// fork() gives the copy a different peer id.
export function fork(doc) {
  return doc.fork();
}

export function version(doc) {
  return doc.oplogVersion();
}

export function diffSince(doc, since) {
  return doc.export({ mode: 'update', from: since });
}

export function applyUpdate(doc, bytes) {
  doc.import(bytes);
  return doc;
}
