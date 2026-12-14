# 08 / The AI psychosis score

## The complete retrospective prompt

**Verbatim**

```text
Analyze all of my latest sessions.
How good was I? How good were my agents? Where did we get stuck? Where did we waste time? What is my AI psychosis score?
```

The first pass covered 18 user-started sessions and looked at the closing activity of 132 agent-created threads. The most useful finding was that review and release coordination were doing very different things to throughput.

**Verbatim**

```text
extend the analysis horizon over the past two weeks and report back again
```

The longer pass screened **140 user-started threads** across two computers and sampled 115 agent-created threads. Its subjective scores were 8/10 for the operator, 7/10 for the agents, 9/10 for independent review, 5/10 for release coordination and **9/10 for orchestration intensity**. “AI psychosis” was the running joke about how often a human had become the job scheduler.

The agents were good at finding bugs. The human kept having to tell them whose turn it was to deploy.

**Verbatim**

```text
Fact check everything and report back with what matters and actionable steps (most likely means editing a few lines of md files regardless of globals and repo-level appropriately)
```

The fact-check caught two misattributed incidents and some recommendations that had already been implemented. That's why I wouldn't give an agent a retrospective and immediately tell it to edit every repo.

The resulting policy change had four parts.

1. Prove one real user journey with the actual identity, provider and measurement tools before splitting a new integration.
2. One coordinator owns the shared environment, publication and production read-back.
3. The session creating a temporary resource owns its cleanup.
4. “Finish everything” does not authorize future paid runs or extra autonomous projects.

## Another thread, earlier that day

This was the longer prompt that shaped the files the retrospective later amended. Here it is in full.

**Verbatim**

```text
We worked a lot on this repo and many others and here are a few things I learnt along the way that I want to implement tastefully in the global agents.md and repos agents.md (agents.md and claude.md must be synced).
Lessons
Flaky tests suck and must be fixed
Group things into one single PR and one or few commits.
Clean up claude/codex built in memory and disable, code and repo docs are the SSoT, built in memory from claude and codex goes stale quickly and is often more harmful than good. Check if anything is worth saving.
Clean up all code comments
Get rid of ADRs for closed deferred
Get rid of closed BLOCKERS
Get rid of docs that are of closed past work by sending them to archive (never read during work unless for specific reasons)
Do not re-run checks on whole thing, only read the actual diff and test for what is truly affected. Minimise running checks as much as possible. Running gates multiple times from subagent to parent agent (one, consistent, the one that makes the most sense)
Avoid PR merge trains/locks. When multiple sessions are shipping, streamline as much as possible into as few PRs as possible.
Missing consistent deployment runbacks/DRY,SRP,SSoT docs easily retrievable every time, cause
Need to introduce Domain driven docs/ folder
Need to introduce Glossary of terms

I want to take a lot of inspiration from Theo Browne and the t3code repo because it's a vey good example of how things should be done in this era.
All of my work should push me harder and make me learn and grow as an engineer and founder.

Opus-5.5 should do most of the coding work and UI. 6.2-sol reviews (the rule is that the reviewer is always another model family and never self-review). fable joins only where opus+sol get stuck. neon joins where fable gets stuck or when I say it.
```

**Verbatim**

```text
good, add that correctness must be measured and performance is important

codex is faster and cheaper for computer use so prefer that.

Rules for PRs: inspire from t3code repo so that they are easy to understand and honest. UI work must include screenshots of before/after.
Complex features should include a video of the agent testing the working feature E2E.

nothing is impossible so we shouldn't be scared of boiling the ocean when it truly pays

once all done then push everything everywhere.
```

**Redacted**

```text
can you spin up a session on my other laptop [host] instructed with ALL of these learnings and teachings so that the other laptop is updated in the same discipline too?
```

Both machines later passed their local consistency checks. They still had **different revisions of the global policy**. One had an extra line of UI references and extra CLI notes. A renderer can prove every target matches its local source while the two sources disagree. Compare the source revisions across machines too.

## A less glamorous part of gardening

**Verbatim**

```text
did you remove everything regarding gitnexus from all my agentsmd and claudemd and repos? I dont want pollution
```

**Verbatim**

```text
the remove gitnexus change is important so bring it here and fold it in correctly ensuring it's truly proper. work in your own isolated worktree as other sessions are WiP
```

**Verbatim**

```text
clean up all merged branches/worktrees that are not needed anymore. align local checkouts properly.
```

The cleanup report counted 58 removed worktrees and nine development servers still running from folders deleted days earlier. It also kept active sessions and branches with unique commits. A dirty checkout deserved inspection even if its PR looked merged.

The highest-value thing to put in the weekly brief is a disagreement. What did the agent say was finished that the operator had to open again? Go to the actual exchange. Change the narrowest instruction, the test or the ownership boundary that would have prevented it.

[Read the original engineering policy with identifying lines removed](../reference/operator-policy.md) · [Run the local retrospective](../guides/05-prompts.md)
