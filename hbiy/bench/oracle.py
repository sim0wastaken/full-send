#!/usr/bin/env python3
"""Independent recount of hbiy's structural metrics in plain Python, used as a correctness oracle and
speed baseline. Prints counts and timings only. Phrase-based metrics are left out: they would need the
same word lists, and agreeing with yourself proves nothing."""
import collections, datetime, glob, json, os, sys, time
from concurrent.futures import ProcessPoolExecutor

FRONTIER = ("fable", "opus", "astra", "neon")


def ts(o):
    return int(datetime.datetime.fromisoformat(o["timestamp"].replace("Z", "+00:00")).timestamp())


def scan(job):
    path, codex, skip = job
    n = collections.Counter()
    beats, touches, streak, calls = collections.Counter(), set(), 0, {}
    model, total = "", 0

    def outcome(ok):
        nonlocal streak
        n["outcomes"] += 1
        streak = 0 if ok else streak + 1
        n["fails"] += not ok
        n["spirals"] += streak == 3
        n["longest"] = max(n["longest"], streak)

    def edit(o, name):
        n["edits"] += 1
        touches.add((name, ts(o) // 3600))

    with open(path, "rb") as f:
        for line in f:
            n["bytes"] += len(line)
            try:
                o = json.loads(line)
            except ValueError:
                n["bad"] += 1
                continue
            kind = o.get("type")
            if codex:
                p = o.get("payload") or {}
                if kind == "session_meta" and any(s in p.get("cwd", "").lower() for s in skip):
                    return None
                if kind == "turn_context":
                    model = p.get("model", "")
                if kind != "event_msg":
                    continue
                if p["type"] == "token_count" and p.get("info"):
                    t = p["info"]["total_token_usage"]["total_tokens"]
                    if t != total:
                        total, u = t, p["info"]["last_token_usage"]
                        calls[len(calls)] = (ts(o), model, u["input_tokens"], u["cached_input_tokens"], u["output_tokens"])
                elif p["type"] == "item_completed":
                    i = p["item"]
                    if i["type"] in ("CommandExecution", "McpToolCall"):
                        outcome(i.get("status") != "failed")
                    elif i["type"] == "FileChange":
                        for name in i["changes"]:
                            edit(o, name)
            else:
                m = o.get("message") or {}
                c = m.get("content")
                if kind == "assistant" and not m["model"].startswith("<"):
                    u = m["usage"]
                    fed = u["input_tokens"] + u.get("cache_read_input_tokens", 0) + u.get("cache_creation_input_tokens", 0)
                    at = calls[m["id"]][0] if m["id"] in calls else ts(o)
                    calls[m["id"]] = (at, m["model"], fed, u.get("cache_read_input_tokens", 0), u["output_tokens"])
                    for b in c:
                        if b["type"] == "tool_use" and b["name"] in ("Edit", "Write", "MultiEdit"):
                            edit(o, b["input"].get("file_path", ""))
                elif kind == "user" and not o.get("isCompactSummary") and isinstance(c, list):
                    for b in c:
                        if b.get("type") == "tool_result":
                            outcome(not b.get("is_error"))
    for at, name, fed, cached, out in calls.values():
        n["calls"] += 1
        n["tokens"] += fed + out
        n["cached"] += cached
        n["frontier"] += any(s in name for s in FRONTIER)
        n["squeaks"] += fed >= 150_000 and out < 200
        beats[at // 300] += fed + out
    n["files"] = 1
    return n, beats, touches


def main():
    skip = [s.lower() for s in sys.argv[1:]]
    started = time.time()
    jobs = []
    for root, codex in (("~/.claude/projects", False), ("~/.codex/sessions", True)):
        base = os.path.expanduser(root)
        for p in glob.glob(base + "/**/*.jsonl", recursive=True):
            if not any(s in p[len(base):].lower() for s in skip):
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
    total["peak_agents"] = max(agents.values())
    total["peak_hour_tokens"] = max(hours.values())
    total["active_days"] = len({s // 288 for s in agents})
    total["collisions"] = sum(v > 1 for v in owners.values())
    for k in sorted(total):
        print(f"{k:18}{total[k]}")
    print(f"{'seconds':18}{time.time() - started:.2f}")


if __name__ == "__main__":
    main()
