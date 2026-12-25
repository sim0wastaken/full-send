---
name: leaving-pr-comments
description: Draft or post concise attributed GitHub PR comments, inline reviews and replies, including explanations before resolving feedback.
---

# Leave a PR comment

Post only if the operator authorized a public reply or review on this target. Otherwise return a draft. Review, takeover and filing alone do not authorize a message. Check the latest head, existing replies and the exact thread before posting.

Start agent-authored comments with a GitHub note, followed by a blank line and the reply.

```markdown
> [!NOTE]
> **<actual model name> on behalf of <operator>**

<conclusion and evidence>
```

Use the harness if the model is unknown. Use requested verbatim text unchanged when instructed. Keep PR descriptions and commit messages separate.

Lead with the finding or disposition. Name the user consequence, cite the relevant line, reproduction or check and give the smallest actionable change. Separate blockers from suggestions. For a fix, link its commit and say what was verified. Omit filler, private context and secrets, including in quotes and captures.

Prefer one coherent review, anchor inline feedback to the current diff and reply in existing threads. Use host PR tools where available. Confirm the posted URL or ID and read back the text before reporting success or retrying. Resolve only when authorized and the issue is addressed. Never infer approval, dismissal or resolution from permission to comment.
