## Codex specifics
- `/graphify`: when the user types `/graphify`, load the `graphify` skill (`~/.agents/skills/graphify/SKILL.md`) and follow it before doing anything else.
- RTK (`rtk`, a token-saving CLI proxy) is installed, but no hook rewrites commands here. When output may be large, call it explicitly for the commands it supports: `rtk git`, `rtk ls`, `rtk grep`, `rtk find`, `rtk diff`, `rtk gh`, `rtk pnpm`, `rtk test <cmd>`, `rtk err <cmd>`. Run `rtk --help` for the full list. Do not prefix commands it does not list. Use the plain command when you need exact output.
- Repo `AGENTS.md` files may point at a `CLAUDE.md`. Codex does not load `CLAUDE.md` by itself: read it when the repo `AGENTS.md` says to.

---
