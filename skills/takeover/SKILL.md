---
name: takeover
description: Finish a teammate's PR, branch or agent handoff when asked to take over, rescue or clean it up for delivery. A review request alone stays read-only.
---

# Take over an engineering change

Own the outcome and preserve the contributor's work. Start with the PR, linked issue, conversation, review threads, later corrections and current branch. In T3, read a referenced thread before relying on it. Pin the source head and actual base. Account for uncommitted changes and verify which repository owns the behavior.

## Assess the change before editing

Use the assessment in `modernize` to check whether the goal still holds. Trace a representative workflow from its entry point through current callers to its source of truth. Judge the full diff independently.

1. What outcome did the contributor intend for users? Turn the evidence into a short acceptance checklist covering every affected workflow. Isolate any unresolved product decision for the operator.
2. Does the change create a competing source of truth for state, validation or a business rule? Identify the canonical owner.
3. Could an existing abstraction or platform primitive deliver the same behavior more simply?
4. Which changes could disappear without losing intended behavior or valuable coverage?
5. Would you recommend approval if you had written none of this code? Name the concrete blocker if the answer is no.

Use the answers to choose the smallest intervention. A recommendation is distinct from submitting a GitHub review.

- **Ready.** Prove the existing change. Leave good code intact, even if you would have written it differently.
- **Repair.** Fix concrete gaps at their owner. Consolidate only when both paths express the same invariant. Check other callers and failure behavior.
- **Trim or rework.** Separate required behavior from drive-by refactors, formatting churn, duplicate helpers, speculative layers and redundant tests. Remove incidental changes from your continuation while preserving intentional behavior, valuable coverage and unrelated user work. If the architecture moved, rebuild the smallest part that no longer fits.

## Continue safely

Prefer one PR. Continue on the contributor's branch when authorized to push there and the head still matches. Preserve their commits and add focused fixes. If access or ownership rules preclude this, use a separate continuation from the source commits, keep the original PR untouched and link it if publishing. Apply the global authorship rule through merge.

Re-read the source head and reviews before publishing. Incorporate concurrent work without overwriting it. Inspect the final base diff and compare changed files and line counts before/after for the same base. Explain any meaningful growth or behavior removed. Reproduce the original issue and prove each affected path, including real UI or integration behavior where relevant.

Use `file-pr` when publishing was requested, and honor the selected shipping mode. Takeover alone grants no merge, closure, public comment or replacement PR publication. Report the goal, what was already sound, what changed, proof, contributor credit and the smallest remaining decision.
