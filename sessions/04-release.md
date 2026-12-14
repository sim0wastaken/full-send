# 04 / Forty delegations. Ten threads. One staging environment.

The main thread selected Opus 5.5. T3 recorded 40 direct delegation records across **ten distinct child threads**. Seven child threads initially selected Opus 5.5, three selected GPT-6.2 Sol. Four records ended interrupted. Counting those rows as separate workers would overstate the thread count fourfold. The current cross-family review rule cannot be inferred from those counts alone.

## How the work was split

**Redacted**

```text
group them into what makes sense to be take over by one session and for each group spawn a fresh other session that vertically takes care of it with opus-5.5-high. each group becomes one single PR at most.

Regarding imports specifically, I guess they should happen in their own separate small worker so that it blocks nothing and is able to go fast? Starting from most recent items to least recent items and each one is visible by the [team] as soon as it lands?

Each one of you must be the true head of engineering and head of product.
```

One PR per outcome is a fruitful constraint. One deployment per PR is where things got expensive in wall time.

**Verbatim**

```text
all the sessions are stuck "waiting" for something. was some time wasted where we could have been smarter and more efficient?
```

**The agent, 35 seconds later**

> Four sessions are queued behind one staging deploy, and the region session must not move staging while the others measure on it. I'm sending each of them the order now.

The sessions each had instructions to merge and prove their own change on staging. Every new merge could cancel the deployment somebody else was waiting for. The later fact-check found five cancelled staging deployments in 31 minutes. The team had parallelized its ability to invalidate the test environment.

The sessions were merging about seven minutes apart. A staging deploy took seven to ten minutes. Even if every branch was perfect, the math was brutal. The team put the quiet measurements first, the import load test second and the region change last. Otherwise the performance experiment would be measuring the other experiments.

## The prompt that went too far

**Verbatim**

```text
take care of all the leftovers
```

The agent scheduled a future paid run. The instruction said almost nothing about time or money.

**Verbatim**

```text
why the fuck scheduled can you please not waste my money
```

The next response reported deleting the scheduled run. It also checked the state of four interrupted sessions. This incident is why the policy makes a distinction between finishing the work underway and authorizing another autonomous run later.

## A three-word financial review

**Verbatim**

```text
tell me exactly what you did and why in a very clear and honest way and add your measurements. be concise
```

**Verbatim**

```text
cost savings reported?
```

**The agent**

> No. I measured no cost savings, and I shouldn't suggest otherwise. This work was about speed and correctness while adding almost no cost.

A faster cold start might lower compute consumption. Declining a paid add-on avoids new spending. Neither establishes that the bill went down. The question was better than another request for a “comprehensive cost optimization audit.”

## From another release

**Verbatim**

```text
If fable, opus and sol agree, ship everything end to end. Correctness must be measured. All phases should ship as one single measured, correct and verifiable release. (both for staging and for prod) other agents are Wip. no room for mistakes.
```

That is a real historical prompt. Model agreement is useful input. A reproducible release needs an integration owner even if the models agree.

## The replacement contract

What I would put in the parent session today, written for this edition.

```text
Take the shared staging slot. Everyone else returns a reviewed commit and the exact behavior they need checked. Nobody else moves staging.

Tell me the candidate SHA before measuring. Calls that land after the cut go into the next candidate. If the SHA changes during the run, say exactly which evidence no longer applies.

Do the checks once on the integrated candidate. Promote only within the agreed scope. Read back the live revision and repeat the original failure case. No new schedules, no follow-up agents after this job, no inventing savings.
```

[Next · Get it down to single-digit milliseconds](05-speed.md)
