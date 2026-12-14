# Configure the agents

## One policy, three entry files

Edit [GLOBAL.md](../policy/GLOBAL.md) once. The staging script places a short provider adapter before it and generates the following files. Compare before merging. Existing instructions, organization policy and repository requirements still matter.

| Generated | Usual destination |
|---|---|
| global/CLAUDE.md | `~/.claude/CLAUDE.md` |
| global/AGENTS.md | `~/.codex/AGENTS.md` |
| global/GEMINI.md | `~/.gemini/GEMINI.md`. Some Antigravity setups also discover `~/.gemini/config/GEMINI.md`. Link to the same file when appropriate. |
| project/AGENTS.md | Repository root. Fill in the project-specific contract first. Keep the two small pointer files beside it. |

Check discovery from a fresh session. Ask each harness to name the project’s actual test command and point to its source. If an answer differs, check the working directory, instructions and local overrides before editing the prompt.

## Settings recipes

Treat each file as a partial example. Back up the current version, close the relevant app, merge reviewed keys and reopen. Keep provider-managed settings and trust decisions local.

- [Server settings](../config/settings.json) and [client settings](../config/client-settings.json) correspond to `~/.t3/userdata/`. Fast worktree checkout, compaction on return, manual workload placement and a quiet interface keep parallel work manageable. Check auto-pull before touching a dirty checkout. No automatic worktree deletion is configured here.
- Merge [worker](../config/worker.json) or [compute](../config/compute.json) over the client example on the respective host. A queued follow-up waits its turn. Steering changes the current task. Decide which behavior is appropriate before sending instructions.
- [Keybindings](../config/keybindings.json) contains 96 bindings with focus conditions. Useful ones include Mod+Shift+D for dictation outside the terminal, Mod+Enter to send and move on, Ctrl+Enter to steer a queued message, Mod+Shift+C to copy a reference and Mod+J for the terminal. Verify shortcuts on each OS.
- [Claude](../config/claude.json) targets `~/.claude/settings.json`. [Codex](../config/codex.toml) targets `~/.codex/config.toml`. Both keep long-term knowledge in files, with automatic memory off. The examples keep approvals enabled. [Antigravity](../config/antigravity.json) illustrates the optional swarm setting under `~/.gemini/config/config.json`. Enable it only when available and needed.
- Optional RTK integration can use `rtk hook claude` for Claude Bash calls and explicit prefixes for other clients. Always use exact output for file lists, diffs and safety checks that depend on completeness.

## Route by task

The [working policy](../reference/operator-policy.md) assigns most coding and UI to Opus 5.5 and independent review to GPT-6.2 Sol. Reverse the pair for clear-spec GPT implementation. Fable 5.2 is reserved for orchestration or a genuine deadlock, with Gemini 4 Neon available for escalation or an explicit request. That is the policy at one point in time. The [real routing prompts](../sessions/07-routing.md) show how it changed. The [performance session](../sessions/05-speed.md) used Neon as the parent.

Check the live provider catalog before each assignment. If the requested model is missing, disclose it before changing models. Confirm scope and budget. Never infer permission to run a paid scheduled task from an instruction to complete a current task.

## Connect tools in the narrowest scope

Start with repository access. Add an issue tracker, browser tools, deployment provider or database only for a task that needs it. Prefer read-only access for investigation. Keep an inventory of each integration’s owner, scope, authorization method, harmless test and revocation path. Distinguish application connectors, T3 environment MCP, project MCP and provider CLI configuration. Avoid registering the same server in multiple places without a reason.

[Notes MCP example](../config/mcp.example.json) uses a local HTTPS API. Install and review the server package, enable the vault’s local REST plugin, configure its loopback port and supply OBSIDIAN_API_KEY through your private credential mechanism. The example deliberately contains no key. A successful read of a disposable note proves more than a tool appearing in a menu.
