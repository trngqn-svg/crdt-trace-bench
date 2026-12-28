// npm run measure [-- --runs 7 --libs yjs,automerge,loro]
// npm run measure -- --summarize results/<dir>     (recompute the summary from raw run files only)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { cpus, totalmem, platform, release, arch } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { summarize } from './stats.js';

const BASELINE = 'yjs';
const METRICS = ['applyMs', 'sizeKB', 'memoryMB', 'mergeMs', 'encodeMs'];
const PKG = { yjs: 'yjs', automerge: '@automerge/automerge', loro: 'loro-crdt' };

const { values: args } = parseArgs({
  options: {
    runs: { type: 'string', default: '7' },
    libs: { type: 'string', default: 'yjs,automerge,loro' },
    summarize: { type: 'string' },
  },
});

function libVersion(lib) {
  return JSON.parse(readFileSync(new URL(`../node_modules/${PKG[lib]}/package.json`, import.meta.url))).version;
}

function buildSummary(runs) {
  // Fixed library order, so --summarize (which reads files alphabetically) writes the same summary.json.
  const libs = Object.keys(PKG).filter((lib) => runs.some((r) => r.lib === lib));
  const summary = {};
  for (const lib of libs) {
    summary[lib] = {};
    for (const m of METRICS) summary[lib][m] = summarize(runs.filter((r) => r.lib === lib).map((r) => r[m]));
  }
  // Ratio of each library's median to the baseline's median (e.g. applyMs 0.25 = 4x faster than Yjs).
  if (summary[BASELINE]) {
    for (const lib of libs) {
      for (const m of METRICS) summary[lib][m].vsBaseline = summary[lib][m].median / summary[BASELINE][m].median;
    }
  }
  return summary;
}

function printSummary(summary) {
  const f = (x) => (Math.abs(x) >= 100 ? x.toFixed(0) : x.toFixed(2));
  const rows = Object.entries(summary).map(([lib, s]) => ({
    lib,
    n: s.applyMs.n,
    ...Object.fromEntries(METRICS.map((m) => [
      m,
      `${f(s[m].median)} [${f(s[m].min)}–${f(s[m].max)}]` + (s[m].vsBaseline !== undefined ? ` x${s[m].vsBaseline.toFixed(2)}` : ''),
    ])),
  }));
  console.log(`\nmedian [min–max]  x = median / ${BASELINE} median`);
  console.table(rows);
}

if (args.summarize) {
  const dir = args.summarize;
  const runs = readdirSync(dir).filter((f) => /-run\d+\.json$/.test(f)).map((f) => JSON.parse(readFileSync(join(dir, f))));
  const summary = buildSummary(runs);
  printSummary(summary);
  writeFileSync(join(dir, 'summary.json'), JSON.stringify(summary, null, 2));
  process.exit(0);
}

const runCount = Number(args.runs);
const libs = args.libs.split(',');
for (const lib of libs) if (!PKG[lib]) throw new Error(`unknown lib "${lib}"; expected one of ${Object.keys(PKG)}`);

const outDir = join('results', new Date().toISOString().replace(/[:.]/g, '-'));
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'env.json'), JSON.stringify({
  date: new Date().toISOString(),
  node: process.version,
  os: `${platform()} ${release()} ${arch()}`,
  cpu: cpus()[0]?.model,
  cores: cpus().length,
  totalMemGB: +(totalmem() / 1024 ** 3).toFixed(1),
  libs: Object.fromEntries(libs.map((l) => [l, libVersion(l)])),
  runs: runCount,
}, null, 2));

const runs = [];
const failed = new Set();
// Round-robin (run 1 of every lib, then run 2, ...) so slow drift of the machine hits all libs equally.
for (let i = 1; i <= runCount; i++) {
  for (const lib of libs) {
    if (failed.has(lib)) continue;
    process.stdout.write(`run ${i}/${runCount} ${lib} ... `);
    try {
      const out = execFileSync(process.execPath, ['--expose-gc', 'bench/worker.js', lib], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        maxBuffer: 64 * 1024 * 1024,
      });
      const r = JSON.parse(out.trim().split('\n').pop());
      writeFileSync(join(outDir, `${lib}-run${i}.json`), JSON.stringify(r, null, 2));
      runs.push(r);
      console.log(`apply ${r.applyMs.toFixed(0)} ms`);
    } catch (e) {
      failed.add(lib);
      const msg = (e.stderr || e.message).toString().trim().split('\n').find((l) => /^\w*Error\b/.test(l)) ?? e.message;
      console.log(`FAILED: ${msg}`);
      writeFileSync(join(outDir, `${lib}-error.txt`), (e.stderr || e.message).toString());
    }
  }
}

const summary = buildSummary(runs);
writeFileSync(join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
printSummary(summary);
console.log(`raw output: ${outDir}`);
if (failed.size) {
  console.error(`failed: ${[...failed].join(', ')} (see ${outDir}/*-error.txt)`);
  process.exit(1);
}
