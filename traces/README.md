# Traces

`automerge-paper.json.gz` was downloaded on 2026-11-23 from
https://github.com/josephg/editing-traces/blob/master/sequential_traces/automerge-paper.json.gz

- Origin, from that repository's `sequential_traces/README.md`: copied from [automerge-perf](https://github.com/automerge/automerge-perf/), prepared by Martin Kleppmann. It is the editing trace of writing the paper https://arxiv.org/abs/1608.03960.
- Licence: CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), as stated in `sequential_traces/README.md` of that repository.
- Format: `{ startContent, endContent, txns: [{ time, patches: [[pos, delCount, insText], ...] }] }`.
- Counted on 2026-11-23: 259,778 txns with one patch each, `startContent` empty, `endContent` 104,852 characters, ASCII only. The source README gives 182,315 inserts and 77,463 deletes.
