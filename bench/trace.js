// Loads the editing trace and flattens it to a list of [pos, delCount, insText] patches.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const TRACE_PATH = new URL('../traces/automerge-paper.json.gz', import.meta.url);

export function loadTrace() {
  const t = JSON.parse(gunzipSync(readFileSync(TRACE_PATH)));
  const patches = t.txns.flatMap((txn) => txn.patches);
  return { startContent: t.startContent, endContent: t.endContent, patches };
}

// Deterministic PRNG (mulberry32) so replica B's edits are identical on every run and machine.
export function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// `count` single-character edits valid against a document that starts with length `len`:
// 80% inserts of one lowercase letter, 20% deletes of one character.
export function randomPatches(count, len, seed = 42) {
  const r = rng(seed);
  const out = [];
  for (let i = 0; i < count; i++) {
    if (len > 0 && r() < 0.2) {
      out.push([Math.floor(r() * len), 1, '']);
      len -= 1;
    } else {
      out.push([Math.floor(r() * (len + 1)), 0, String.fromCharCode(97 + Math.floor(r() * 26))]);
      len += 1;
    }
  }
  return out;
}
