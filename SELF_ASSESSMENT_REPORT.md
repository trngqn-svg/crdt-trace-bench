# Self-assessment

Team 23120292-23120337-23120343 · topic C2 · https://github.com/trngqn-svg/crdt-trace-bench

Times are positions in the [recording](https://youtu.be/H1mkSjyFXYQ) (7:53).

| # | Criterion | Max | Claimed | Evidence |
|---|---|---|---|---|
| 1 | The question and the baseline | 15 | 15 | `REPORT.md` §1: one question that names the change (Yjs → Loro or Automerge) and the metrics with units. §3: only the library changes, with the list of what was held fixed. `bench/worker.js` runs the same code for all three. |
| 2 | The measurement re-runs | 30 | 27 | `README.md`: clone, `npm ci`, `npm run measure`. Raw output of all 21 reported runs, `env.json` and `summary.json`: `results/2026-12-28T09-24-16-523Z/`. Seven runs per library, median [min–max] in `REPORT.md` §4. Full re-run on a second laptop: `results/2026-12-29T16-03-32-819Z/`, compared in `README.md`, "Re-run on a second machine". Memory check: `results/checks/memory-check.txt`. |
| 3 | Findings and recommendation | 20 | 19 | `REPORT.md` §4: what changed and what it costs. §5: a recommendation per situation and when not to choose Automerge or Loro. §6: limits and what could change the result. |
| 4 | The talk (scored on the recording) | 15 | 14 | Question 0:19; results folder and `loro-run1.json` 4:20–4:33; headline number with unit and spread 5:25–5:58; recommendation 7:06; limits 7:37. Speakers: Minh Quân 0:00 and 5:25, Lộc 0:43 and 3:58, Trần Trọng Quân 1:37. |
| 5 | Sources and facts | 10 | 10 | `REPORT.md` §7: S1–S9, official pages only, read on 2026-12-28. Slides 2, 3, 4 and 9 name their sources and the date read. |
| 6 | AI-LOG.md | 10 | 8 | `AI-LOG.md`: one entry per task. Assistant mistakes and how we caught them: the memory check that wrote one byte per 64 KiB page (2026-12-28, member 1) and the wrong unit for Loro text positions (2026-12-28, `REPORT.md` entry). |
| | **Total** | 100 | **93** | |

## What we did not manage

- **The milliseconds do not carry over to other machines.** On our second laptop the order for apply time, size and memory was the same, but several medians fell outside the ranges of the reported run. The CPU, RAM and Node.js version all differed, so we cannot say which one caused it.
- **We did not find out why the Yjs merge time varies so much** (342–828 ms). We therefore name no winner between Yjs and Loro for merging.
- **Memory is approximate.** RSS also counts memory that Node.js holds but no longer uses, so the gap between Yjs and Loro stays uncertain.
- **We measured in Node.js only, on one plain-ASCII trace, with one transaction per operation.** Browsers, rich text and grouped edits were not tested.
- **The recording shows the log of the reported run, not a live run of the command.**
- **We turned in after the vote of November 29**, so the study was not in it.
