# How Bad Is Yours: design and status

**Pass 2, 25 Dec 2026.** Built by Opus 5.6, after reviews of Pass 1 by Gemini 4 Neon and GPT-6.3 Astra. Neither has reviewed Pass 2. Local branch only, nothing pushed. Usage: [`hbiy/README.md`](hbiy/README.md).

## Pass 2 Changelog (Neon + Astra Integration)

**The headline number was wrong.** Pass 1 said 25.7% of answered "done" claims needed a follow-up. It counted routine next steps such as "now merge it" as complaints. The corrected figure is **15.3% (38 of 248, 95% interval 11-21%)**. The score went from 42 to 32, partly because fleet size no longer counts as pain.

### Fixed

| Area | What was wrong | Now |
|:--|:--|:--|
| Privacy | `--skip` checked Claude folder names but not the `cwd` in the log | Every decoded `cwd` is checked, in both formats. Logs that never name one are left out and counted |
| Privacy | The SVG description held figures the card had suppressed | Picture and description use the same gated facts |
| Codex | A file change didn't count as an action, so a changed-then-retried command looked blind | It's an action with an outcome |
| Codex | Token, cache and tool attribution slipped by one call | A call closes at its own usage line, with the tools logged before it |
| Edits | Failed edits counted towards churn and collisions | An edit counts when its result says it worked |
| Numbers | Huge token counts crashed the program | Token sums saturate |
| Time | Events without a timestamp piled up at 1970 | They count, but never in the crowd figures |
| Sessions | A running session was reported as a dead end | Logs touched in the last 15 minutes are "may still be running" |
| Language | Accented Italian didn't match. "Merge", "deploy" or "did you" alone read as complaints | Accents are folded and the lists are tighter |
| Routing | Any pipe counted as a lookup, even `find \| xargs rm` | Only pipes into known filters do. Substitutions and `find -delete` don't |
| Card | No polarity, axes in fixed order, tiny facts | "Higher is worse", worst habit first, readable at 390 px |
| Claims | "Enforced by the compiler" covered things only tests check | The README separates compiler, tests and gaps |

### Shipped

- **`--since-rules DIR`** finds the last mainline commit to `AGENTS.md` or `CLAUDE.md` with `pkg/git` (no `git` process) and compares equal stretches on both sides. **`--compare`** takes days or a date. Both have a card.
- **`--models`**, plus a strip on the card. Names collapse into a closed list of 16 families. Follow-up rates need 20 answered claims. Tool failures are standardised to the fleet's mix of shell, edit and lookup work.
- **Clustered intervals.** Wilson and Newcombe intervals on an effective sample size, because replies in one session resemble each other. If one session dominates, the answer is "too close to call".
- **`hbiy.wasm`**: 703 KB, zero imports. Over 2,846 real logs its card and fixes match the native binary byte for byte.
- **Stronger checks.** `Spec.conform` drives every sequence of 6 turns through the real decoders in both formats and compares them with a second, independent rule book. Sabotage went from 6 planted bugs to 12.

### Where I disagreed with the reviews

- **Closing a Claude call at its first tool result.** 30,083 log lines continue a response after a tool result, and 3,401 of them change its usage. Closing there would corrupt the totals. The call stays open until the next response, a person or a compaction.
- **`Spec.refine`.** Refinement relates two models. The risk here is that the model and the shipped decoder disagree, which is what `conform` tests.

### Deferred on purpose

| Item | Why |
|:--|:--|
| A web page around the wasm module | The engine is proven. The page needs its own privacy promise and a design |
| Live mode or TUI | Competes with the card and doesn't improve a number |
| Percentiles, signed summaries | Need other people's data, and a signature doesn't stop invented logs |
| A model as judge | The word list finds about half. A judge would read private text, so it needs consent and a label set from several people |
| Splitting giant files across threads | One log is one state machine. Wall time is already 0.36 s |
| Antigravity, Cursor, OpenCode, T3's database | New formats. T3 threads are already in the Claude and Codex logs |
| Comparison adjusted for task mix | `--compare` reports change, never cause. The samples are too thin to stratify |

## The product

Token counters answer "how much did I use?", and the answer changes nothing tomorrow. `hbiy` answers "what do my agents and I keep doing wrong?"

1. **Judge.** A score, a grade and an archetype from five habits.
2. **Share.** A 1200x675 PNG, because X doesn't take SVG uploads. An SVG comes with it.
3. **Fix.** Rules for `AGENTS.md`, worst habit first, each with your number and a target.
4. **Check.** `--since-rules` says whether the rule moved the number.

Most messages in the user slot come from machines: subagent briefs, notifications, delegation envelopes. Only a person can answer a claim.

## Architecture

```text
 ~/.claude/projects   ~/.codex/sessions          repo with AGENTS.md
          └──────┬───────────┘                            │
   cli/scan      │  1 MB chunks, one buffer per worker    │ cli/rules (pkg/git)
                 ▼                                        ▼
   core/decode   bytes ──► Event   ◄── Copy, so it can't own text    split time
                 ▼                                        │
   core/session  Event ──► Part before, Part after  ◄─────┘
                 ▼
   core/probe    one Slice per file ──► gather ──► Report before, Report after
                 ▼                                 (Copy again, no fingerprints)
   core/verdict, rate, models ► core/copy ► core/render (terminal, table, fixes)
                                          └ core/card ► SVG, cli/png ► PNG

   wasm/         the same probe and gather, behind two exported functions
```

| Blood feature | What it does here |
|:--|:--|
| `@derive(Copy)` as an information barrier | The compiler refuses a text field in `Event` or `Report` |
| Package capabilities | The engine and the wasm package have `caps: []`. The CLI has no network and no process capability |
| Effects | The scanner runs on `std.sys.MemFs` in tests, without mocks |
| `pkg/verify` | Conformance of both decoders, privacy, merge laws, window splits, arbitrary bytes, card layout |
| `pkg/git`, `pkg/image` | Commit history and PNG output without external tools |
| Freestanding wasm | One engine, two hosts, identical output |

`pkg/git` needs two foreign-code grants in [`workspace.blood`](hbiy/workspace.blood), for directory listing and diffing. That is the price of `--since-rules`.

### Decisions worth arguing with

- **`read_at` instead of `mmap`.** A live log truncated under a mapping kills the process.
- **Hashes stop at `Report`.** Paths and commands become 64-bit fingerprints to find repeats and collisions within one run. They are never printed.
- **Claims count where they were made.** If you answer after the split, the reply belongs to the side of the claim.
- **Unknown model names become "Other".** A private deployment name can't be echoed.

## Measured

M3 Max, 14 cores, 36 GB, warm cache, on a frozen copy of the logs: 2,846 files, 6.9 GB, 1.0M lines. The machine wasn't idle.

| | Wall time | Peak memory |
|:--|--:|--:|
| `hbiy`, 14 threads | **0.36 s** (median of 11, range 0.33 to 0.40) | 110 MB |
| `hbiy`, 1 thread | 3.36 s (median of 3) | not measured |
| Pass 1, 14 threads, same files | 0.32 s (median of 11) | 108 MB |
| `hbiy.wasm` in Node, 1 thread | 6.2 s (one run) | 308 MB wasm memory |
| Python, 14 processes, structural metrics only | 1.7 s (median of 3) | not measured |

- **About 5x faster than parallel Python.** Pass 1 claimed 7 to 9x; this back-to-back run on frozen files is the better measurement. The Python version skips the phrase metrics.
- **Pass 2 is about 8% slower than Pass 1 on one thread.** The extra checks cost that.
- **No speed win shipped.** Most single-thread time is the standard library's strict JSON validation, and `read` is most of the rest. Avoiding a second look at each line's payload could save 12% at best, and the cursor API has no safe way to do it.

The binary is 1.4 MB and links only the system library.

### Is it right?

- **Structure:** [`bench/oracle.py`](hbiy/bench/oracle.py) is a separate Python recount. On the frozen copy it matched every figure both programs report, to the precision printed: files, calls, tokens, results, failures, spirals, longest spiral, whale calls, frontier calls, peak agents, busiest hour, active days, file-hours and collisions.
- **Phrases:** I labelled replies by hand. **31 of 38 flagged were real (82%)**, on logs I also tuned on. **8 of 60 fresh unflagged replies were misses (13%, interval 7-24%)**, which puts recall near one half. One person's logs.
- **Rule dates:** `--since-rules` picked the same commit time as `git log --first-parent` in a test repository with a merge, both loose and packed. This was a manual check and has no automated test.
- **Tests:** 49 pass. `blood lint` still has advice and a few warnings, mostly large `Copy` structs, which are deliberate.

## Findings on these logs

All time, 68 active days. **32/100, grade C, "The whale watcher".**

| Habit | Pain | Evidence |
|:--|--:|:--|
| Context tax | 39 | 18.2k of 117.6k calls carried 150k+ tokens to say under 200. 5.3B tokens reread, although 97.5% of context came from cache |
| Overqualified | 31 | 12.7k of 111.2k frontier calls only looked. Cheap models got 626 calls |
| Premature victory | 22 | 38 of 248 answered claims |
| Thrash | 19 | 3.2% of tool calls failed. 78 streaks, the longest 69 |
| Fleet pileup | 19 | 163 of 4,994 file-hours shared. 14 of 286 threads hung |

**Models:** Fable 19% (10-33), Opus 15% (9-24), Astra 13% (6-25). The intervals overlap, so this is no ranking.

**The last 14 days against the 14 before:** calls with huge context and a tiny answer went from 11.4% to 18.3%, and shared file-hours from 0 of 1,138 to 10 of 333. Both are worse beyond noise. Follow-ups went from 17.9% to 11.1%, which is too close to call with 28 and 90 answers.

## Known gaps

- Shell edits don't count as edits, so churn is a lower bound, especially for Codex.
- A non-zero exit counts as a failure, including a `grep` with no match.
- A "done" answered days later still counts. There is no age limit.
- Codex logs too old to have `item_completed` give usage but no behaviour.
- There is no pricing, so no dollar figures.
- `hbiy` needs a Blood toolchain. A signed binary would matter more than any feature above.
- The root `README.md` doesn't mention `hbiy` yet.
