# Build a vault that survives the session

The repository owns current implementation and operations. The vault owns decisions and lessons worth retaining after the code changes. Shared knowledge bases have their own audiences. A private note never becomes team material by default.

## Start with a blank vault

Run the staging command in the README. Open the resulting `vault` directory in Obsidian or another Markdown editor. Initialize a new Git repository there. On a fresh macOS or Linux clone with no existing pre-commit hook, install the staged guard as follows.

```sh
git init
chmod +x .githooks/pre-commit .claude/hooks/*.sh .codex/hooks/*.sh
ln -s ../../.githooks/pre-commit .git/hooks/pre-commit
bash .claude/tools/test_write_guard.sh
```

If the repository already has a hook manager, integrate with it instead. Check the actual hooks path. The agent guard needs jq and Bash. It can miss shell edits, unsupported tool payloads or writes outside the expected working directory. Check Git changes independently. The commit guard protects staged changes, not uncommitted content. Git history, backups and synchronization solve different problems.

The staged CLAUDE.md owns this vault’s instructions. AGENTS.md points to it. The generated Claude and Codex files register the write guard. Review the hook before trusting it and verify support in your installed clients. The example uses a Git-root lookup in the Codex hook. On Windows, use an environment with Bash and jq and verify path handling before relying on it.

## Practice once with fictional data

1. Save a note in `inbox` saying “The export timed out after 30 seconds. We agreed to move it to a background job.” Include the date and source.
2. Run `/ingest`. Check that the source moved into `raw`, a linked wiki entry cites it, and the decision is distinguishable from the observation. Log the ingestion and stage only the affected files.
3. Add a second source saying that the actual timeout was 60 seconds. Keep both records. Flag the disagreement and cite each source. Ask `/query` which figure is supported.
4. Use `/crystallize` to explain why an asynchronous export was selected and what evidence would change that decision. Keep live job state and deployment details in the product repo.
5. Run `/lint` in report-only mode. Fix missing sources, broken links and stale next actions. Keep a single commit per ingestion, with its own log entry.

## Daily and weekly routines

Start with `wiki/hot.md`, `memory/OPEN.md` and `memory/PREFERENCES.md`. Keep the briefing short enough to read each time. Write one dated next action for each unresolved outcome. Refresh the context note explicitly before stopping. The starter has no automatic session capture.

The generated `.agents/skills` and `.claude/skills` directories contain the same nine concise recipes. Use `/today` for a daily note, `/meeting` for decisions and owners, `/new-domain` for a new subject area, `/tech-digest` for evidence-backed updates and `/weekly-review` to close the week. Skill discovery depends on the harness. Read the corresponding SKILL.md directly if needed.

Before syncing a second device, check the owner and destination with one harmless note. Avoid two competing sync tools writing the same files. Recreate local plugin credentials per device and keep them outside Git.
