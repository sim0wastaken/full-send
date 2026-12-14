# The settings behind “full send”

This captures the original fleet. For the current Astra and Neon workflow, see [model routing](../guides/02-agents.md#route-by-task).

I can type “how well did phase 4 do?” because the current thread already has the roadmap, the workspace, the evidence and the open arguments. If you paste that prompt into a blank chat you get exactly what you deserve.

## The machines did different jobs

| | Coordinator | Second Mac | Windows |
|---|---|---|---|
| Role | Main development, browser, phone and watch bridge | Separate work environment and account boundary | Windows and GPU work, scratch space |
| T3 projects at capture | 11 repositories and scratch | 7 entries | Scratch only |
| Follow-up | Steer | Queue | Steer |
| Desktop notifications | Sound and notifications | Off | Off |
| Project auto-pull | On | Off | Off |
| Claude CLI default | Opus, high | Fable 5.2, high | Opus |
| Codex CLI default | GPT-6.2 Sol, high | GPT-6.2 Sol, high | GPT-6.3 Astra, high |
| Global policy | Rendered | Rendered from a different revision | No shared policy installed |

All three used T3 Code 0.1.16. Both Macs were Apple silicon. The Windows box had a discrete GPU. Desktop visibility, agent delegation and local checkouts are separate things. Windows could open conversations from other machines with zero local product repositories.

The original mesh had six directed agent links with full access among trusted computers, three separate phone pairings, login startup, and a daily authenticated probe. The public [setup guide](../guides/01-fleet.md) starts read-only. Verify one direction before adding five more. The watch reads linked environments and hands off to the phone. Remote writes through the watch were deliberately excluded.

## Three different answers to “which model do you use?”

1. **The policy** said Opus 5.5 builds, GPT-6.2 Sol reviews, Fable 5.2 steps in when stuck and Gemini 4 Neon escalates or joins by request. Astra was an explicit choice.
2. **The coordinator's saved picker** hid GPT-6.2 Sol. The CLI still named it. Both peers advertised it. An agent reading only the global Markdown would miss this.
3. **The actual session records** show Gemini 4 Neon leading the performance investigation and GPT-6.3 Astra leading the watch and skiing sessions. The policy and hidden-model list mention GPT-6.2 Astra. The sessions selected 6.3, a different version. Don't mistake the written default for a usage report.

## The files

| Source | What survived the public cut |
|---|---|
| [Operator policy](operator-policy.md) | The actual shared text after the personal opening, with two operator references changed. Read “Work autonomously at full automation” under “How I build” before adopting anything. |
| [Claude adapter](claude-adapter.md) · [Codex adapter](codex-adapter.md) · [Gemini adapter](gemini-adapter.md) | Original per-harness instructions. These assume optional local tools and files. Claude imports RTK.md. Codex requires explicit RTK invocation. Some hosts lacked the Graphify skill named by the adapter. |
| [Claude settings](claude-settings.json) | Coordinator settings with marketplace source definitions omitted. Includes Bash hook, effort, model, plugin enablement and permissive prompt preferences. |
| [Selected Codex settings](codex-selected.json) | Selected keys expressed as JSON for inspection. No local paths, MCP secrets, trust roots, approval hashes or session state. The original CLI had full filesystem access and approvals set to never. |
| [Selected T3 settings](t3-selected.json) | Actual provider ordering and visibility, cleanup, device access, compaction and checkout preferences. |
| [Desktop behavior](../config/client-settings.json) · [96 keybindings](../config/keybindings.json) | The coordinator's portable preferences and focus-dependent shortcuts. No microphone IDs, browser profiles or personal catalog. |

The source formula was `provider adapter + shared policy`, rendered into each harness's global file. The repository then supplies product-specific constraints. The vault has a separate schema and separate skills. Keep these layers apart. A rule about which tenant a migration may touch belongs in the relevant project. A rule against surprise scheduled work belongs everywhere.

## The small settings that changed how it felt

- **Steer on the coordinator, queue on the worker.** If the operator sees an incorrect assumption, steer the running job. If another thought can wait while an independent measurement finishes, queue it.
- **No automatic load balancing.** Put the work where the working checkout, account and test surface exist. Prefer the least-loaded eligible machine only after checking those dependencies.
- **No memory by default on the Macs.** Read the repo. Update one authoritative rule there. Use the vault to save why you made the decision.
- **Zero panel animation, repository grouping, collapsed stacked diffs.** The coordinator ignored whitespace in its default diff view. Review whitespace-sensitive changes in Git.
- **Worktree cleanup on merge, deletion and after ten days.** This didn't prevent nine orphaned dev servers. Track the process that owns the port as well as the checkout.

## What I'd copy first today

Copy the [first real journey and one release owner rules](operator-policy.md). Then hand one concrete claim to a fresh reviewer. Keep the candidate SHA fixed and ask the reviewer to break a specific invariant. Add the remote worker only after that loop works. It is remarkably easy to scale the number of people waiting for staging.
