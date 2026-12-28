# crdt-trace-bench

Replays a real editing trace (automerge-paper, 259,778 single-edit operations) in **Yjs (baseline)**, **Automerge** and **Loro**, and measures apply time (ms), encoded size (KB), memory (MB) and the time to merge two replicas that edited offline (ms).

Question, method and results: [`REPORT.md`](REPORT.md).

## From a fresh clone to the numbers

Requirements: **Node.js 22 or newer** (tested on 22.17.0, see `.nvmrc`; the reported run used 24.9.0, see its `env.json`) and git. No API key, no network access needed after `npm ci`.

```bash
git clone https://github.com/trngqn-svg/crdt-trace-bench.git
cd crdt-trace-bench
npm ci                 # installs the exact versions in package-lock.json
npm test               # quick self-check (a few seconds)
npm run measure        # 7 runs x 3 libraries, each run in a fresh Node process
```

`npm run measure` prints a table of `median [min–max]` per library and metric, plus `xN` = the library's median divided by the Yjs median. It writes everything under `results/<timestamp>/`:

| File | Content |
|---|---|
| `env.json` | Node version, OS, CPU, RAM, library versions, number of runs |
| `<lib>-run<i>.json` | Raw output of one run |
| `summary.json` | Median, min, max and ratio to Yjs, computed from the run files |
| `<lib>-error.txt` | Only if a library failed (the measurement then exits with code 1) |

Expected duration: about **7.5 minutes** for the default 7 runs (measured: 7 min 15 s on an Intel Core i7-10750H laptop, 8 GB RAM, Windows 11, Node 24.9.0, on mains power). Most of it is Automerge, about 23 s of apply time per run.

The reported run is [`results/2026-12-28T09-24-16-523Z/`](results/2026-12-28T09-24-16-523Z/).

### How stable the numbers are

Two consecutive `--runs 3` checks on that laptop gave median `applyMs` values 6.8% (Yjs), 0.9% (Automerge) and 2.9% (Loro) apart, below our 15% limit.

Yjs `mergeMs` is much noisier: 342–828 ms in the reported run, and its median moved from 420 to 611 ms between the two checks. We have not found the cause (the order of the two client ids makes no difference). The Yjs and Loro ranges overlap, so do not read a winner between those two from `mergeMs`.

### Options

```bash
npm run measure -- --runs 5 --libs yjs,loro            # fewer runs / a subset of libraries
npm run measure -- --summarize results/<timestamp>      # recompute summary.json from the raw run files only
```

For stable numbers: plug the laptop in, close other heavy applications, and don't use the machine during the run.

## What one run does (`bench/worker.js`)

1. **Apply**: replay all 259,778 patches into an empty document, one transaction per patch. Then check that the text equals the trace's expected final text (the run fails otherwise).
2. **Memory**: RSS growth of the process across step 1, measured after forced GC. RSS is used because Automerge and Loro keep their data in WebAssembly memory, which `heapUsed` does not count. `node --expose-gc bench/check-memory.js` demonstrates this (saved output: [`results/checks/memory-check.txt`](results/checks/memory-check.txt)). RSS is an approximation: it also contains fragmentation and heap space that V8 keeps after GC, and WASM memory never shrinks, so it is closer to a peak than to the memory in use.
3. **Encode**: size of a full snapshot of the document.
4. **Merge**: build a document from the first 50% of the trace and fork it. Replica A replays the trace from 50% to 75%. Replica B makes the same number of single-character edits from a fixed random seed. The time measured is for both replicas to export their changes since the fork and import the other's. The run fails if the two texts differ afterwards.

Every library runs with its default options.

## Layout

```
bench/run.js            measure command: runs the workers, writes results/, prints the summary
bench/worker.js         one run of one library (fresh process)
bench/adapters/*.js     the same 8 functions for Yjs, Automerge and Loro
bench/check-memory.js   shows that RSS counts WebAssembly memory and heapUsed does not
bench/trace.js          trace loader and seeded random edits
bench/stats.js          median / min / max
traces/                 the editing trace (see traces/README.md for source and licence)
results/                raw output of every reported run
docs/tasks/             how the work is split in the team
```
