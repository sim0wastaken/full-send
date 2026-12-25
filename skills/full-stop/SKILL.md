---
name: full-stop
description: Use when the operator explicitly requests the "full stop" shipping mode or a PR ready for manual merge. Exclude ordinary emphasis and instructions to halt work.
---

# Full stop

Prepare the specified change for the operator's merge decision. Never merge, push to the base, enable auto-merge, enter a queue or delegate those actions. This boundary survives new commits, resumed work and CI notifications until the operator changes it.

Before editing an existing PR, before every push and at handoff, check the live PR state, queue and auto-merge. Stop if closed or merged. If already queued or armed, first disarm it where authorized for this task and verify. If that would override someone else's decision or cannot be done, pause before pushing and flag the immediate risk.

Finish the requested work on its task branch. Follow `file-pr` through readiness. Keep the PR open. A question calls for an explanation. An actual request for changes invalidates the affected proof until resolved.

Return the PR link, verified head, proof, review outcome, open/merged and draft state, queue and auto-merge status, and anything blocking a manual merge. Distinguish ready, awaiting approval and blocked.
