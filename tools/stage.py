"""Generate a fresh comparison tree. No installs, network calls or live settings changes."""
import argparse
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILLS = {
    "today": "Read the open briefing and last daily note. Create today's dated note with priorities, evidence and unresolved dependencies. Do not invent appointments.",
    "ingest": "Read the complete new source. Find the affected entities and decisions. Preserve the original, cite it, update backlinks, index and log, then prepare a single scoped commit.",
    "query": "Search the catalog. Read a few relevant pages and their primary evidence, follow one hop and check later corrections. Answer with citations and explicit gaps.",
    "crystallize": "Extract a durable decision from this conversation. Record context, alternatives, constraints, chosen tradeoff and evidence. Save a source first and link both ways.",
    "lint": "Report missing sources, orphans, broken or asymmetric links, unindexed pages, stale claims, contradictions and old inbox items. Make no changes.",
    "weekly-review": "Read the week's daily notes, commits and ingestion log. Separate completed outcomes from activity. Refresh the open briefing and list recurring friction and one improvement.",
    "new-domain": "Check for an existing owner. Define the audience and source rules. Create a domain map and schema, then add a link from the index.",
    "tech-digest": "Group recent technical sources by decision they might change. Separate verified releases from speculation. Cite primary evidence and discard repetition.",
    "meeting": "Record attendees, decisions, dissent and actions with owner and date. Link to evidence, people and the daily note. Prepare a separate audience-safe summary if requested.",
}

def stage(out):
    out = Path(out).expanduser().resolve()
    if out.is_relative_to(ROOT):
        raise ValueError("Use a new folder outside the kit")
    out.mkdir(mode=0o700)
    def write(name, text, executable=False):
        target = out / name
        target.parent.mkdir(parents=True, exist_ok=True)
        with target.open("x", encoding="utf-8", newline="\n") as f:
            f.write(text)
        if executable:
            target.chmod(0o700)
    def read(name):
        return (ROOT / name).read_text(encoding="utf-8")
    for adapter, name in (("claude","CLAUDE.md"),("codex","AGENTS.md"),("gemini","GEMINI.md")):
        write("global/" + name, read(f"policy/{adapter}.md").strip() + "\n\n" + read("policy/GLOBAL.md"))
    for skill in sorted((ROOT / "skills").glob("*/SKILL.md")):
        write(f"global/skills/{skill.parent.name}/SKILL.md", read(f"skills/{skill.parent.name}/SKILL.md"))
    write("global/skills/LICENSE.tstack", read("skills/LICENSE.tstack"))
    write("project/AGENTS.md", read("policy/project.md"))
    for name in ("CLAUDE.md","GEMINI.md"):
        write("project/" + name, "Read AGENTS.md in this directory before working.\n")
    for p in (ROOT / "config").iterdir():
        if p.suffix in (".json",".toml"):
            write("config/" + p.name, read("config/" + p.name))
    write("vault/CLAUDE.md",read("vault/CLAUDE.md"))
    write("vault/AGENTS.md","Read CLAUDE.md in full before working in this vault.\n")
    write("vault/templates/note.md",read("vault/note.md"))
    for folder in ("raw/_archive","inbox","daily","domains","people"):
        (out/"vault"/folder).mkdir(parents=True)
    for name in ("wiki/index","wiki/hot","wiki/log","memory/OPEN","memory/PREFERENCES"):
        write("vault/"+name+".md","# "+name.split("/")[-1].title()+"\n")
    write("vault/.gitignore",".env*\n.obsidian/\n.mcp.json\n.claude/settings.local.json\n.DS_Store\n")
    write("vault/.githooks/pre-commit",read("vault/pre-commit"),True)
    write("vault/.claude/tools/test_write_guard.sh",read("vault/test-guard.sh"),True)
    for agent in ("claude","codex"):
        write(f"vault/.{agent}/hooks/block_dangerous_writes.sh",read("vault/write-guard.sh"),True)
        path = ('.claude/settings.json' if agent=="claude" else '.codex/hooks.json')
        command = ('"$CLAUDE_PROJECT_DIR/.claude/hooks/block_dangerous_writes.sh"' if agent=="claude"
                   else '"$(git rev-parse --show-toplevel)/.codex/hooks/block_dangerous_writes.sh"')
        hook = {"matcher": ("apply_patch|" if agent=="codex" else "")+"Write|Edit|MultiEdit",
                "hooks":[{"type":"command","command":command,"timeout":5}]}
        write("vault/"+path,json.dumps({"hooks":{"PreToolUse":[hook]}},indent=2)+"\n")
    for name, description in SKILLS.items():
        text=f"---\nname: {name}\ndescription: Use when the user requests /{name} in the vault.\n---\n\nRead CLAUDE.md first. {description}\n"
        for folder in (".agents",".claude"):
            write(f"vault/{folder}/skills/{name}/SKILL.md",text)

if __name__=="__main__":
    os.umask(0o077)
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination")
    stage(parser.parse_args().destination)
    print("Comparison tree created. No live settings changed.")
