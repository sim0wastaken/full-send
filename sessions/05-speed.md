# 05 / “Phase 4, can it ship before phase 3?”

This time the parent selected **Gemini 4 Neon**. T3 recorded 12 direct child starts in that thread, four selecting Opus 5.5 and eight selecting GPT-6.2 Sol on the first run. Separate follow-on sessions are outside that count.

## Start with an unreasonable target

**Verbatim**

```text
Recent sessions worked to improve performance and reduce costs.
I think we still have HUGE room for improvements to get everything down to single digit ms or even sub-ms speed, without increasing costs, actually, reducing them.
I am open to bold ideas and boiling the ocean. There might be some bad architectural and infastructural patterns that solidified over time and they might span all the way frontend->backend->db->infra/deployment but I can't easily spot them.
Let's do better now.
```

The agent laid out four phases. The third involved an infrastructure move. The fourth involved keeping a working set in memory so common interactions could finish without another network request.

**Redacted**

```text
Crystallize everything so this can be easily picked up by multiple sessions later
I want Phases 1 and 2 to be executed immediately.
Phase 3 I want to think about it later.
Phase 4, can it ship before phase 3?
[... cut ...]
```

That last question saved the team from treating a numbering scheme as a dependency graph. Phase 4 could ship on the existing infrastructure.

## What the profiling found

**Database.** In an 11,000-conversation synthetic test, the query planner expected one row for an unscoped search. A reusable plan picked a nested loop with roughly 39.5 million comparisons. Planning for the actual inputs and materializing the matches changed the common-word search from **30,016 ms to 11.0 ms**. Buffer accesses fell from 6.35 million to 1,117. The engineering record reports zero differing rows over 7,802 paired comparisons using `EXCEPT ALL`.

The adjacent count query already took 19.7 ms. The team left it alone. That avoided a projection and a pile of triggers. This is the least spectacular result in the story and one of the most valuable.

**Browser.** A separate synthetic workload used 16,000 conversations, warm development servers and a 390 px WebKit viewport. Opening the backlog went from two server requests and 107 ms to zero requests and 48–56 ms. Selecting the page in memory took 16.7 microseconds over a smaller 840-row working set. First visible row on landing still took 1,040–1,203 ms. You can quite honestly get a microsecond result and still make a person wait a second.

## Refuse the premature victory lap

**Verbatim**

```text
how well did phase 4 do?
```

The agent gave the work 8.5/10. The next message was considerably shorter than the review.

**Verbatim**

```text
Fix all the gaps and rough edges yourself until we can be happy as fuck to merge it
```

**Verbatim**

```text
Go ahead with the merge.
After this my last question is: how many phases did we ship in staging and with which results? What is not shipped yet instead?
Ideally only phase 3 should be the only thing left deferred.
```

**Verbatim**

```text
Phase 2 leftovers and phase 4B leftovers - why not completed?
```

**Verbatim**

```text
Update roadmap and task another session to do 2B end to end. Once that finishes, task another one to do the CLS end to end and once that finishes, another one does 4B end to end
```

The follow-ups were intentionally sequential. The session reported all three on staging roughly 6 hours 26 minutes after the routing prompt. It explicitly said production had not moved. The next instruction came later.

**Redacted**

```text
promote to main.
conclude with a summary of all the measured improvements we achieved overall. did we terminate all the phases except [infrastructure move]?
```

The release report checked serving revisions and health, left the infrastructure move deferred and identified optional residual costs. The staging report and the production report were separate messages. The measurements above are from the engineering benchmark record, not a production percentile claim.

## Repeat the experiment elsewhere

Write down the one interaction, the dataset shape, the cold or warm state and the expected rows. Count browser requests, record the plan with actual row counts and compare old and new results including duplicates. Keep the network, database and render measurements separate. If the fix looks miraculous, first ask which boundary disappeared from the timer.

[Next · Can we stop paying for the same check?](06-ci.md)
