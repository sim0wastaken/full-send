"""Offline checks for a clean copy. Requires Python 3.11+, Git, Bash and jq."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import tomllib

sys.dont_write_bytecode = True
from stage import ROOT, stage

def require(condition, label):
    if not condition:
        raise SystemExit("Failed: " + label)

expected = json.loads((ROOT / "SHA256.json").read_text())
for name, digest in expected.items():
    require(hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == digest, name)
print(len(expected), "manifest entries verified", flush=True)
with tempfile.TemporaryDirectory() as tmp:
    out=Path(tmp)/"demo"
    stage(out)
    try:
        stage(out)
    except FileExistsError:
        pass
    else:
        raise SystemExit("Existing directory was accepted")
    for file in out.rglob("*.json"):
        json.loads(file.read_text())
    for file in out.rglob("*.toml"):
        tomllib.loads(file.read_text())
    for file in (out/"global").glob("*.md"):
        require(file.read_text().endswith((ROOT/"policy/GLOBAL.md").read_text()),file.name)
    staged_skills = sorted(p.parent.name for p in (out/"global/skills").glob("*/SKILL.md"))
    source_skills = sorted(p.parent.name for p in (ROOT/"skills").glob("*/SKILL.md"))
    require(staged_skills == source_skills and len(source_skills) == 9, "engineering workflow skills staged")
    v=out/"vault"
    env={k:val for k,val in os.environ.items() if not k.startswith("GIT_")}
    env.update(HOME=tmp,GIT_CONFIG_GLOBAL=os.devnull,GIT_CONFIG_NOSYSTEM="1")
    def run(*cmd, check=True):
        return subprocess.run(cmd,cwd=v,env=env,check=check)
    run("bash",".claude/tools/test_write_guard.sh")
    run("git","init","-q")
    p=v/"raw/source.md"
    p.write_text("original\n")
    run("git","add","raw/source.md")
    run("bash",".githooks/pre-commit")
    run("git","-c","user.name=Test","-c","user.email=test@example.invalid","commit","-qm","fixture")
    p.write_text("changed\n")
    run("git","add","raw/source.md")
    result=subprocess.run(["bash",".githooks/pre-commit"],cwd=v,env=env,capture_output=True)
    require(result.returncode==1 and b"raw/source.md" in result.stderr,"raw modification blocked")
    p.write_text("original\n")
    p.rename(v/"raw/_archive/source.md")
    run("git","add","raw/source.md","raw/_archive/source.md")
    run("bash",".githooks/pre-commit")
    print("Offline verification passed, including three Git guard cases.")
