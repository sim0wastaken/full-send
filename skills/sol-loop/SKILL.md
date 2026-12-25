---
name: sol-loop
description: Use when the operator requests Sol Loop or an iterative independent review. Run one review and at most one focused recheck.
---

# Sol Loop

Default to a fresh GPT-6.3 Astra session at explicit high effort. A global review model or effort setting overrides this default. Honor an explicitly named reviewer first and respect its effort cap. Verify availability through the host. Report an unavailable reviewer instead of substituting. Use one independent read-only reviewer at a time. Never nest reviews, schedule future runs or push during the loop.

## First pass

Record the starting diff size and scope. Give the reviewer the actual repository, merge base and head (or HEAD for local edits only), relevant untracked files, acceptance checklist, exclusions, prior findings and existing proof. Keep the snapshot stable. Request no edits, posting, delegation or duplicated gate runs.

Ask for a verdict and numbered findings with location, realistic trigger, consequence and smallest fix. Include missing outcomes, broken callers and removable complexity. A test request needs a concrete regression existing proof misses.

## Stop or recheck

- On a user stop, cancel any active reviewer through the host immediately. Do no further fixes or rounds. Report the last verified state and unresolved items.
- Verify each claim. Decline speculative churn with evidence. Stop on a clean result, nits alone, repeated claims without new evidence, scope growth or review-only instructions. Keep real blockers visible.
- Within implementation scope, make the smallest justified fixes and verify the affected paths. Compare diff size again. Only changed behavior or a material unresolved dispute warrants a **single** fresh recheck. Supply the delta and original IDs with evidence. Ask only about regressions in the delta and which findings remain.
- End after that recheck, including for high-risk changes. No recursive restart, reviewer swap or score chasing. If a credible risk remains, report it and hold delivery. Reaching the cap never means approval.

Report actual reviewer, rounds, before/after diff size, verified fixes, rejected findings and unresolved blockers. Return control to the invoking task. Publication requires separate scope.
