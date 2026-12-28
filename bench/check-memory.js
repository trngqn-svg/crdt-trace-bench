// Does the memory metric (RSS growth) see WebAssembly memory, and does heapUsed miss it?
// Usage: node --expose-gc bench/check-memory.js
import { platform, release, arch } from 'node:os';

if (typeof globalThis.gc !== 'function') throw new Error('run with node --expose-gc');

const MiB = 1024 * 1024;
const FIELDS = ['rss', 'heapUsed', 'external', 'arrayBuffers'];
const PAGE = 64 * 1024; // size of one WebAssembly page
const PAGES = 1600; // 1600 x 64 KiB = 100 MiB
const mem = () => { gc(); gc(); return process.memoryUsage(); };

// Growth in MiB of every field while the value returned by allocate() is still alive.
function growth(allocate) {
  const before = mem();
  const kept = allocate();
  const after = mem();
  if (!kept) throw new Error('allocation was lost'); // also keeps `kept` reachable during mem()
  return Object.fromEntries(FIELDS.map((f) => [f, +((after[f] - before[f]) / MiB).toFixed(1)]));
}

const rows = {
  'nothing (noise)': growth(() => true),
  'WASM memory, 100 MiB, reserved only': growth(() => new WebAssembly.Memory({ initial: PAGES })),
  'WASM memory, 100 MiB, every page written': growth(() => {
    const wasm = new WebAssembly.Memory({ initial: PAGES });
    const bytes = new Uint8Array(wasm.buffer);
    // The OS commits 4 KiB pages, so touch every 4 KiB, not only one byte per 64 KiB WASM page.
    for (let i = 0; i < bytes.length; i += 4096) bytes[i] = 1;
    return wasm;
  }),
  'WASM memory, 100 MiB, 1 byte per 64 KiB': growth(() => {
    const wasm = new WebAssembly.Memory({ initial: PAGES });
    const bytes = new Uint8Array(wasm.buffer);
    for (let i = 0; i < PAGES; i++) bytes[i * PAGE] = 1;
    return wasm;
  }),
  'JS array, 100 MiB of doubles': growth(() => new Array((PAGES * PAGE) / 8).fill(1.5)),
};

console.log(`node ${process.version}, ${platform()} ${release()} ${arch()}`);
console.log('Growth in MiB of each process.memoryUsage() field:');
console.table(rows);
