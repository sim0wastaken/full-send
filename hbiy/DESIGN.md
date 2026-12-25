# `hbiy` design

`hbiy` is roughly 4,700 lines of Blood 0.0.23 (including tests) plus ~500 lines of zero-dependency TypeScript that pack the WebAssembly engine into one self-contained offline HTML page.

## Architecture

```text
  ~/.claude/projects   ~/.codex/{sessions,archived_sessions} (.jsonl, .jsonl.zst)   repo (rule files)
           └───────────────────┬─────────────────────────────┘                           │
    cli/scan                   │  1 MB chunks, one buffer per worker                     │ cli/rules (pkg/git)
                               ▼                                                         ▼
    core/decode                bytes ──► Event   ◄── Copy: compiler rejects text         split timestamp
                               ▼                                                         │
    core/session               Event ──► Part before, Part after  ◄──────────────────────┘
                               ▼
    core/probe                 one Slice per file ──► gather ──► Report before, Report after
                               ▼                                 (Copy again, no fingerprints)
    core/verdict, rate, models ► core/copy ► core/render (terminal, diff, fixes)
                                           ├ core/json ► report or comparison
                                           └ core/card, chase ► SVG, cli/png ► PNG

    wasm/                      same probe and gather behind zero-import exports ──► web/ (one HTML file)
```

| Blood primitive | Role in `hbiy` |
|:--|:--|
| `@derive(Copy)` barrier | Compiler refuses any text field in `Event` or `Report` |
| Package capabilities | `core` and `wasm` declare `caps: []`; `cli` declares no network or process access |
| Effects + `MemFs` | Scanner runs against an in-memory filesystem in tests with zero mocks |
| `pkg/verify` | Exhaustive decoder conformance, privacy, merge monoid, window splits, card bounds |
| `pkg/git`, `pkg/image`, `wasm32` | Commit lookup, PNG output, and zero-import browser build from one codebase |

## Decisions worth arguing with

- **`read_at` over `mmap`.** Agent logs are live; a file truncated under a mapping kills the process.
- **Hashes stop at `Report`.** File paths and commands become 64-bit fingerprints to detect repeats and collisions inside one run and never enter `Report`.
- **One session, one slice.** The file name is the session's identity, so a log that is archived, compressed, or reachable through two folders counts once. The copy with more bytes wins. If any copy is excluded by `--skip`, every copy is.
- **Claims belong to the side where they were made.** A follow-up after a split date attaches to the claim’s original side. A failed check also belongs to the stretch where it started, even when the tool result arrives later. Overall tool failures are counted when the result arrives.
- **Closed model allowlist.** Unknown or private deployment names collapse to `"Other"` so they can never echo into output.
- **No T3 database read.** T3 Code drives Claude Code and Codex, so reading both would double-count sessions.
- **Explicit FFI boundary for `--since-rules`.** `pkg/git` avoids spawning a `git` subprocess, at the cost of foreign-code grants declared in `workspace.blood`.
- **Honest privacy proof on the page.** Zero-import WASM blocks engine I/O, and CSP blocks fetches, forms, external scripts, images, and styles. Because CSP does not cover clicked links or WebRTC, the page tells users to save the file and open it with Wi-Fi off.

## Measurements

Baseline before the workflow diagnostics. M3 Max, 14 cores, warm file cache, machine busy with other agents. Fleet: 12.4 GB of logs (8.8 GB on disk; most Codex logs are `.jsonl.zst`), 4,791 files, 172 active days.

| Target | Wall time | Peak memory |
|:--|--:|--:|
| Native `hbiy`, 14 threads | **0.82 s** (median of 12, range 0.74 to 0.99 s; `--skip` adds ~0.3 s) | about 300 MB |
| Web page in Chrome (same logs, identical output) | **~3.2 s** (2.9 to 3.5 s over 4 runs; 4 to 7 s from disk) | browser-managed |
| Parallel Python recount (structural metrics only) | **~7 s** | not measured |

## How correctness is checked

- **65 Blood tests (`blood check && blood test`):** includes `pkg/verify` conformance across both decoders, secret-swapping privacy invariance (across terminal, models, diff, fixes, JSON, and cards), monoid merge laws, arbitrary-byte fuzzing, gate-repeat/polling classifiers, tailored rule gating, and card geometry bounds.
- **22 planted bugs (`bench/sabotage.py`):** injects text leaks, undeclared capabilities, broken merges, double-counted sessions, missed watch and sleep commands, broken edit-reset on gate repeats, and missing-log blind spots into throwaway copies and requires all 22 to fail.
- **Structural oracle (`bench/oracle.py`):** independent multi-core Python recount; matches every structural metric.
- **Engine & offline browser parity (`bench/fleet.ts`, `bench/wasm.ts`, `bench/page.ts`):** verifies zero WASM imports, byte-identical card and rules between WASM and native, and offline execution from disk in Chromium, Firefox and WebKit on every pull request.
- **Manual phrase audit:** 31 of 38 flagged replies were real; 8 of 60 unflagged replies were misses (recall near one half; reported as a floor).
