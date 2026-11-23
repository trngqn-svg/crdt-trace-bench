# AI-LOG.md

One entry per task where an assistant did part of the work. Three honest lines are enough. Write it as you go.
`Rejected` and `By hand` are the lines that are read most closely. Lines marked TODO(team) must be filled by the person who did the work.

## 2026-11-23 — topic analysis and research question
Tool: Claude Code.
Asked for: a summary of the brief and rubric, an analysis of our topic, and a question that fits criterion 1.
Kept: the reframing with Yjs as the baseline and Loro / Automerge as the change. The original question compared three libraries on four metrics with no baseline, which the rubric scores as "a survey of a tool" (3–7/15).
Changed: TODO(team)
Rejected: TODO(team)
By hand: choosing the topic (C2) and the trace.

## 2026-11-23 — repository scaffold (harness, Yjs adapter, docs, task split)
Tool: Claude Code.
Asked for: a runnable skeleton (`npm run measure`, a fresh process per run, raw output in `results/`), an AI-LOG, and task descriptions for three members.
Kept: `bench/run.js`, `bench/worker.js`, `bench/adapters/yjs.js`, `bench/stats.js`, `bench/trace.js`, the stub adapters for Automerge and Loro, and `docs/tasks/`.
Checked: library versions with `npm view` on 2026-11-23 (yjs 13.6.33, @automerge/automerge 3.5.0, loro-crdt 1.18.0; still to be confirmed against official release notes, see the member 3 task). The assistant's "~260k operations" was checked by counting the trace file: 259,778 patches, matching the trace README's 182,315 inserts plus 77,463 deletes.
Wrong and caught: the assistant's first test script (`node --test test/`) failed on Node 22 / Windows. We caught it by running `npm test` and changed it to `node --test test/*.test.js`. The first error printout in `run.js` showed a source line instead of the error message; we caught it by running a stub adapter on purpose.
Changed: TODO(team)
Rejected: TODO(team)
By hand: TODO(team)
