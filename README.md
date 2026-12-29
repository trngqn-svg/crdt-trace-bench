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

### Re-run on a second machine

On 2026-12-29 we ran `npm run measure` again on another laptop: Intel Core i5-1155G7, 15.8 GB RAM, Windows 11, Node 22.17.0, on mains power. All 21 runs passed, in about 6.5 minutes. Raw output: [`results/2026-12-29T16-03-32-819Z/`](results/2026-12-29T16-03-32-819Z/). The numbers in `REPORT.md` still come from the reported run above.

Median [min–max] of 7 runs; "×" is the median divided by the Yjs median of the same run.

| Metric | Yjs (baseline) | Loro | Automerge |
|---|---|---|---|
| Apply time (ms) | 1342 [1294–1983] | 921 [861–1032], ×0.69 | 19207 [19045–20774], ×14.3 |
| Encoded size (KB) | 303.7 [282.4–303.7] | 225.1 [225.1–225.1], ×0.74 | 126.2 [126.2–126.2], ×0.42 |
| Memory, RSS growth (MB) | 12.5 [12.1–13.0] | 4.5 [4.0–5.0], ×0.36 | 65.9 [64.7–66.2], ×5.27 |
| Offline merge (ms) | 703 [599–1135] | 729 [574–837], ×1.04 | 6716 [6505–7105], ×9.55 |

- **Same as the reported run:** the order for apply time (Loro, Yjs, Automerge), size and memory, and the median sizes. Yjs and Loro merge times overlap again, so there is still no winner between them.
- **Different:** the apply-time medians of all three libraries, and the memory medians of Yjs and Automerge, fall outside the reported ranges (the merge medians and Loro memory stay inside). Some ratios moved (Loro apply ×0.56 → ×0.69, Automerge merge ×15.9 → ×9.55). RSS growth for Yjs and Automerge is less than half of the reported run. The CPU, RAM and Node version all differ, so we cannot say which one causes this.
- **Yjs size:** two of the seven runs gave 282.4 KB. Yjs picks a random client id per document, and ids below 2^28 are encoded in one byte less each time they appear.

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
