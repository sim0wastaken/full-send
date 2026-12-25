# Configure the agents

## One policy, three entry files

Edit [GLOBAL.md](../policy/GLOBAL.md) once. The staging script places a short provider adapter before it and generates the following files. Compare before merging. Existing instructions, organization policy and repository requirements still matter.

| Generated | Usual destination |
|---|---|
| global/CLAUDE.md | `~/.claude/CLAUDE.md` |
| global/AGENTS.md | `~/.codex/AGENTS.md` |
| global/GEMINI.md | `~/.gemini/GEMINI.md`. Some Antigravity setups also discover `~/.gemini/config/GEMINI.md`. Link to the same file when appropriate. |
| global/skills/ | Shared engineering workflow skills (`file-pr`, `full-stop`, `full-send`, `council`, `sol-loop`, `modernize`, `takeover`, `catch-up`, `leaving-pr-comments`) synced into `~/.claude/skills/`, `~/.agents/skills/`, and `~/.gemini/antigravity/skills/`. |
| project/AGENTS.md | Repository root. Fill in the project-specific contract first. Keep the two small pointer files beside it. |

Check discovery from a fresh session. Ask each harness to name the project’s actual test command and point to its source. If an answer differs, check the working directory, instructions and local overrides before editing the prompt.

## Settings recipes

Treat each file as a partial example. Back up the current version, close the relevant app, merge reviewed keys and reopen. Keep provider-managed settings and trust decisions local.

- [Server settings](../config/settings.json) and [client settings](../config/client-settings.json) correspond to `~/.t3/userdata/`. Fast worktree checkout, compaction on return, manual workload placement and a quiet interface keep parallel work manageable. Check auto-pull before touching a dirty checkout. No automatic worktree deletion is configured here.
- Merge [worker](../config/worker.json) or [compute](../config/compute.json) over the client example on the respective host. A queued follow-up waits its turn. Steering changes the current task. Decide which behavior is appropriate before sending instructions.
- [Keybindings](../config/keybindings.json) contains 96 bindings with focus conditions. Useful ones include Mod+Shift+D for dictation outside the terminal, Mod+Enter to send and move on, Ctrl+Enter to steer a queued message, Mod+Shift+C to copy a reference and Mod+J for the terminal. Verify shortcuts on each OS.
- [Claude](../config/claude.json) targets `~/.claude/settings.json`. [Codex](../config/codex.toml) targets `~/.codex/config.toml`. Both keep long-term knowledge in files, with automatic memory off, and `claude.json` sets `cleanupPeriodDays: 365` so Claude Code keeps a full year of transcripts for `hbiy` instead of expiring them after 30 days. The examples keep approvals enabled. [Antigravity](../config/antigravity.json) illustrates the optional swarm setting under `~/.gemini/config/config.json`. Enable it only when available and needed.
- Optional RTK integration can use `rtk hook claude` for Claude Bash calls and explicit prefixes for other clients. Always use exact output for file lists, diffs and safety checks that depend on completeness.

## Route by task

[What I use now](../README.md#what-i-actually-use-now) is the default in the [starter policy](../policy/GLOBAL.md#orchestration). The [original policy](../reference/operator-policy.md) and [old prompts](../sessions/07-routing.md) explain why you'll still see Sol reviewing Opus in the archive.

| Pick | Job |
|---|---|
| GPT-6.3 Astra (`gpt-6.3-astra`) | Start here. Own the task, implement it, or check a specific claim in a fresh session. |
| Gemini 4 Neon (`gemini-4-neon`) | Daily driver alongside Astra. First pick for profiling, performance work and copywriting. |
| Gemini Helium (`gemini-helium`) | Fast, cheap subagent for information gathering, code/log retrieval, clear reporting and straightforward fact-checking. Keeps frontier models off lookup errands. |
| Opus 5.6 or Fable 5.2 | Implement, challenge an architectural decision, trim a working solution or give a second opinion. |
| GPT-6.1 Sol or GPT-6.2 Sol | Rare exceptions by request. Keep other GPT models out of rotation. |

The [Codex example](../config/codex.toml) sets the CLI default. Select Astra in T3 separately. Follow the model limits in the policy even if the picker lets you select other models.

### When Neon proves it works and the diff is huge

Hand Astra and Opus, or Fable, the working diff, the original reproduction and the same benchmark. Give one session the edits. Here's a reusable brief written for this guide.

> keep the result. how much of this diff can we delete and still hit the same number? show me the smallest version that returns the same rows, including duplicates. same dataset, same warm or cold state. tell me what got slower if anything did.

For [the search example](../sessions/05-speed.md), that means checking both the latency and the paired result sets. A smaller diff that silently drops a row loses.

### When a review starts turning into a second project

Give a fresh Astra, Neon, Opus or Fable session the candidate revision and one claim to try to break. A separate Astra session can verify Astra's work. Ask for the failing input, the expected result and the observed result. Fix real failures and recheck the change. If the reviewer can't break the claim, stop. A suggestion about a neighboring system can wait for its own decision.

Check the live provider catalog before each assignment. If the requested model is missing, disclose it before changing models. Confirm scope and budget. Never infer permission to run a paid scheduled task from an instruction to complete a current task.

## Connect tools in the narrowest scope

Start with repository access. Add an issue tracker, browser tools, deployment provider or database only for a task that needs it. Prefer read-only access for investigation. Keep an inventory of each integration’s owner, scope, authorization method, harmless test and revocation path. Distinguish application connectors, T3 environment MCP, project MCP and provider CLI configuration. Avoid registering the same server in multiple places without a reason.

[Notes MCP example](../config/mcp.example.json) uses a local HTTPS API. Install and review the server package, enable the vault’s local REST plugin, configure its loopback port and supply OBSIDIAN_API_KEY through your private credential mechanism. The example deliberately contains no key. A successful read of a disposable note proves more than a tool appearing in a menu.
