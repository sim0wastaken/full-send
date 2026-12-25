# How Bad Is Yours: design and status

**Pass 1, 25 Dec 2026.** Built by Opus 5.6. Waiting for review by Neon and Astra. Local branch only, nothing pushed. Code and usage: [`hbiy/`](hbiy/README.md).

## The product

This week Theo told everyone to preserve six months of agent history and audit it for waste. (That thread comes from the brief; I didn't check it again.) People now have gigabytes of logs and no idea what's inside. Token counters answer "how much did I use?" That market is full, and the answer doesn't change what anybody does tomorrow.

`hbiy` answers "what do my agents and I keep doing wrong?" in three steps:

1. **Judge.** A score, a grade and an archetype from five habits.
2. **Share.** A 1200x675 PNG, because X doesn't take SVG uploads. An SVG comes with it.
3. **Fix.** Rules to paste into `AGENTS.md`, worst habit first, each with your number and a target. `--days 14` checks whether the rules worked.

### What the data changed

I expected "the agent said done and it was wrong" to be the headline. On these logs, that is 14 of 249 answered claims. Another 50 replies asked for the missing part: what's left, merge it, is it really live. **Unfinished happens about 3.5 times as often as wrong**, so the metric counts both and shows the split.

Most messages in the user slot come from machines: subagent briefs, task notifications, T3 delegation envelopes. A counter that ignores this measures harness traffic. Here it's 5,177 machine prompts against 971 human ones.

## Architecture

```text
 ~/.claude/projects   ~/.codex/sessions
          └──────┬───────────┘
   cli/scan      │  needs { std.sys.Fs }: 1 MB chunks, one buffer per worker,
                 │  par_map_dynamic over files, largest first
                 ▼
   core/decode   bytes ──► Event        ◄── PRIVACY BOUNDARY: Event is Copy,
                 │                          and Copy types can't own text
                 ▼
   core/session  Event ──► Tally, Beat, Touch      one state machine per file
                 ▼
   core/report   merge ──► Report       Copy again, and no fingerprints
                 ▼
   core/verdict ► core/copy ► core/render (terminal, fixes)
                            └ core/card (rectangles) ► SVG
                                                     └► cli/png (PNG)
```

| Blood feature | What it does here |
|:--|:--|
| `@derive(Copy)` as an information barrier | The compiler refuses a text field in `Event` or `Report` |
| Package capabilities | The engine has `caps: []`. The CLI has no `.Net` and no `.Process` |
| Effects | The scanner runs on `std.sys.MemFs` in tests with no mocks. The engine needs no service at all |
| Work stealing | 2,833 files from a few KB to 305 MB, without one worker stuck on the giants |
| `std.json.Cursor` | Strict JSON over borrowed bytes. Zero malformed lines in 1.0M |
| `pkg/verify` model checking | Every sequence of 8 turns: only a person can answer a claim, and only once |
| `pkg/verify` properties | Privacy, conservation, merge laws, order independence, arbitrary bytes, card layout |
| `pkg/image` | PNG output with no font file, browser or external tool |

### Decisions worth arguing with

- **`read_at` instead of `mmap`.** Logs are live. A file truncated under a mapping kills the process.
- **Hashes stop at `Report`.** Paths and commands become 64-bit fingerprints to detect repeats and collisions within one run. They are never printed.
- **A 5x7 bitmap font.** The card is identical on every machine, and PNG and SVG share one list of rectangles.
- **Unknown model names stay unknown.** A private deployment name can't be echoed because names are never kept.
- **T3's database is not read.** T3 threads already appear in the Claude and Codex logs. Reading both would count them twice.
- **No TUI yet.** A dashboard is nice to use, but the screenshot and the rules are what travel. See the bets.

## Measured

M3 Max, 14 cores, 36 GB. 6.8 GB, 1.0M lines, 2,833 files, warm page cache.

| | Wall time | Peak memory |
|:--|--:|--:|
| `hbiy`, 14 threads | **0.36 s** (median of 7, range 0.35 to 0.62) | 101 MB |
| `hbiy`, 1 thread | 3.12 s | not measured |
| Python, 14 processes, structural metrics only | 2.5 to 3.2 s (4 runs) | 149 MB in the largest process |

**7 to 9x faster than parallel Python. The brief hoped for 20 to 40x, and that is not what I measured.** The Python version does less work, since it skips the phrase metrics. No Node comparison was run. Cold-cache time wasn't isolated; first runs after a pause took 0.8 to 1.3 s.

The binary is 1.0 MB and links only the system library.

### Is it right?

[`hbiy/bench/oracle.py`](hbiy/bench/oracle.py) is a separate Python recount. On the same logs it matched, to the precision the report prints, on calls, tokens, tool results, failures, spirals, longest spiral, whale calls, peak agents, worst hour, active days and file collisions. The logs grow while agents run, so compare the two back to back.

The phrase metrics have no oracle. I read samples by hand: about 10 of 14 disputes and 21 of 25 chases were real. Small sample, one person's logs, tuned on the same data. Recall is unmeasured.

### Tests

18 tests pass. `blood check` is clean. `blood lint` has advice only, mostly about large `Copy` structs, which are deliberate here. [`bench/sabotage.py`](hbiy/bench/sabotage.py) plants six bugs and all six are caught: text in `Event`, text in `Report`, network in the CLI, disk access in the engine, a path fingerprint in the report, and a merge that forgets a counter.

**What the privacy proof covers:** output is a function of numbers and fixed sentences. The property test is sampled (400 cases per log format). The type barrier holds for every build. Two limits: the decoder has to see text, so a bug there could still turn text into a wrong *number*; and the counts themselves reveal how much you use agents.

## Findings on these logs

All time, 68 active days. Score **42/100, grade C, "Self-inflicted DDoS"**.

| Habit | Pain | Evidence |
|:--|--:|:--|
| Fleet pileup | 47 | 112 agents in the same 5 minutes. 746M tokens in the worst hour. 165 same-file, same-hour collisions |
| Premature victory | 46 | 25.7% of answered claims chased or disputed |
| Context tax | 39 | 18.0k calls carried 150k+ tokens to say under 200: 5.2B tokens reread, although 97.5% came from cache |
| Overqualified | 38 | 13.4% of frontier calls only looked at things. Cheap models got 626 of 117k calls |
| Thrash | 19 | 3.1% of tool calls failed. 77 spirals, the longest 69 failures in a row |

The last 14 days score 41, with context tax as the worst habit. Collisions fell to 10.

## Open bold bets

Push hardest on these.

1. **Before and after.** A `--since-rules` flag would find the day `AGENTS.md` changed and score both sides. "This rule cut chases by half" is a better post than any score, and nobody else can say it.
2. **Which model lies most?** Premature victory per model. This could be the most shared table on Dev X. It needs a minimum sample, confidence intervals and better labels, or it's defamation with a chart.
3. **Percentiles without a server.** A score needs a crowd. Could the card carry a small signed summary that people submit by pull request? What stops fake ones?
4. **A real label set.** Get precision and recall for "chase" and "dispute" on several people's logs. Is a word list enough, or should a cheap local model judge only the ambiguous replies?
5. **Are the thresholds fair?** `verdict.blood` is my taste. Does 112 agents mean chaos or skill? Should pileup only count collisions and dead ends?
6. **Live mode.** `pkg/tui` plus `pkg/watch`: show the spiral while it's burning. Is that a product or a distraction from the card?
7. **Another 2x.** One thread needs 3.1 s and 14 threads need 0.36. What is the ceiling: memory bandwidth, page-cache copies or the 305 MB file?
8. **Distribution.** Blood is pre-alpha and almost nobody has it. A signed binary probably matters more than any feature above.

## Known gaps

- Shell-based edits don't count as edits, so churn is a lower bound, especially for Codex.
- A non-zero exit counts as a failure, including a `grep` with no match.
- Frontier, workhorse and cheap are decided by model name. There is no pricing, so no dollar figures.
- Claude and Codex change their log formats without notice. An unknown event is ignored silently; the report should say how much it didn't understand.
- Antigravity, Cursor and OpenCode logs are not read.
- The root `README.md` still points only to `tools/retrospective.py`. I left it alone until the design survives review.
