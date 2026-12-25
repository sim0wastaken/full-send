# How bad is yours?

![Pain 32 out of 100, grade C, Percussive maintenance. A pixel-art yeti chases a skier down a slope above five habit bars. 4,706 agents, 113 at once, 41.3B tokens.](web/card.png)

`hbiy` is written in [the Blood programming language](https://blood-lang.org) (from the team behind OpenCode, public since 22 December 2026): it reads the Claude Code and Codex logs from the folders you pick (or the three default folders in the CLI), scores five bad habits, writes rules for `AGENTS.md` or `CLAUDE.md`, and lets you run it again later to check whether a rule worked. Blood's compiler refuses to build if log text can be stored in the event or report types, or if a package reaches the network or starts a process undeclared.

**[Run it on yours](https://sim0wastaken.github.io/full-send/)** (one self-contained HTML file, about 380 KB; works with Wi-Fi off). Pick `~/.claude/projects`, `~/.codex/sessions`, and (if it exists) `~/.codex/archived_sessions` with the same Codex button; picks add up, and picking a folder again refreshes it. You can also drag folders in, except in Chrome on a saved copy, where the page tells you to use the buttons. One session counts once however you reach it. Those folders are hidden: on a Mac, press `Cmd+Shift+G` in the picker and paste the path. Phones hold no logs, and the page says so.

My baseline before the workflow diagnostics covered 12.4 GB of logs (8.8 GB on disk, 4,791 files, 172 active days).

- **Speed:** 0.82 s natively (median of 12 runs, 14-core M3 Max, warm cache, about 300 MB peak memory; leaving projects out costs about 0.3 s more), about 3.2 s in Chrome.
- **Score:** 32/100 pain, grade C, “Percussive maintenance.” A rough grade doesn't mean you're a bad engineer: trying big, useful things wastes some tokens, and the criteria in [`core/verdict.blood`](core/verdict.blood) are brutal on purpose (half the score is your single worst habit; failed calls cost points above 1 in 100, top-model calls only reading or searching above 3 in 100, “done” claims needing a follow-up above 5 in 100). Pain runs 0 (clean) to 100 (awful): A under 15, B under 30, C under 45, D under 60, F from 60. It grades log habits so you can cut waste and beat your own baseline.
- **Token ceiling:** up to 10.1B of 41.3B tokens (about a quarter) went to oversized context for tiny answers, top models only looking at files, failure streaks, and cold caches. Some calls may have been needed, so it is a ceiling, and 97% of context came from cache, so it is not a share of spend.
- **Receipts:** 13.8k failed tool calls (including one agent sending 511 different requests to the same tool in 26 seconds while every reply told it to retry after 60 seconds), 31.6k calls carrying 150k+ tokens for answers under 200 tokens, 16.3k frontier calls only reading or searching, and 11.4% of answered "done" claims needing a follow-up.

The five scored habits are Premature victory, Thrash, Context tax, Fleet pileup and Overqualified. The 1200×675 card brings the yeti closer to the skier as pain rises. The report also shows where tools failed, which checks ran again without a recorded edit, and how often agents watched GitHub checks or slept for at least 10 seconds.

Fleet size is shown and never scored. A session without human prompts has model calls but no detected human prompt in the selected window. This can include a thread you started earlier. Per-model follow-up rates require at least 20 answered claims and show 95% intervals. Overlapping intervals preclude a ranking.

Paste one suggested rule into `AGENTS.md`, `CLAUDE.md` or `GLOBAL.md`. Set **Rule change date** to compare equal stretches before and after the change. The default cap is 14 whole days on each side. Adjust it with **Compare stretch** or `--days`.

## Download the CLI

The CLI reads `~/.claude/projects`, `~/.codex/sessions`, and `~/.codex/archived_sessions` by default (`--claude DIR` and `--codex DIR` replace defaults and can be repeated). One session counts once however you reach it. Grab a prebuilt archive from [GitHub Releases](https://github.com/sim0wastaken/full-send/releases) (`hbiy-<macos-arm64|linux-x64|linux-arm64>.tar.gz`), with `SHA256SUMS` and a GitHub attestation:

```sh
gh attestation verify hbiy-macos-arm64.tar.gz --repo sim0wastaken/full-send
tar xzf hbiy-macos-arm64.tar.gz
xattr -d com.apple.quarantine ./hbiy   # macOS quarantine flag on downloaded binaries
```

Common commands:

```sh
./hbiy                                 # all time
./hbiy --days 14                       # last 14 days
./hbiy --models                        # include per-model table
./hbiy --json                          # aggregate counts and scores for scripts or agents
./hbiy --out .                         # write card (PNG, SVG) and tailored hbiy-fixes.md
./hbiy --skip acme                     # exclude matching projects
./hbiy --since-rules path/to/repo      # equal stretches around last AGENTS.md/CLAUDE.md/GEMINI.md/GLOBAL.md commit
./hbiy --compare 14                    # last 14 days against the 14 before
./hbiy --compare 2026-12-10 --out .    # compare around a date, with a delta card
```

## What it gets wrong

- "Done" and "needed a follow-up" are English and Italian word lists in [`core/phrases.blood`](core/phrases.blood). By hand on my logs: 31 of 38 flagged replies were real, and 8 of 60 unflagged ones should have been flagged. Roughly half are found; read it as a floor.
- Shell edits do not count as file edits. A repeated check can be intentional. The classifier recognizes common runners and counts each shell invocation once per category, even if it runs several checks. A `grep` with no match exits non-zero and counts as a failure.
- The JSON token field `billable` sums fresh input, cache writes and output. Cached reads may cost money too.
- Codex logs written January to August 2026 mostly lack shell results (April has them), so failures there are undercounted.
- `--since-rules` takes one repo’s commit date and compares the whole fleet around it.
- Comparisons show what changed, never why; models and tasks changed too. Per-model follow-up rates are unadjusted for task mix, and the adjusted tool-failure and tiny-answer columns have no intervals.
- "All time" means every log still on disk. Claude Code deletes old sessions after 30 days unless you change `cleanupPeriodDays`. Claude Desktop keeps its agent sessions elsewhere; `--claude DIR` can point there.
- Only Claude Code and Codex logs. T3 Code runs both, so its threads are included.
- Thresholds are my opinion, on one screen in [`core/verdict.blood`](core/verdict.blood).

## Privacy

- **Web page:** The log reader is a zero-import WebAssembly module with no access to network, disk, or clock. A Content-Security-Policy blocks fetches, forms, external scripts, images, and styles. That policy does not cover clicked links or WebRTC, so the honest proof is to save the page, turn off Wi-Fi, and open it from disk (tested offline in Chromium, Firefox, and WebKit on every pull request). Chrome asks to "upload" files for any folder picker; nothing is uploaded.
- **Native CLI:** The compiler refuses to build if `Event` or `Report` gains a text field, or if a package uses the network or starts a process without declaring it. Tests check that swapping every secret in a generated log leaves output byte-for-byte identical, and `--skip` filters by both folder name and logged working directory.
- **Limits:** The decoder reads text, so a bug could turn text into a wrong number. Cards show real counts, so check before posting. `--since-rules` uses Blood's git package, which may call foreign code.

## Work on it

Requires [Blood](https://github.com/anomalyco/blood) 0.0.23 and Clang 16+.

```sh
blood pkg fetch
blood build hbiy.cli.main -o ./hbiy
blood build hbiy.wasm --emit cdylib --target wasm32-unknown-unknown --opt 3 -o hbiy.wasm
node web/build.ts hbiy.wasm site             # needs Node 26 and wasm-ld (BLOOD_WASM_LD)
```

Checks:

The sabotage script copies the project and breaks it in 22 ways one at a time on every pull request that touches it: Blood's compiler stops 4 before a test runs, and tests catch the other 18.

```sh
blood check && blood test                    # 65 tests
python3 bench/sabotage.py "$(which blood)"   # 22 planted bugs, all must fail
python3 bench/oracle.py                      # independent Python structural recount
node bench/fleet.ts fleet                    # generate a synthetic fleet
node bench/wasm.ts hbiy.wasm ./hbiy fleet/claude fleet/codex
PLAYWRIGHT=path/to/playwright-core/index.mjs node bench/page.ts site/index.html ./hbiy fleet chromium firefox webkit
```
