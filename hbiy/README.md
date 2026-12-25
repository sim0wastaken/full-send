# How bad is yours?

Your agents leave gigabytes of logs. `hbiy` reads all of them, tells you what your fleet is actually like and writes the rules that fix it.

```text
  42/100  GRADE C  Self-inflicted DDoS
  You built a distributed system for blocking yourself.

  Premature victory  ██████████░░░░░░░░░░ 46
  1363 times an agent declared victory. A person answered 249 of them.
  50 replies had to ask for the rest: finish it, merge it, prove it. 14 said it was wrong.
```

That one is mine. 6.8 GB of Claude Code and Codex logs in 0.36 seconds. Higher is worse.

## Run it

You need [Blood](https://github.com/anomalyco/blood) 0.0.23 and Clang 16 or newer.

```sh
cd hbiy
blood build hbiy.cli.main -o ./hbiy
./hbiy                 # judge everything
./hbiy --days 14       # judge the last two weeks
./hbiy --out .         # also write the card (PNG and SVG) and hbiy-fixes.md
./hbiy --skip acme     # leave a client out
```

Post the PNG. Paste `hbiy-fixes.md` into your `AGENTS.md`. Run `--days 14` two weeks later and see if anything moved.

## What it looks for

| Habit | Evidence |
|:--|:--|
| Premature victory | An agent said done and your next message chased the rest or disputed it |
| Thrash | Failed tool calls, streaks of three or more, identical reruns, files edited to death |
| Context tax | 150k tokens of context for an answer under 200, warm caches that went cold |
| Fleet pileup | Agents alive at once, two agents in one file in one hour, threads that just stopped |
| Overqualified | Frontier models spending a call on reading, grepping or browsing |

The thresholds are my opinion. They fit on one screen in [`core/verdict.blood`](core/verdict.blood). The phrases that decide what counts as "done" and what counts as you being annoyed are in [`core/phrases.blood`](core/phrases.blood), in English and Italian.

## Your text stays yours

The program is offline and read-only. That is enforced by the compiler:

- Log lines become `Event`, a type that can't hold text. Add a `str` to it and Blood refuses to build: *"holds text, which never copies"*.
- Everything printed is made from `Report`, which has the same restriction, plus sentences written in advance.
- The package has no network capability. Adding a network call is a compile error.
- A property test swaps every secret in a generated log for a different one and requires identical output, byte for byte.

`python3 bench/sabotage.py "$(which blood)"` plants a leak, a network call and four other bugs in throwaway copies and checks that each gets caught.

The counts are still yours. The card says how many agents you ran and how many tokens they used, so look at it before you post it.

## What it gets wrong

- "Done" and "annoyed" are word lists. I checked them by hand on my own logs: about 10 of 14 disputes and 21 of 25 chases were real. That's a small sample, and I tuned the lists on the same logs.
- An edit made through a shell command doesn't count as an edit.
- A non-zero exit counts as a failure, so a `grep` that finds nothing counts too.
- Only Claude Code and Codex logs. T3 Code runs both, so its threads are already in there.

## Work on it

```sh
blood check && blood test
python3 bench/oracle.py     # recount the structural numbers in Python and compare
```
