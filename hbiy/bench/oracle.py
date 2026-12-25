#!/usr/bin/env python3
"""Independent recount of hbiy's structural metrics in plain Python, used as a correctness oracle and
speed baseline. Compressed Codex logs go through the `zstd` command. Prints counts and timings only. Phrase-based metrics are left out: they would need the
same word lists, and agreeing with yourself proves nothing.
Usage: python3 bench/oracle.py [--claude DIR]... [--codex DIR]... [--skip WORD]..."""
import argparse, collections, contextlib, datetime, json, os, re, subprocess, time
from concurrent.futures import ProcessPoolExecutor

FRONTIER = ("fable", "opus", "astra", "neon")
SMALLER = ("mini", "nano", "sol", "luna", "codex")
EDITORS = ("Edit", "Write", "MultiEdit")


def ts(o):
    try:
        return int(datetime.datetime.fromisoformat(o["timestamp"].replace("Z", "+00:00")).timestamp())
    except (KeyError, ValueError):
        return 0


def flat(text):
    return re.sub(r"[_./ \\]", "-", text.lower())


def scan(job):
    path, codex, skip = job
    n = collections.Counter()
    beats, touches, streak, calls = collections.Counter(), set(), 0, {}
    model, total, placed, open_calls = "", 0, False, {}

    def outcome(key, ok):
        nonlocal streak
        if key not in open_calls:
            return
        edits = open_calls.pop(key)
        n["outcomes"] += 1
        streak = 0 if ok else streak + 1
        n["fails"] += not ok
        n["spirals"] += streak == 3
        n["longest"] = max(n["longest"], streak)
        for name, at in edits if ok else []:
            n["edits"] += 1
            if at:
                touches.add((name, at // 3600))

    if path.endswith(".zst"):
        lines = subprocess.run(["zstd", "-dcq", path], capture_output=True, check=True).stdout.splitlines(keepends=True)
    else:
        lines = open(path, "rb")
    with contextlib.closing(lines) if hasattr(lines, "close") else contextlib.nullcontext():
        for line in lines:
            n["bytes"] += len(line)
            try:
                o = json.loads(line)
            except ValueError:
                n["bad"] += 1
                continue
            kind, at = o.get("type"), ts(o)
            p = o.get("payload") or {}
            if codex:
                cwd = p.get("cwd") or (p.get("item") or {}).get("cwd")
            else:
                cwd = o.get("cwd")
            if cwd:
                placed = True
                if any(s in flat(cwd) for s in skip):
                    return None
            if codex:
                if kind == "turn_context":
                    model = p.get("model") or ""
                if kind != "event_msg":
                    continue
                if p["type"] == "token_count" and p.get("info"):
                    t = p["info"]["total_token_usage"]["total_tokens"]
                    if t != total:
                        total, u = t, p["info"]["last_token_usage"]
                        calls[len(calls)] = (at, model, u["input_tokens"], u["output_tokens"])
                elif p["type"] == "item_completed":
                    i = p["item"]
                    if i["type"] in ("CommandExecution", "McpToolCall", "FileChange"):
                        names = i.get("changes") or {} if i["type"] == "FileChange" else {}
                        open_calls[i.get("id")] = [(name, at) for name in names]
                        outcome(i.get("id"), i.get("status") not in ("failed", "declined"))
                continue
            m = o.get("message") or {}
            c = m.get("content")
            if kind == "assistant" and not (m.get("model") or "").startswith("<"):
                key, u = m.get("id") or f"line {n['bytes']}", m.get("usage")
                first = calls.get(key, (at, m.get("model") or "", 0, 0))
                if u:
                    fed = sum(u.get(k) or 0 for k in ("input_tokens", "cache_read_input_tokens", "cache_creation_input_tokens"))
                    first = (first[0], first[1], fed, u.get("output_tokens") or 0)
                calls[key] = first
                for b in c if isinstance(c, list) else []:
                    if b["type"] == "tool_use":
                        edit = b["name"] in EDITORS
                        open_calls[b["id"]] = [(b["input"].get("file_path", ""), at)] if edit else []
            elif kind == "user" and not o.get("isCompactSummary") and isinstance(c, list):
                for b in c:
                    if b.get("type") == "tool_result":
                        outcome(b["tool_use_id"], not b.get("is_error"))
    if skip and not placed:
        return None
    for at, name, fed, out in calls.values():
        n["calls"] += 1
        n["tokens"] += fed + out
        n["frontier"] += any(s in name for s in FRONTIER) or (name.startswith("gpt-") and not any(s in name for s in SMALLER))
        n["squeaks"] += fed >= 150_000 and out < 200
        if at:
            beats[at // 300] += fed + out
    n["files"] = 1
    return n, beats, touches


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--claude", action="append")
    args.add_argument("--codex", action="append")
    args.add_argument("--skip", action="append", default=[])
    args = args.parse_args()
    skip = [flat(s) for s in args.skip]
    started = time.time()
    jobs, others = [], 0
    claude = args.claude or ["~/.claude/projects"]
    codex = args.codex or ["~/.codex/sessions", "~/.codex/archived_sessions"]
    for base, codex in [(b, False) for b in claude] + [(b, True) for b in codex]:
        for folder, _, names in os.walk(os.path.expanduser(base)):
            for p in (os.path.join(folder, name) for name in names):
                if not p.endswith((".jsonl", ".jsonl.zst")):
                    others += 1
                elif not any(s in flat(p) for s in skip):
                    jobs.append((p, codex, skip))
    jobs.sort(key=lambda j: -os.path.getsize(j[0]))
    total, agents, hours, owners = collections.Counter(), collections.Counter(), collections.Counter(), collections.Counter()
    with ProcessPoolExecutor() as pool:
        for r in pool.map(scan, jobs, chunksize=1):
            if r is None:
                continue
            n, beats, touches = r
            total["longest"] = max(total["longest"], n.pop("longest", 0))
            total.update(n)
            for slot, tokens in beats.items():
                agents[slot] += 1
                hours[slot // 12] += tokens
            owners.update(touches)
    total["others"] = others
    total["peak_agents"] = max(agents.values(), default=0)
    total["peak_hour_tokens"] = max(hours.values(), default=0)
    total["active_days"] = len({s // 288 for s in agents})
    total["file_hours"] = len(owners)
    total["collisions"] = sum(v > 1 for v in owners.values())
    for k in sorted(total):
        print(f"{k:18}{total[k]}")
    print(f"{'seconds':18}{time.time() - started:.2f}")


if __name__ == "__main__":
    main()
