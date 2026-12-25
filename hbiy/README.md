# How bad is yours?

Your agents leave gigabytes of logs. `hbiy` reads all of them, tells you what your fleet is actually like and writes the rules that fix it. Then it checks whether the rules worked.

```text
  PAIN 32/100 (higher is worse)  GRADE C  The whale watcher
  150k tokens of context. The answer was "ok".

  Premature victory  █████░░░░░░░░░░░░░░░ 22
  1178 "done" claims. A person answered 248. The other 930 are unknown and count for nothing here.
  38 of the 248 answered needed a follow-up: 15.3%, 95% interval 11-21%.
```

That one is mine: 6.9 GB of Claude Code and Codex logs in 0.36 seconds.

## Run it

You need [Blood](https://github.com/anomalyco/blood) 0.0.23 and Clang 16 or newer.

```sh
cd hbiy
blood pkg fetch
blood build hbiy.cli.main -o ./hbiy
./hbiy                      # judge everything
./hbiy --days 14            # judge the last two weeks
./hbiy --models             # add a table per model family
./hbiy --out .              # also write the card (PNG and SVG) and hbiy-fixes.md
./hbiy --skip acme          # leave a client out
```

Paste one block from `hbiy-fixes.md` into your `AGENTS.md` and commit it. Two weeks later:

```sh
./hbiy --since-rules path/to/repo      # equal stretches before and after that commit
./hbiy --compare 14                    # or: the last 14 days against the 14 before
./hbiy --compare 2026-12-10 --out .    # or: around a date, with a card
```

If the number didn't move, delete the rule.

## What it looks for

| Habit | Evidence | Out of |
|:--|:--|:--|
| Premature victory | You chased the rest or disputed it after "done" | "Done" claims you answered |
| Thrash | Failed tool calls, streaks of three or more, blind reruns | Tool calls with a result |
| Context tax | 150k+ tokens in, under 200 out. Warm caches gone cold | Model calls |
| Fleet pileup | Two agents changing one file in the same hour, threads that just stopped | Files changed per hour, threads you started |
| Overqualified | A frontier model spending a call only on reading or searching | Frontier calls |

A habit with too little data gets no number, and a fleet with fewer than three measurable habits gets no score. Fleet size is shown and never scored. The thresholds are my opinion and fit on one screen in [`core/verdict.blood`](core/verdict.blood).

`--models` shows a rate only with 20 or more observations, always with a 95% interval, and says so when the intervals overlap. `--compare` says "better" or "worse" only when the interval of the difference excludes zero. Both intervals are widened because replies within one session resemble each other.

## Your text stays yours

The program is read-only and offline. Some of that is enforced by the compiler, some is tested, and you should know which is which.

**The compiler refuses to build it if:**
- `Event` or `Report` gets a text field. Every log line passes through the first and every number on screen comes from the second.
- Any of its packages use the network or start a process. None declares the permission, and adding it is a visible line in a package file.
- The engine touches the disk, the clock or the environment.

**Tests check that:**
- Swapping every secret in a generated log gives identical output, byte for byte.
- `--skip` drops a project by its folder name and by the working directory written inside the log.
- A figure too thin to show is also missing from the SVG's hidden description.

**Neither covers:**
- The decoder has to read your text, so a bug there could still turn text into a wrong number.
- `--since-rules` uses Blood's git package, which has permission to call foreign code for directory listings and diffs.
- The counts are real. The card says how many agents you ran and how many tokens they used, so look before you post.

With `--skip`, a log that never names its project is left out too, and the report says how many.

## In a browser

The engine also builds as a WebAssembly module with **zero imports**, so the module itself can't reach a network, a disk or a clock. The page that loads it still can. There is no page yet.

```sh
blood build hbiy.wasm --emit cdylib --target wasm32-unknown-unknown --opt 3 -o hbiy.wasm
node bench/wasm.mjs hbiy.wasm ./hbiy ~/.claude/projects ~/.codex/sessions
```

This needs `wasm-ld` from LLVM. Point `BLOOD_WASM_LD` at it if it isn't on your path. The script fails if the module has an import or if its card differs from the native one. Close your agents first: a log that grows between the two runs is a mismatch.

## What it gets wrong

- "Done" and "needed a follow-up" are word lists in [`core/phrases.blood`](core/phrases.blood), in English and Italian. On my logs 31 of 38 flagged replies were real. In a fresh sample of 60 unflagged ones, 8 should have been flagged, so it finds roughly half. Read the rate as a floor.
- An edit made through a shell command doesn't count as an edit.
- A non-zero exit counts as a failure, so a `grep` that finds nothing counts too.
- `--compare` shows what changed, never why. You also changed models and tasks.
- Only Claude Code and Codex logs. T3 Code runs both, so its threads are already in there.

## Work on it

```sh
blood check && blood test
python3 bench/sabotage.py "$(which blood)"   # plant 12 bugs, require all 12 to be caught
python3 bench/oracle.py                      # recount the structural numbers in Python (3.11+)
```
