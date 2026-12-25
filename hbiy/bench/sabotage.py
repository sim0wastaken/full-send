#!/usr/bin/env python3
"""Plant one bug at a time in a throwaway copy and require Blood to refuse or fail it.
Usage: python3 bench/sabotage.py path/to/blood"""
import os, pathlib, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parent.parent
BLOOD = os.path.abspath(sys.argv[1])
END = None
CASES = [
    ("text inside Event", "core/event.blood", "pub struct Event { pub at: u64,", " pub prompt: str,", ["check"], "holds text, which never copies"),
    ("text inside Report", "core/report.blood", "pub struct Report {", " pub project: str,", ["check"], "holds text, which never copies"),
    ("network in the CLI", "cli/main.blood", END, "\nfn home() needs { std.sys.Net } {}\npub fn sneaky() { provide { std.sys.Net.Live } { home() } }\n", ["check"], "does not declare capability `.Net`"),
    ("disk in the engine", "core/report.blood", END, '\npub fn sneaky() -> bool { provide { std.sys.SystemFs } { std.sys.Fs.exists("/") ?? false } }\n', ["check"], "does not declare capability `.Fs`"),
    ("path fingerprint in the report", "core/session.blood", "s.tally.hottest_file = std.num.max(s.tally.hottest_file, n)", "\n    s.tally.hottest_file = file", ["test", "-k", "privacy"], "failed=2"),
    ("merge forgets a counter", "core/session.blood", "retries: a.retries + b.retries", " * 0", ["test", "-k", "monoid"], "failed=1"),
]


def run(case):
    name, file, anchor, extra, args, expected = case
    work = pathlib.Path(tempfile.mkdtemp(prefix="hbiy-sabotage-"))
    try:
        shutil.copytree(ROOT, work / "hbiy", ignore=shutil.ignore_patterns(".blood"))
        target = work / "hbiy" / file
        text = target.read_text()
        assert anchor is END or text.count(anchor) == 1, f"stale anchor: {name}"
        target.write_text(text + extra if anchor is END else text.replace(anchor, anchor + extra))
        p = subprocess.run([BLOOD, *args], cwd=work / "hbiy", capture_output=True, text=True)
        return name, p.returncode != 0 and expected in p.stdout + p.stderr
    finally:
        shutil.rmtree(work)


with ThreadPoolExecutor() as pool:
    results = list(pool.map(run, CASES))
for name, caught in results:
    print("caught" if caught else "MISSED", name)
sys.exit(not all(c for _, c in results))
