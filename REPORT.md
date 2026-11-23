Repository: https://github.com/trngqn-svg/crdt-trace-bench

# Replacing Yjs with Loro or Automerge on a real editing trace

<!-- Owner: member 3. At most three pages. Every number must come from results/<final-run>/summary.json or a run file; give its path. -->

## 1. Question

When replacing Yjs (baseline) with Loro or Automerge to replay the same real-world editing trace (automerge-paper, 259,778 operations), how much does apply time (ms) change, and what does it cost in encoded document size (KB), memory (MB), and the time to merge two replicas that edited offline concurrently (ms)?

## 2. Setup

- Machine: TODO (copy from `results/<final>/env.json`)
- Node: TODO · Yjs TODO · Automerge TODO · Loro TODO (versions cited in Sources)
- Data: automerge-paper trace (see `traces/README.md`)
- Load: one transaction per patch; merge scenario as in `README.md`

## 3. Baseline and change; what was held fixed

Baseline = Yjs; change = Loro or Automerge. Only the library differs. Held fixed: TODO (trace, machine, Node version, one transaction per patch, each library's default options, a fresh process per run, run order interleaved, correctness check, merge seed).

## 4. Results

TODO: table of median [min–max] with units and n, path to the log.

## 5. Recommendation, and when not to use it

TODO

## 6. Limits of this measurement

TODO (for example: Node rather than a browser, RSS as a memory proxy, a single trace, a synthetic merge on side B, a single machine)

## 7. Sources

| Fact | Source (official) | Read on |
|---|---|---|
| TODO | | |
