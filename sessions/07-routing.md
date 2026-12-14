# 07 / “unleash everybody” lasted six minutes

These are older exchanges. [Here’s who I give the work to now.](../README.md#what-i-actually-use-now)

## Research session

**Verbatim**

```text
research a fuck ton about AI startups for VC due diligence and M&A where they operate for post-acquisitions. unleash everybody.
```

The agent opened six research lanes. Two went to Opus. Five minutes and 58 seconds after the brief, the next instruction arrived.

**Redacted**

```text
[BLEEP] NON USARE OPUS HIGH PER FARE RICERCHE
```

Roughly, “Don't use Opus High for research.” The session reports cancelling the two Opus tasks and handing those topics to Neon. The remaining work continued. The important distinction was that the user wanted breadth, and the orchestrator had inferred permission to spend the most expensive reasoning on collection.

A separate session got an even shorter correction.

**Verbatim**

```text
opus xhigh for reading a website? wtf are you doing with my tokens
```

## Where the bigger models earned a place

Here is a much more detailed assignment from an earlier tools project. I cut the product contract. The assignment still shows what each model should own and the instruction to resist making more work out of the split. Historical model choices differ from the later global policy.

**Redacted**

```text
split the work into two session, you and spawn another one

both of  you start closing all gaps with the rules

These are rules for every phase, not a phase of their own.

[... cut project-specific tool rules ...]

sol reviews and provides codebase research / facts.
fable-medium implements big slices end to end.
astra gives final review before landing in staging
don't over split work, optimize running gates/checks/reviews and unify rather than over-split to reduce wall clock and efficientize token spend.

engineering and design both want their equal vertical attention.
tasteful. dry, srp, ssot. no room for mistakes. full send.
```

The parent took the contract. The other session took the view and staging check. A research child measured the existing gaps. The two sides then had to answer a concrete question together. Why did the UI offer actions the capability layer would immediately refuse?

A useful way to spot this failure is to pick one disabled action and one allowed action. Ask the view and the server to explain their answers independently. Then change the underlying record between the read and write. The answer has to survive that race.

## When I wanted two independent passes

**Redacted**

```text
have 6.2-sol go and find all things that might break in prod when we start having many users at [client]'s scale. have opus-5.5-medium do that as well and gather all findings.
this pass should be related to engineering and architectural and systems design work that concerns me, independent from the features and open PRs and all WiP.
```

A scale audit can reveal a problem no open PR will touch. Ask each reviewer for the first failing workload, a way to reproduce it and a counterexample that would prove the finding wrong. Combine findings after both have committed to their own diagnosis.

## How the routing actually evolved

**Verbatim**

```text
build everything that wasn't built and have 6.2-sol verify correctness and opus-5.5 for UI taste and brainstorming. only best decisions. full send. engineering must be perfect but design must be perfect too. literally the best experience ever.
```

**Verbatim**

```text
let's not stop the research here. boild the ocean and explore weird unthinkable angles that could work. i'm open to both stupid and bold ideas
```

The first is a role assignment. The second explicitly asks for strange alternatives. Neither is permission to manufacture work until all quotas have been used. [The later policy](../reference/operator-policy.md) names the escalation ladder, effort ceiling and conditions for using another family.

[Next · The retrospective that changed the global files](08-gardening.md)
