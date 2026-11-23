// ONE measured run of ONE library, in a fresh process. Prints a single JSON line on stdout.
// Usage: node --expose-gc bench/worker.js <yjs|automerge|loro>
import { loadTrace, randomPatches } from './trace.js';

const lib = process.argv[2];
if (typeof globalThis.gc !== 'function') throw new Error('run with node --expose-gc');
const adapter = await import(`./adapters/${lib}.js`);
const { endContent, patches } = loadTrace();

const MiB = 1024 * 1024;
const mem = () => { gc(); gc(); return process.memoryUsage(); };

// 1. Apply the whole trace to an empty document.
// The trace and the library (incl. its WASM module) are loaded BEFORE m0, so memory = growth caused by the document.
const m0 = mem();
let t = performance.now();
let doc = adapter.applyPatches(adapter.create(), patches);
const applyMs = performance.now() - t;
if (adapter.text(doc) !== endContent) throw new Error(`${lib}: final text does not match the trace's endContent`);
const m1 = mem();

// 2. Encode a full snapshot.
t = performance.now();
const bytes = adapter.encode(doc);
const encodeMs = performance.now() - t;
doc = null;

// 3. Offline merge: fork at 50% of the trace; A replays 50%->75%, B makes the same number of
// seeded random edits; then both exchange their changes since the fork.
const half = Math.floor(patches.length / 2);
const threeQ = Math.floor(patches.length * 0.75);
let a = adapter.applyPatches(adapter.create(), patches.slice(0, half));
let b = adapter.fork(a);
const va = adapter.version(a);
const vb = adapter.version(b);
a = adapter.applyPatches(a, patches.slice(half, threeQ));
b = adapter.applyPatches(b, randomPatches(threeQ - half, adapter.text(b).length));

t = performance.now();
const ua = adapter.diffSince(a, va);
const ub = adapter.diffSince(b, vb);
a = adapter.applyUpdate(a, ub);
b = adapter.applyUpdate(b, ua);
const mergeMs = performance.now() - t;
if (adapter.text(a) !== adapter.text(b)) throw new Error(`${lib}: replicas did not converge after merge`);

console.log(JSON.stringify({
  lib,
  ops: patches.length,
  applyMs,
  encodeMs,
  sizeKB: bytes.byteLength / 1024,
  memoryMB: (m1.rss - m0.rss) / MiB,
  mergeMs,
  mergeOpsEachSide: threeQ - half,
  mergeUpdateKB: { aToB: ua.byteLength / 1024, bToA: ub.byteLength / 1024 },
  memoryRaw: { before: m0, after: m1 },
}));
