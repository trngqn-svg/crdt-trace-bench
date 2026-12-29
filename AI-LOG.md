# AI-LOG.md

One entry per task where an assistant did part of the work. Three honest lines are enough. Write it as you go.
`Rejected` and `By hand` are the lines that are read most closely.

## 2026-11-23 — topic analysis and research question
Tool: Claude Code.
Asked for: a summary of the brief and rubric, an analysis of our topic, and a question that fits criterion 1.
Kept: the reframing with Yjs as the baseline and Loro / Automerge as the change. The original question compared three libraries on four metrics with no baseline, which the rubric scores as "a survey of a tool" (3–7/15).
Changed: nothing; we followed the assistant's suggestion.
Rejected: nothing.
By hand: choosing the topic (C2) and the trace.

## 2026-11-23 — repository scaffold (harness, Yjs adapter, docs, task split)
Tool: Claude Code.
Asked for: a runnable skeleton (`npm run measure`, a fresh process per run, raw output in `results/`), an AI-LOG, and task descriptions for three members.
Kept: `bench/run.js`, `bench/worker.js`, `bench/adapters/yjs.js`, `bench/stats.js`, `bench/trace.js`, the stub adapters for Automerge and Loro, and `docs/tasks/`.
Checked: library versions with `npm view` on 2026-11-23 (yjs 13.6.33, @automerge/automerge 3.5.0, loro-crdt 1.18.0; still to be confirmed against official release notes, see the member 3 task). The assistant's "~260k operations" was checked by counting the trace file: 259,778 patches, matching the trace README's 182,315 inserts plus 77,463 deletes.
Wrong and caught: the assistant's first test script (`node --test test/`) failed on Node 22 / Windows. We caught it by running `npm test` and changed it to `node --test test/*.test.js`. The first error printout in `run.js` showed a source line instead of the error message; we caught it by running a stub adapter on purpose.
Changed: only the two fixes named above; otherwise we followed the assistant's suggestions.
Rejected: nothing.
By hand: no code or text.

## 2026-12-17 — Automerge and Loro adapters, adapter tests (member 2: Trần Trọng Quân)
Tool: Claude Code.
Asked for: `bench/adapters/automerge.js`, `bench/adapters/loro.js` and `test/adapters.test.js` per `docs/tasks/member-2-adapters.md`.
Kept: both adapters (one `A.change` / one `doc.commit()` per patch) and the tests (2,000 patches × 3 libraries: text vs a plain string, snapshot reload, fork id differs, merge converges with both sides' edits).
Checked: every API call against the installed `.d.ts` (`@automerge/automerge/dist/implementation.d.ts`, `loro-crdt/nodejs/loro_wasm.d.ts`), not from memory. `A.clone` documents that it generates a new actor id; `LoroDoc.fork` documents a different PeerID; the tests assert both. `npm test` 12/12 pass; `npm run measure -- --runs 1` and `--runs 2` finished all three libraries with no FAILED, exit code 0 (trial results deleted).
Wrong and caught: none in this session (no API in the generated code was missing from the installed `.d.ts`).
Changed: nothing; kept as generated after review.
Rejected: nothing.
By hand: reviewed both adapters and the tests and approved them (Trần Trọng Quân).

## 2026-12-28 — memory check, harness check and official measurement (member 1: Minh Quân)
Tool: Claude Code.
Asked for: tasks 1.1 to 1.3 of `docs/tasks/member-1-harness.md`, run on the member's own laptop.
Kept: `bench/check-memory.js`, `results/checks/memory-check.txt`, `results/2026-12-28T09-24-16-523Z/` (7 runs x 3 libraries) and the README sections on duration and stability.
Checked: `applyMs` excludes trace loading and WASM start-up, and `mergeMs` covers only the two exports and two imports (read in `worker.js` and in the libraries' Node entry files). Two `--runs 3` checks: median `applyMs` 1460/1559 ms (Yjs), 23567/23783 ms (Automerge), 827/851 ms (Loro). Their folders were deleted, as the task says. `npm test` 12/12 pass.
Wrong and caught: the task file (written with an assistant) said to write one byte per 64 KiB WASM page so that the OS commits all 100 MiB. On Windows that raised RSS by only about 6 MiB, because the OS commits 4 KiB pages. Writing one byte every 4 KiB gives about 103 MiB. Both cases are in the saved output. Also, `--summarize` wrote a `summary.json` that was not identical to the original, because it listed the libraries in a different order; `run.js` now uses a fixed order.
Rejected: the assistant's guess that the noisy Yjs `mergeMs` came from the random order of client ids. A test with both orders showed no difference. The cause is still unknown.
Changed: nothing; kept as generated.
By hand: no code or text. The assistant wrote the script and ran every measurement on my laptop; I reviewed and accepted the results (Minh Quân).

## 2026-12-28 — REPORT.md and its sources (member 3: Minh Quân)
Tool: Claude Code.
Asked for: a draft of `REPORT.md` from the official 7-run results, with official sources (tasks 3.1 and 3.2 of `docs/tasks/member-3-report.md`).
Kept: the whole draft on first reading (Minh Quân).
Checked: medians, minimums and maximums were recomputed from the 21 raw run files and match the report. The report prints to 3 A4 pages. Versions and dates come from the npm registry and the projects' own pages. The GitHub release page of loro-crdt 1.18.0 could not be opened, so the report cites that version's changelog and npm record instead.
Wrong and caught: the member 2 task file (written with an assistant) says that Loro's `insert`/`delete` count positions in Unicode units. The official Loro API page and the installed `.d.ts` both say UTF-16 units. We caught it while looking up the sources. It does not affect the results, because the trace is plain ASCII.
Changed: on 2026-12-30, after a second look, we added Automerge's memory and merge cost and the second-laptop ratio (×0.69) to the summary, and stated the tested size (about 65,000 edits on each side) in the advice against Automerge. The assistant suggested these edits; I reviewed and approved them (Minh Quân).
Rejected: nothing.
By hand: no text. The assistant wrote the report and the edits; I read and approved them (Minh Quân).

## 2026-12-28 and 2026-12-29 — slides and talk script (member 3: Minh Quân)
Tool: Claude Code.
Asked for: `slides.pdf` and a talk script (`docs/kich-ban-noi.md`) from the official results and `REPORT.md` (task 3.3 of `docs/tasks/member-3-report.md`).
Kept: the slide design, the numbers and the split of speakers.
Checked: the numbers on the slides against `summary.json`. The CAT / BIG CATS example on slide 2 was run through all three adapters, and both replicas ended with the same text.
Changed: the first version had 8 slides and assumed that listeners already knew CRDTs. We asked for slides 2 and 3 (what a CRDT is, what the three libraries are). We also corrected the members' names in the script.
Rejected: the script suggested running `npm run measure -- --runs 1` live in the video. The recording opens the results folder and `loro-run1.json` instead.
By hand: the three of us recorded the talk.

## 2026-12-30 — self-assessment and turn-in check (member 3: Minh Quân)
Tool: Claude Code.
Asked for: the remaining files for the turn-in.
Wrong and caught: the comment in `bench/adapters/yjs.js`, from the 2026-11-23 scaffold, said that a Yjs snapshot includes the history. By default Yjs drops the content of deleted text (`REPORT.md` S7). The assistant noticed this on 2026-12-28; we approved the corrected comment. No code or number changed.
Kept: the evidence column in `SELF_ASSESSMENT_REPORT.md`; the first limit in `REPORT.md` §6, which now mentions the re-run on a second laptop.
Checked: in a fresh clone, `npm ci`, `npm test` (12/12) and `npm run measure -- --runs 1` worked for all three libraries (trial output deleted). `--summarize` gave the same `summary.json` for both result folders. The assistant found the times in the recording from the automatic captions and video frames; it could not hear the sound.
Changed: the scores. The assistant first proposed a total of 89 and then offered 93 as an alternative; we chose 93 (15, 27, 19, 14, 10, 8).
Rejected: the first proposal of 89.
