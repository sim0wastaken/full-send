# Ship without becoming the dispatcher

A second machine can build another branch. It cannot give two releases exclusive access to one staging tenant. Decide who owns that tenant before splitting the work.

## The release I wish I'd coordinated differently

[Four sessions were waiting](../sessions/04-release.md). They merged about seven minutes apart into a target that needed seven to ten minutes to deploy. Each successful merge could reset the clock for everybody else. This was the order we needed.

1. Cut a candidate from the ready branches. Reserve one release owner and identify the target revision.
2. Run the quiet benchmarks while the environment is stable. Save the workload, latency and query counts alongside the build ID.
3. Run the large import. Measure when the first usable row appears as well as when the last one arrives.
4. Only then exercise a region change and its rollback. Moving the database in the middle of someone else's latency test ruins the comparison.
5. Check what actually reached production. Name the user action that now works and the item that did not ship.

## Choose a workspace

- Use a single checkout for a small fix. Let a read-only reviewer inspect its diff without editing it.
- Create an isolated worktree for an independent change. State the base revision, owned paths and shared contracts. Uncommitted parent edits do not follow a new worktree.
- Use another computer for a real constraint. Confirm the remote identity, code revision, credentials, runtime, device and disk capacity. Transfer context through supported handoff tools. Do not copy a running session database.
- Use completion notifications for long tasks. Cancel obsolete work before starting replacements. Never burn tool calls on `sleep` or `--watch` polling loops, and do not repeatedly run identical checks against an unchanged tree.
- Tie verification to the exact commit being shipped and pin the verified head SHA on merge (`--match-head-commit`). Use the staged workflow skills in [skills/](../skills/) (`file-pr`, `full-stop`, `full-send`, `council`, `sol-loop`, `modernize`, `takeover`, `catch-up`, `leaving-pr-comments`) to keep delivery and review boundaries explicit.

## Garden the workflow

**After shipping**, check the working trees, temporary branches, preview environments, background processes, test accounts, open grants and outstanding reviews. Attribute every resource to an owner. Preserve unmerged work and data with remaining value. Remove temporary resources created for the task.

**Once a week**, sample outcomes across hosts. Find one case where a reviewer caught something tests missed, one repeated instruction, one unnecessary handoff and one place the operator had to settle a technical detail. Ask whether a focused test, a clearer contract or deleting a tool would prevent recurrence.

**Prune at the source.** Keep general judgment in shared policy, local invariants in repository instructions, repeatable procedures in skills and mechanical constraints in tests or hooks. Remove a rule when another owner enforces it. A plugin that cannot justify its permissions or context cost is a candidate for removal. Check a fresh session after each change.

**Bound review loops.** If the same optional detail blocks two rounds, simplify it. When each round finds a different sequence, write the state transitions and tie-breakers. Recheck the changed behavior. Never use a review cap to ignore a real correctness issue.
