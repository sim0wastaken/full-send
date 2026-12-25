---
name: full-send
description: Use only when the operator explicitly directs "full send" for a specific change or PR, through verified merge.
---

# Full send

This mode authorizes merging the identified PR. Confirm the target and latest instruction before acting. Stop on a changed instruction, ambiguous target, material product decision or unverified requirement. No force pushes, blanket permission for destructive actions or extra releases.

Finish the requested work on its task branch. Follow `file-pr` through its readiness checks, including pre-filing review. Reuse an existing PR. If the operator switches to full stop, apply that skill immediately.

Immediately before merging, confirm the verified head again. Use the repository's merge method and pin the head with the host's `expectedHeadSha` or `gh pr merge "$url" --match-head-commit "$sha"` plus the appropriate method flag. Preserve contributor credit through squash. Never use admin bypass or enable unattended merge on future pushes. Where a queue is required, follow the queued PR through completion and reassess any changed head.

Read back the merged state and resulting commit on the intended base. Queued is still pending. Report the PR link, merge commit, proof and relevant tradeoffs. If blocked, identify the exact missing condition.
