# Read the prompts like a session log

The code blocks labeled **Verbatim** are complete user messages from T3. Outer whitespace and trailing spaces on each line are trimmed. **Redacted** means there is an explicit bracketed replacement or cut. These remove private names, links, screenshots, repository identifiers, device specifics, operational details or pasted material. One expletive is replaced with `[BLEEP]` in session 07. The README repeats a few lines from the chapters. Each original message counts once. The writing inside those excerpts is otherwise unchanged. A few show the original mixing of languages.

Subjects such as Claude, T3 Code, Garmin, Vercel and public engineering references remain because they are part of the technical discussion. Personal accounts, private URLs and real project titles are omitted. These are selected messages. Replies are condensed except for short attributed quotations. Related exchanges from different sessions are labeled. The watch chapter groups the writing prompts by topic. The chapters omit connecting turns. Relative times describe time between messages, including pauses. They are not inference benchmarks.

## Find a real prompt by what you need

| I want to… | Read |
|---|---|
| Push an agent past a polished but uninteresting first pass | [The three consecutive design briefs](../sessions/01-ski.md) |
| Catch two sources that agree for the wrong reason | [The stale watch report](../sessions/02-watch.md) |
| Tell an agent exactly why a feature feels like AI slop | [The first swipe review](../sessions/03-swipe.md) |
| Split the work, keep a single release and demand measured costs | [The staging pile-up](../sessions/04-release.md) |
| Ask for a big rewrite without committing to an infrastructure migration | [The four-phase performance request](../sessions/05-speed.md) |
| Question the workflow itself | [The shipping audit brief](../sessions/06-ci.md) |
| Give two sessions the same engineering invariants | [The full tools brief](../sessions/07-routing.md) |
| Turn session mistakes into durable policy | [The fact-check and gardening prompts](../sessions/08-gardening.md) |

## Run the count on your own T3 history

```sh
python3 tools/retrospective.py --days 14
```

The script reads a local T3 0.1.16 SQLite database in read-only mode. Use `--db PATH` for a different local copy. It queries app-owned subagent records and model selection metadata, skips native-provider subagents, and never opens the message table. It prints aggregate counts only. There are no network calls. It does not merge multiple machines' databases.

The sample on the coordinator showed **37 parent threads, 289 delegation records, 253 distinct linked child threads and two records with no child ID**. That leaves 34 repeated references to already-counted child threads. In one parent alone, 40 records mapped to ten child threads. Counting records as agents would have quadrupled that figure.

The time filter uses the start of each delegation record. The model comes from ordinal 1 of the linked child's runs. It is the selection recorded for that first run, which can differ from what executed later. The family table weights records, including repeated references. The chapters use distinct child threads within the described parent unless explicitly stated. No claim about concurrency, productivity or spend follows from those numbers.

## The second half of the review is manual

Pick a thread you remember rescuing. Find the first sentence where the agent said it was done. Now find your next message. Did you ask it to open the actual screen, check what reached production, notice the missing accounts or cancel something you never requested?

Use [the three original retrospective prompts](../sessions/08-gardening.md) in order. Withhold the policy edit until the fact-check. Verify the proposed rule against a second session where it might have made things worse. A global rule that saves one incident and punishes every routine request is expensive.

## Evidence limits

The stories use recorded user messages, agent reports and local run metadata. The performance figures were cross-checked against the engineering benchmark notes, the repeated-build finding against a shipping audit, and the watch's local versus remote behavior against its reader implementation. The examples describe historical work. There was no new deployment, benchmark run, hardware certification or invoice audit for this edition. Raw logs and private source links are intentionally excluded.
