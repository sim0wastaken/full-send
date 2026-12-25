---
name: file-pr
description: Open or update a GitHub pull request, including CLI upload and verification of screenshots and video. Also used by both shipping modes.
---

# File a PR

## Before publishing

1. Confirm the repository, intended base and exact head (including fork owner). Look up the PR by head and base, including recently merged or closed work. Update an existing open PR in place. Check for duplicate or superseded work before creating anything.
2. Fetch the base and review the complete three-dot diff, new files, callers and current review requests against the original goal. Apply global branch hygiene. Keep unrelated edits out. Recheck the head before pushing and incorporate concurrent changes safely.
3. Review before filing. For substantial changes, use the global cross-family review rule when allowed. An existing review, Council or Sol Loop covering this diff counts. Verify real findings yourself, fix them and run the focused final proof once. Carry evidence forward for unchanged code. Identify unverified requirements explicitly.
4. Follow the target repo's template and apply the global audience check to the complete PR, including proof.

## Publish once

Use a plain Conventional Commits title describing the outcome. Lead with the user's problem in one or two sentences, then how the fix works and any intentional exclusions. Under **Verification** give the repro, commands, observed results and limits. Include `Tests kept: none` when appropriate. Keep human credit, existing discussion links and useful evidence. End with the actual writer models and harnesses in human-readable form. Use the harness alone if the model is unknown.

Open a ready PR. In T3 use its PR tools for creation, editing and read-back, respecting its linking rules. Use the CLI below for attachments when the host lacks a file input. Outside T3 use `gh`. Read back the live URL, base, head SHA and body. Filing alone ends here. It never authorizes comments, approval or merge.

### Attach proof from the terminal

Check the target repo and account. Use the standard `gh` CLI on every machine. Confirm `--attach` in `gh pr create --help` or `gh pr edit --help`. Keep captures in a private scratch directory. Choose one path, including only relevant files.

```bash
# New PR with gh
gh pr create --repo "$repo" --base "$base" --head "$head" --title "$title" \
  --body-file "$proof/pr.md" --attach "$proof/before.png#Before" \
  --attach "$proof/after.png#After" --attach "$proof/demo.mp4"

# Existing PR
gh pr edit "$url" --attach "$proof/before.png#Before" \
  --attach "$proof/after.png#After" --attach "$proof/demo.mp4"
```

Confirm every expected upload has a GitHub asset URL and no local references remain. Never commit PR-only captures into the repository.

## Readiness for full stop and full send only

After publication, inspect current CI, human reviews and outstanding threads. Address actionable issues, prove the affected behavior and refresh evidence after pushes. Do not start a separate bot-monitoring workflow. If required work is pending, follow host PR watch/unwatch instructions.

Fetch again. Confirm the PR is open, ready, mergeable, current with its actual base and still at the verified SHA. Require complete proof, required checks and approvals, no outstanding change requests or unresolved blockers. Reassess moved heads or bases before continuing. Never bypass protections or treat a pending result as success.
