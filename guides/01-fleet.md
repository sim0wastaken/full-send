# Build a fleet

## Choose by capability

| Role | Example environment | What runs there |
|---|---|---|
| Coordinator | A laptop with a browser, editor, Git and provider logins | Planning, product decisions, integration, final verification and release |
| Worker | A second computer with a separate checkout | Independent implementation, review or an OS-specific check |
| Compute | A workstation with a suitable GPU or extra memory | Explicitly local builds, inference or data processing |
| Companion | Phone, optionally a watch | Check progress and answer questions while away |

Additional machines provide local capacity. A hosted model still uses the provider’s quota. Keep client boundaries intact. If a work computer cannot accept personal connections, leave it out of the mesh.

## Set up the coordinator first

1. Install T3 Code, Git, the repository’s runtime and package manager, and the provider clients you intend to use. Open T3 once. Confirm its bundled CLI appears in `~/.t3/bin` or `%USERPROFILE%\.t3\bin`. Use the generated launcher after moving or upgrading the desktop.
2. Sign in locally. Compare executable paths inside a T3 terminal and your ordinary shell. Check provider capabilities and the Git account before opening a project. No credentials travel in the project handoff.
3. Clone one repository. Confirm the remote, active branch, working tree and the instructions at the root. Run one bounded read and a real project test. Save the expected result as a baseline.
4. Repeat on the worker. Use distinct checkouts. A shared thread does not transfer uncommitted changes or dependency installations.

## Connect two computers

Use a private network such as Tailscale. Join the intended devices, enable private DNS and HTTPS, then enable Tailscale Serve in T3. Check `tailscale serve status`. The example topology terminates HTTPS on 443 and forwards to T3 on loopback port 3773. Check the actual port locally. Leave public exposure off. Allow only the clients that need this service. An agent link does not require remote desktop or SSH.

To let **A read B**, create a short-lived pairing on B using Sharing & access. On A use Add environment or `t3 environment link --from - --access read-only`. For the latter, supply a line containing the destination HTTPS URL, a space and its pairing code over private stdin, then EOF. Keep the credential out of chat and shell history. Use `t3 environment list` to confirm the direction. Repeat in reverse with a fresh pairing only if needed. Grant broader access deliberately on trusted devices.

An agent link and an interactive desktop session are different. Open a remote conversation and choose Connect to interact if required. Check both the project list and a harmless message. For three mutually linked hosts, test all six directions. A single coordinator with two read-only workers may need only two links.

## Stay reachable

On macOS, use a login item or a user LaunchAgent that opens the desktop once in the signed-in session. On Windows, use a shortcut in `shell:startup` pointing to the installed executable. Check for an existing startup mechanism first. Avoid starting a second backend. A locked disk or a machine waiting for its first login can still require someone on site.

Keep the remote computer awake on power when needed. Test a real login while you have physical access. Distinguish network key expiry, desktop authorization and T3 agent-link expiry. Revoke missing devices on both the network and application sides.

## Keep host settings aligned without drift

When you run more than one machine, hand-editing settings causes silent drift between hosts. Keep one declarative manifest (for example `fleet.toml`) with three layers: shared defaults, OS-level overrides (macOS vs Windows), and per-host overrides keyed by each host's T3 environment ID. Resolve model aliases against the lineup table in your global policy so a model upgrade edits one line, and expose a `--check` mode that reports drift without touching local credentials, OAuth tokens, or trust decisions.

For mobile, connect the phone to the private network, pair it separately and test over cellular. If adding a watch bridge, grant read access first, limit write targets explicitly, and allow the phone alone to reach the bridge. Check a fresh device timestamp. An unavailable worker should show an unknown count rather than zero.

## Optional peer probe

Use `t3 environment list` first. [check-links.cjs](../tools/check-links.cjs) tests a deeper read through a version-specific T3 interface. It needs Node 24, a signed-in local desktop and the standard T3 home. It runs once on demand. No recurring task is installed.

Create `~/.t3/probe-targets.json` privately with one row per host, including the current host. Replace every placeholder with the local environment ID, a durable thread ID and a harmless message’s item ID from a T3 thread read. Choose non-sensitive fixtures. Use the same rows on each fully linked host.

```json
[
  ["<environment A>", "<thread A>", "<item A>"],
  ["<environment B>", "<thread B>", "<item B>"]
]
```

Run `node tools/check-links.cjs`. The probe requests a temporary two-minute read-only session, checks each other row and attempts revocation in a finally block. It writes `~/.t3/probe-status.json` with peer positions and status only. An authenticated read can affect link freshness. Do not rely on it as a guaranteed renewal mechanism. Rebuild the private target list when hosts or message IDs change. If an upgrade breaks the probe, return to supported CLI and desktop checks.
