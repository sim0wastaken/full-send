#!/usr/bin/env python3
"""Plant one bug at a time in a throwaway copy and require Blood to refuse or fail it.
Usage: python3 bench/sabotage.py path/to/blood"""
import os, pathlib, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parent.parent
BLOOD = os.path.abspath(sys.argv[1])
END = None
RED = r"failed=[1-9]"
# name, file, the text to change, what to change it to (or to append), the blood command, what it must say
CASES = [
    ("text inside Event", "core/event.blood", "pub struct Event { pub at: u64,", "pub struct Event { pub at: u64, pub prompt: str,", ["check"], "holds text, which never copies"),
    ("text inside Report", "core/report.blood", "pub struct Report {", "pub struct Report { pub project: str,", ["check"], "holds text, which never copies"),
    ("network in the CLI", "cli/main.blood", END, "\nfn home() needs { std.sys.Net } {}\npub fn sneaky() { provide { std.sys.Net.Live } { home() } }\n", ["check"], "does not declare capability `.Net`"),
    ("disk in the engine", "core/report.blood", END, '\npub fn sneaky() -> bool { provide { std.sys.SystemFs } { std.sys.Fs.exists("/") ?? false } }\n', ["check"], "does not declare capability `.Fs`"),
    ("path fingerprint in the report", "core/session.blood", "std.num.max(s.part.tally.hottest_file, times)", "e.file", ["test", "core"], RED),
    ("merge forgets a counter", "core/tally.blood", "retries: a.retries + b.retries", "retries: a.retries", ["test", "core"], RED),
    ("skip words ignore the working directory", "core/decode.blood", "d.now.skipped = matches_skip(cwd.as_str()?, d.skip)", "d.now.skipped = false", ["test"], RED),
    ("compressed logs are ignored", "core/feed.blood", "path.ends_with(\".jsonl\") || is_packed(path)", "path.ends_with(\".jsonl\")", ["test"], RED),
    ("archived Codex sessions are ignored", "cli/options.blood", ", \"$home/.codex/archived_sessions\"", "", ["test"], RED),
    ("a line that hides an excluded project passes", "core/decode.blood", "if placed is .Err(_) { d.now.skipped = matches_skip(line, d.skip) }", "", ["test", "core"], RED),
    ("a copy of a session counts again", "core/probe.blood", "if id == 0 { .None }", "if true { .None }", ["test"], RED),
    ("a second copy brings back an excluded project", "core/probe.blood", "!old.skipped && (slices[i].skipped || ", "(", ["test"], RED),
    ("the yeti runs into the skier", "core/chase.blood", "SKIER_X - wide - (100 - s) * LEAD", "SKIER_X - (100 - s) * LEAD", ["test", "core"], RED),
    ("a script counts as a person", "core/decode.blood", '|| machine_source(p)?', "", ["test", "core"], RED),
    ("one session is enough to rank a model", "core/models.blood", "&& !row.follow_up.lopsided() ", "", ["test", "core"], RED),
    ("failed edits count", "core/session.blood", "if ok { s.commit(e) }", "s.commit(e)", ["test", "core"], RED),
    ("a harness message answers a claim", "core/session.blood", ".Machine => Verdicts { phase: if claimed { .Claimed } else { .Working }, ..v }", ".Machine => Verdicts { phase: .Working, answered: v.answered + (if claimed { 1 } else { 0 }), ..v }", ["test", "core"], RED),
    ("old sessions land in the after column", "core/session.blood", "if !s.crossed && s.window.compares() { s.cross() }", "", ["test", "core"], RED),
    ("thin figures reach the card", "core/copy.blood", "if judge(r).pain(a) is .None { return .None }", "", ["test", "core"], RED),
    ("text overlaps on the card", "core/card.blood", "fit(line, 4, 360)", "6", ["test", "core"], RED),
    ("redundant checks after an edit count as repeats", "core/session.blood", "s.ran_gates.clear()\n    s.part.tally.edits += 1", "s.part.tally.edits += 1", ["test", "core"], RED),
    ("polling loops are ignored", "core/session.blood", "if poll { s.part.tally.polls += 1 }", "", ["test", "core"], RED),
]


def run(case):
    name, file, old, new, args, expected = case
    work = pathlib.Path(tempfile.mkdtemp(prefix="hbiy-sabotage-"))
    try:
        shutil.copytree(ROOT, work / "hbiy", ignore=shutil.ignore_patterns(".blood"))
        target = work / "hbiy" / file
        text = target.read_text()
        assert old is END or text.count(old) == 1, f"stale anchor: {name}"
        target.write_text(text + new if old is END else text.replace(old, new))
        p = subprocess.run([BLOOD, *args], cwd=work / "hbiy", capture_output=True, text=True)
        return name, p.returncode != 0 and re.search(expected if expected == RED else re.escape(expected), p.stdout + p.stderr) is not None
    finally:
        shutil.rmtree(work)


with ThreadPoolExecutor(6) as pool:
    results = list(pool.map(run, CASES))
for name, caught in results:
    print("caught" if caught else "MISSED", name)
sys.exit(not all(c for _, c in results))
