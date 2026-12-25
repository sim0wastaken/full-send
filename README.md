![FULL SEND • A skier writing code midair while three terminals fly off the mountain](assets/full-send.webp)

<div align="center">

**Two Macs. One Windows box. A Garmin. 253 child threads logged on one machine in 14 days.**

[Models I use](#what-i-actually-use-now) · [Read the sessions](#eight-stories-id-show-a-friend) · [Steal my setup](#steal-my-setup) · [Judge yours](#how-bad-is-yours) · [Starter rules](policy/GLOBAL.md)

</div>

## 00:00 · Me

> research a fuck ton about AI startups for VC due diligence and M&A where they operate for post-acquisitions. unleash everybody.

*Six agents start. Two of them get Opus.*

## 05:58 · Also me

> [BLEEP] NON USARE OPUS HIGH PER FARE RICERCHE

Italian for “DON’T USE OPUS HIGH FOR RESEARCH.”

[They cancelled both Opus jobs.](sessions/07-routing.md) I had given the computer exactly two words of staffing guidance and somehow felt betrayed.

---

I run [T3 Code](https://github.com/pingdotgg/t3code) across three computers. I can check on them from my phone. Then I gave an agent the whole night to get the whole thing onto [a ski watch](sessions/02-watch.md).

I wanted to know how far I could take this. So I went back through my sessions and pulled out **51 actual prompts**, including the ones I sent *after* the agent told me it had nailed it.

Here’s the entire opening prompt from the busiest parent in my sample.

**Verbatim**

> /goal complete the roadmap. gemini 4 neon is taked to improve the copywriting and all performance-related work. (the copywriting in the whole app sucks, everything is enigmatic, ctas are not clear, nothing is clear at the current state)

```text
1 parent
└── 43 distinct direct child threads
    ├── 37 Opus  ██████████████████▌
    └──  6 Neon  ███
```

Those are the first models selected. I can tell you exactly how many threads that prompt spawned. I can't tell you from those numbers whether a single button got easier to understand.

## What I actually use now

**GPT-6.3 Astra and Gemini 4 Neon do pretty much everything.** I open Astra by default. It's basically the only GPT I use anymore. I could give you a whole framework for why but honestly it's just so fucking nice to work with.

I give Neon the two jobs where I get the pickiest. Make [this interaction fast](sessions/05-speed.md). Make it obvious what the hell happens when I click this button. It's excellent at both performance work and copywriting.

My favorite handoff lately is when Neon makes something ridiculously fast and the diff is ridiculous too. I give **Astra and Opus**, or **Fable**, the working version and the benchmark. Sometimes Opus or Fable just need to see that the thing is possible. Once they've seen it work they can figure out how little code it actually takes.

I still bring Opus and Fable in to implement things, argue about architecture or give me a second opinion. For verification I'll grab a fresh Astra subagent, Neon, Opus or Fable. Yes, sometimes Astra checks Astra.

I used to have **GPT-6.2 Sol** review everything. Lately I'd ask it to check a fix and come back to find the other models three audits deep, fixing things nobody asked for. I was spending more time getting everyone back in scope than shipping the thing. 6.1 Sol and 6.2 Sol are the only other GPTs I still allow, and I barely use either.

[The handoff I use now](guides/02-agents.md#route-by-task) · [The old rules that explain the prompts below](reference/operator-policy.md)

## Eight stories I'd show a friend

| Start here | What happened |
|:--|:--|
| **01 [Full send. Again. AGAIN.](sessions/01-ski.md)** | Three attempts at the same skiing game in 99 minutes. 500 matching replays. I pressed W and slowed down. |
| **02 [My wrist is lying to me](sessions/02-watch.md)** | Five running on desktop, two in the local CLI. Guess which one the watch was checked against. |
| **03 [“how tf are we supposed to ask our people to swipe on PC”](sessions/03-swipe.md)** | I asked for Tinder at work. I got a green deploy and no way to undo a decision. |
| **04 [Everybody is waiting for everybody](sessions/04-release.md)** | Five cancelled deploys in 31 minutes. Then “take care of all the leftovers” scheduled another paid run. |
| **05 [Can phase four ship before phase three?](sessions/05-speed.md)** | A synthetic search went from 30,016 ms to 11 ms. What convinced me was the 7,802 comparisons. |
| **06 [Why the fuck did CI even run?](sessions/06-ci.md)** | We cut the median verification job from 543s to 173s. A second audit found 45 repeated image builds. |
| **07 [Unleash everybody](sessions/07-routing.md)** | The six-minute Italian incident, plus the exact model assignments for splitting a tools project between two sessions. |
| **08 [What is my AI psychosis score?](sessions/08-gardening.md)** | 9/10 for orchestration intensity. 5/10 for release coordination. Nine dev servers still running from folders deleted days ago. |

**36 verbatim. 15 with visible edits.** I kept the typos, shouting and changes of mind. Brackets mark cuts, substitutions and one bleep. The chapters mix selected exchanges with commentary and reported results. The ratings are a running joke. [How I counted everything](guides/05-prompts.md).

## How I parallelized the wait for staging

> each group becomes one single PR at most.

Fine. Then I let **each** session take its own change all the way through staging.

```text
Time between merges       ~7 min
Time to deploy staging   7–10 min
New merge                cancels the last deploy
```

I had built a distributed system whose main job was to stop itself from shipping.

Now the first session to take staging owns it through the production read-back. The others hand over reviewed commits and the behavior they need checked. If the deployed SHA moves mid-test, the owner says which measurements just became useless.

[Steal the replacement prompt.](sessions/04-release.md#the-replacement-contract) It's the one I wish I'd written first.

## Steal my setup

I took a lot from Theo and the way the T3 Code repo handles engineering. My favorite part of [the original policy](reference/operator-policy.md) is the rule for when your reviewer keeps finding one more thing. When every round uncovers a new failure sequence, somebody needs to write down what the system is supposed to do.

| What you want | Where it lives |
|:--|:--|
| My model picker, plugin lists and the three machines' conflicting defaults | [Settings I actually ran](reference/setup.md) |
| The six one-way links, phone pairing, startup and a script that checks a real peer read | [Fleet](guides/01-fleet.md) |
| Astra by default, Neon for speed and copy, Helium for fast lookups, Opus 5.6 and Fable for implementation and second opinions | [Agent files](guides/02-agents.md) · [Nine workflow skills](skills/) · [Session records](sessions/07-routing.md) |
| My alternative to three agents keeping three different memories | [Blank Obsidian vault, nine skills and write guards](guides/03-vault.md) |
| Who gets to touch staging, what counts as shipped and how to prove it | [Release rules](guides/04-shipping.md) · [Verification](guides/06-verification.md) |

### Get the files without giving anybody the keys

On macOS or Linux with Python 3.11+, Bash, Git and jq, run this in a parent directory where both folder names are free.

```sh
git clone https://github.com/sim0wastaken/full-send.git
cd full-send
python3 tools/verify.py
python3 tools/stage.py ../fleet-demo
```

Open `../fleet-demo/global/`. You'll find **AGENTS.md**, **CLAUDE.md**, **GEMINI.md**, and the nine workflow skills (`skills/`) rendered from [one policy](policy/GLOBAL.md). The other folders hold project instructions, example settings (`claude.json` keeps 365 days of transcripts via `cleanupPeriodDays: 365`) and an empty vault. The generator refuses to overwrite a folder. It leaves your live configuration alone.

The aggressive permissions in [reference/](reference/) stay out of the generator. Somebody yelling “push everything everywhere” is a terrible permissions system.

## How bad is yours?

![Pain 32 out of 100, grade C, Percussive maintenance. A pixel-art yeti chases a skier down a slope above five habit bars. 4,706 agents, 113 at once, 41.3B tokens.](hbiy/web/card.png)

Here's the part I used to do by hand. Find the first place the agent said “done.” Read the very next thing you typed.

If it was “open it on your phone,” put that in the acceptance test. If it was “who moved staging,” pick a release owner. If it was this, maybe change the model picker.

> opus xhigh for reading a website? wtf are you doing with my tokens

`hbiy` automates that audit across your Claude Code and Codex log folders (`~/.claude/projects`, `~/.codex/sessions`, and `~/.codex/archived_sessions`). Open [**the page**](https://sim0wastaken.github.io/full-send/) (one offline file, works with Wi-Fi off, with time-window filtering and one-click copying for reports and rules) and drop them in, or grab the native CLI from [GitHub Releases](https://github.com/sim0wastaken/full-send/releases) ([source and full numbers](hbiy/README.md)).

It's written in [the Blood programming language](https://blood-lang.org) (from the team behind OpenCode, public since 22 December 2026) so the compiler refuses to build if log text can be stored in the report, and one engine builds both the native CLI and the offline page. Every pull request that touches it runs 22 planted bugs: 4 stopped by the compiler, 18 caught by tests.

Beyond the five headline axes, `hbiy` breaks down failures by tool kind (shell, edit, look, other/MCP), flags repeated check or build commands without a recorded edit, sleeps of at least 10 seconds and GitHub CLI watch commands, counts cached reads separately from fresh input, cache writes and output, tailors rules to the measurements, exports zero-PII `--json` for scripts and agents, and compares before/after around `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `GLOBAL.md`, or `policy/GLOBAL.md` with `--since-rules`.

In my baseline run on 12.4 GB of logs, it finished in under a second on my laptop and gave me **32/100, grade C, “Percussive maintenance.”** A rough grade doesn't mean you're a bad engineer: the criteria in [`hbiy/core/verdict.blood`](hbiy/core/verdict.blood) are brutal on purpose (half the score is your worst habit, and failed calls cost points above 1 in 100), and trying big, useful things wastes some tokens. Pain runs 0 (clean) to 100 (awful), grading habits in the logs so you can cut avoidable waste and beat your own number.

Up to a quarter of my tokens went to four habits. Some of those calls may have been needed, so that quarter is a ceiling, and cached context costs less, so it isn't a share of my bill. My favorite receipt buried in there: one agent sent 511 different requests to the same tool in 26 seconds while every reply told it to wait 60 seconds.

If you also want delegation counts from a local T3 Code database (read-only, no message text, schema 0.1.16, [counting rules](guides/05-prompts.md)), run `python3 tools/retrospective.py --days 14`. In my two-week sample on one machine, 37 parent threads produced 289 delegation records and **253 distinct child threads**.

[Read the retrospective that changed my global files →](sessions/08-gardening.md)

---

Independent project · [MIT](LICENSE) · The cover is AI-generated. Keep your own transcripts, vault contents and connection files private.
