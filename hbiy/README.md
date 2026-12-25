# How bad is yours?

![Pain 32 out of 100, grade C, Percussive maintenance. 4,706 agents, 41.3B tokens.](web/card.png)

It read 12.4 GB of my Claude Code and Codex logs (4,791 files, 172 active days) in **0.77 s** natively (about **3.2 s** in Chrome) and called me **“Percussive maintenance” (32/100, grade C)**: 13.8k failed tool calls (including one agent calling a broken MCP server 511 times in a row), 31.6k calls carrying 150k+ tokens for answers under 200, and 11.4% of answered "done" claims needing a follow-up.

**[Run it on yours](https://sim0wastaken.github.io/full-send/)** (one self-contained HTML file; works with Wi-Fi off). Pick `~/.claude/projects`, `~/.codex/sessions`, and (if it exists) `~/.codex/archived_sessions` with the same Codex button; picks add up, and picking a folder again replaces it. Those folders are hidden: on a Mac, press `Cmd+Shift+G` in the picker and paste the path. Phones hold no logs, and the page says so.

`hbiy` scores five habits (Premature victory, Thrash, Context tax, Fleet pileup, Overqualified), draws a 1200x675 card, writes rules for `AGENTS.md` or `CLAUDE.md`, and compares equal stretches before and after a rule change to check whether the rule worked. Fleet size is shown and never scored. Per-model follow-up rates require 20+ answered claims, always show 95% intervals, and say so when the intervals overlap (no ranking).

## Download the CLI

The CLI reads `~/.claude/projects`, `~/.codex/sessions`, and `~/.codex/archived_sessions` by default (`--claude DIR` and `--codex DIR` replace defaults and can be repeated). Grab a prebuilt archive from GitHub release `hbiy-v0.1.0` (`hbiy-<macos-arm64|linux-x64|linux-arm64>.tar.gz`), with `SHA256SUMS` and a GitHub attestation:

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
./hbiy --out .                         # write card (PNG, SVG) and hbiy-fixes.md
./hbiy --skip acme                     # exclude matching projects
./hbiy --since-rules path/to/repo      # equal stretches around the last rule commit
./hbiy --compare 14                    # last 14 days against the 14 before
./hbiy --compare 2026-12-10 --out .    # compare around a date, with a delta card
```

## What it gets wrong

- "Done" and "needed a follow-up" are English and Italian word lists in [`core/phrases.blood`](core/phrases.blood). By hand on my logs: 31 of 38 flagged replies were real, and 8 of 60 unflagged ones should have been flagged. Roughly half are found; read it as a floor.
- Shell edits do not count as file edits. A `grep` with no match exits non-zero and counts as a failure.
- Codex logs written January to August 2026 mostly lack shell results (April has them), so failures there are undercounted.
- `--since-rules` takes one repo's commit date and compares the whole fleet around it.
- Comparisons show what changed, never why; models and tasks changed too. Per-model follow-up rates are unadjusted for task mix, and the adjusted tool-failure and tiny-answer columns have no intervals.
- "All time" means every log still on disk. Claude Code deletes old sessions after 30 days unless you change `cleanupPeriodDays`. Claude Desktop keeps its agent sessions elsewhere; `--claude DIR` can point there.
- Only Claude Code and Codex logs. T3 Code runs both, so its threads are included.
- Thresholds are my opinion, on one screen in [`core/verdict.blood`](core/verdict.blood).

## Privacy

- **Web page:** The log reader is a zero-import WebAssembly module with no access to network, disk, or clock. A Content-Security-Policy blocks fetches, forms, external scripts, images, and styles. That policy does not cover clicked links or WebRTC, so the honest proof is to save the page, turn off Wi-Fi, and open it from disk (tested offline in Chromium, Firefox and WebKit on every pull request). Chrome asks to "upload" files for any folder picker; nothing is uploaded.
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

```sh
blood check && blood test                    # 57 tests
python3 bench/sabotage.py "$(which blood)"   # 17 planted bugs, all must fail
python3 bench/oracle.py                      # independent Python structural recount
node bench/fleet.ts fleet                    # generate a synthetic fleet
node bench/wasm.ts hbiy.wasm ./hbiy fleet/claude fleet/codex
PLAYWRIGHT=path/to/playwright-core/index.mjs node bench/page.ts site/index.html ./hbiy fleet chromium firefox webkit
```
