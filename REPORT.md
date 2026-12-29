Repository: https://github.com/trngqn-svg/crdt-trace-bench

# Replacing Yjs with Loro or Automerge on a real editing trace

Team 23120292-23120337-23120343 · CSC13114, topic C2

**Answer in short.** On our laptop, Loro replayed the trace in 819 ms [796–878] against 1465 ms [1410–1596] for Yjs, about 0.56 times the time. On a second laptop the ratio was ×0.69. Automerge needed 22994 ms [22653–25047], about 15.7 times the time, but wrote the smallest document (126 KB against 304 KB). The price is the most memory (157 MB) and the slowest offline merge (5.8 s). For an editor where people type, Yjs is already fast enough, so apply time alone is not a reason to leave it.

## 1. Question

When replacing Yjs (baseline) with Loro or Automerge to replay the same real-world editing trace (automerge-paper, ~260k operations), how much does apply time (ms) change, and what does it cost in encoded document size (KB), memory (MB), and the time to merge two replicas that edited offline concurrently (ms)?

A CRDT is a data type whose copies can be edited separately and then merged to the same result without a central server deciding the order.

## 2. Setup

- **Machine:** Intel Core i7-10750H, 12 logical cores, 7.8 GB usable RAM, Windows 11 (10.0.26300), Node.js 24.9.0 [S9].
- **Libraries:** yjs 13.6.33, @automerge/automerge 3.5.0, loro-crdt 1.18.0 [S1–S3], called through their documented functions [S8].
- **Data:** the automerge-paper trace: 259,778 operations, each inserting or deleting one ASCII character, recorded while a real paper was written [S4]. The final text has 104,852 characters.
- **Command:** `npm ci`, then `npm run measure` (7 runs per library, about 7.5 minutes).

Each run measures four things:

1. **Apply:** time to replay all operations into an empty document, one transaction per operation.
2. **Memory:** growth of the process's resident memory (RSS) during step 1, after forced garbage collection.
3. **Size:** bytes of a full snapshot of the document.
4. **Merge:** copy the document at 50% of the trace. Replica A replays the next 64,944 operations; replica B makes 64,944 random one-character edits. We time both sides exporting their changes and importing the other's.

## 3. Baseline and change; what was held fixed

The baseline is Yjs. The change is the library: Loro, or Automerge. These were the same for all three:

- the trace, the machine, the Node.js version and the measuring code (`bench/worker.js`);
- one transaction per operation, with no batching for any library;
- each library's default options;
- a new Node.js process for every run, with the libraries taking turns (Yjs, Automerge, Loro, Yjs, …);
- the random edits of replica B (seed 42);
- the correctness checks: the final text must equal the trace's expected text, and both replicas must hold the same text after merging. All 21 runs passed.

## 4. Results

Median [min–max] of n = 7 runs. "×" is the median divided by the Yjs median. Source: [`results/2026-12-28T09-24-16-523Z/summary.json`](results/2026-12-28T09-24-16-523Z/summary.json); the raw runs are in the same folder.

| Metric (lower is better) | Yjs (baseline) | Loro | Automerge |
|---|---|---|---|
| Apply time (ms) | 1465 [1410–1596] | **819 [796–878]**, ×0.56 | 22994 [22653–25047], ×15.7 |
| Encoded size (KB) | 303.7 [303.7–303.7] | 225.1 [225.1–225.1], ×0.74 | **126.2 [126.2–126.2]**, ×0.42 |
| Memory, RSS growth (MB) | 32.5 [30.4–33.1] | **4.9 [4.4–5.2]**, ×0.15 | 157.2 [153.8–164.7], ×4.84 |
| Offline merge (ms) | 364 [342–828] | 639 [537–745], ×1.75 | 5809 [5607–7090], ×15.9 |

**Apply time.** The three ranges do not overlap, so the order Loro, Yjs, Automerge is clear on this machine. Divided by 259,778 operations, the medians are about 3 µs (Loro), 6 µs (Yjs) and 89 µs (Automerge) per edit. These are averages; we did not time single edits.

**Size.** Automerge and Loro are smaller even though their snapshots contain the full editing history [S5, S6], while Yjs by default drops the content of deleted text [S7]. The comparison is therefore not like for like, but the difference favours Yjs and cannot explain its larger file.

**Memory.** Automerge uses the most. The gap between Loro and Yjs is less certain than ×0.15 suggests. RSS also counts memory that Node.js holds but no longer uses. In the raw runs, JavaScript heap in use plus WebAssembly memory (`heapUsed` + `external`) grew by 3.6–3.9 MB for Yjs and 3.2 MB for Loro, which is almost the same. Automerge grew by 55 MB on that count, so it is highest either way.

**Merge.** Automerge is clearly slower. **We do not claim that Yjs merges faster than Loro:** its median is lower, but the ranges overlap and Yjs varied from 342 to 828 ms. We did not find the cause. Automerge also exchanged far more data: 7,159 KB from A to B, against 56 KB for Loro and 74–77 KB for Yjs (`mergeUpdateKB` in the run files).

## 5. Recommendation, and when not to use it

| Situation | Our advice |
|---|---|
| An app already runs on Yjs and people type into it | **Stay on Yjs.** At about 6 µs per edit, a faster apply step would not be noticed. |
| The app replays long edit logs one operation at a time, or needs the full history in the file | **Try Loro.** It took ×0.56 the apply time and ×0.74 the size. Measure merging on your own data first. |
| Small files with the full history matter most, and edits arrive at typing speed | **Automerge fits.** The price is ×15.7 apply time, ×4.84 memory and ×15.9 merge time. |

**Do not choose Automerge** when users stay offline for a long time and then merge tens of thousands of small edits (we tested about 65,000 on each side), or when the server must replay long logs: here a merge took 5.8 s and a full replay 23 s. **Do not choose Loro** only because of its memory or merge numbers; our data does not settle either one against Yjs.

## 6. Limits of this measurement

- **The table comes from one machine.** A re-run on a second laptop kept the order for apply time, size and memory, but the ratios moved: Loro's apply time went from ×0.56 to ×0.69, Automerge's merge from ×15.9 to ×9.55 ([README](README.md#re-run-on-a-second-machine), `results/2026-12-29T16-03-32-819Z/`).
- **Node.js, not a browser.** Browsers use other engines and memory limits, so time and memory could change. The run used Node.js 24.9.0, while `.nvmrc` names 22.
- **RSS is approximate.** About 65 MB of Automerge's 157 MB is JavaScript heap that Node.js kept reserved; its `heapUsed` grew by only 0.9 MB. We checked that RSS does count WebAssembly memory, which `heapUsed` misses (`results/checks/memory-check.txt`).
- **One trace, one sequence of edits, plain ASCII.** Rich text, emoji, pasted blocks or several people editing at once could change every metric.
- **Half of the merge is synthetic.** Replica B edits random positions. Real people edit in runs, which could make merging cheaper.
- **One transaction per operation.** Grouping edits could help a library with a high cost per transaction. We did not test it.
- **Default options and fixed versions.** Turning off garbage collection in Yjs would keep deleted text and could enlarge its file. Automerge 3.6.0 and Loro 1.21.3 came out after we fixed our versions [S2, S3].
- **Not measured:** loading a saved document, network traffic, and editor integrations, which also matter when choosing.

## 7. Sources

All pages are the projects' own and were read on 2026-12-28.

| | Fact | Official source |
|---|---|---|
| S1 | yjs 13.6.33, published 2026-09-23, MIT | [release](https://github.com/yjs/yjs/releases/tag/v13.6.33), [npm record](https://registry.npmjs.org/yjs) |
| S2 | Automerge 3.5.0, published 2026-09-16, MIT; 3.6.0 on 2026-12-18 | [releases](https://github.com/automerge/automerge/releases), [npm record](https://registry.npmjs.org/@automerge/automerge) |
| S3 | loro-crdt 1.18.0, published 2026-11-16, MIT; 1.21.3 on 2026-12-24 | [changelog](https://github.com/loro-dev/loro/blob/loro-crdt%401.18.0/crates/loro-wasm/CHANGELOG.md), [npm record](https://registry.npmjs.org/loro-crdt) |
| S4 | Trace: origin, 182,315 inserts + 77,463 deletes, ASCII, CC BY 4.0 | [editing-traces README](https://github.com/josephg/editing-traces/blob/master/sequential_traces/README.md) |
| S5 | An Automerge document always contains its complete history of changes | [binary format](https://automerge.org/automerge-binary-format-spec/) |
| S6 | A Loro snapshot holds the current state and the operation history | [export modes](https://www.loro.dev/docs/tutorial/encoding) |
| S7 | Yjs has `gc=true` by default and removes the content of deleted items | [Doc.js, v13.6.33](https://github.com/yjs/yjs/blob/v13.6.33/src/utils/Doc.js), [README](https://github.com/yjs/yjs/blob/v13.6.33/README.md#yjs-crdt-algorithm) |
| S8 | Functions called in `bench/adapters/` | Yjs: [Y.Doc](https://docs.yjs.dev/api/y.doc), [updates](https://docs.yjs.dev/api/document-updates) · [Automerge 3.5.0](https://automerge.org/automerge/api-docs/js/modules/next.html) · [Loro](https://loro.dev/docs/api/js) |
| S9 | Node.js 24 and 22 are both in Maintenance LTS (since 2026-10-20 and 2025-10-21) | [release schedule](https://github.com/nodejs/Release/blob/main/schedule.json) |
