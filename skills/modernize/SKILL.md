---
name: modernize
description: Reassess and update an aging PR or branch against its intended base, including requests to bring it up to date or rebase it.
---

# Modernize a PR

Fetch the actual target base and head. Record both SHAs and their merge base. Read the goal, full diff, reviews and relevant changes since divergence. Inspect moved call sites, deleted paths, API and data changes, new ownership boundaries and overlapping open or merged PRs. Check whether the original problem still reproduces. A clean merge can still revive obsolete behavior.

Choose before writing. When another skill requests only this assessment, return the decision without updating anything.

- **Obsolete.** Show where the outcome already shipped or why it no longer applies. Leave the branch and PR intact.
- **Rework.** The outcome matters but the implementation now conflicts with current design. Identify the smallest viable replacement. Proceed only if the task includes rework.
- **Update.** The approach still fits. Protect dirty or shared work with an isolated checkout. Rebase an unpublished task branch on the fetched base. Merge base updates into a published branch. A request to rebase a published branch conflicts with the global no-rewrite default, so surface that choice before rewriting history.

Compare old and new intent with `git range-diff "$oldBase..$oldHead" "$newBase..HEAD"` where oldBase is the old merge base. Inspect the final three-dot diff and conflict resolutions directly, especially after a merge. Verify affected behavior. Recheck both remote tips before a normal push to an authorized branch. Reconcile concurrent commits first.

Report disposition, PR link, meaningful drift, verification, push state and remaining gaps. Never implicitly close, retarget, comment or merge the PR.
