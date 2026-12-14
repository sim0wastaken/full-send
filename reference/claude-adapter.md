## Claude Code specifics
- `/graphify`: when the user types `/graphify`, invoke the Skill tool with `skill: "graphify"` before doing anything else.
- RTK: a Claude Code hook rewrites supported shell commands through `rtk` transparently. Do not prefix them yourself. Use `rtk bypass <cmd>` only when a condensed result is unusable. Reference below.

@RTK.md

---
