# Agent Skills

Agent Skills are folders of instructions, scripts, and resources that agents can discover and use to do things more accurately and efficiently.

These are my skills, grouped into plugins so each kind of work loads only the skills it
needs. They follow the [Agent Skills](https://agentskills.io) format, so any agent that
supports it can use them. Skills from other repositories are copied in, with their
source recorded so they can be updated.

```
sources.yaml       →  groups, and skills to import from other repos
plugins/<group>/   →  one installable plugin per group
installers         →  npx skills · agent plugin managers
```

## Install

The repository is private, so each tool uses your existing GitHub credentials.

```bash
# Any agent that supports Agent Skills
npx skills add zbiljic/agentskills --skill zcommit

# A whole group, as a plugin, in agents with a plugin marketplace
claude plugin marketplace add zbiljic/agentskills    # Claude Code
claude plugin install dev@zbiljic
codex plugin marketplace add zbiljic/agentskills     # Codex
codex plugin add dev@zbiljic
```

To install from a local checkout, use its path instead of `zbiljic/agentskills`.

## Skills

| Group | Skill | What it does |
|---|---|---|
| `dev` | `improve` | Audits a codebase read-only and writes prioritized implementation plans for other agents to execute ([shadcn/improve](https://github.com/shadcn/improve)) |
| `dev` | `zcommit` | Commits the current changes with a short subject, and a body only when it adds something |

## Usage

Ask for a skill by name, or describe the task and let the agent pick the skill from its
description.

```
"commit this"            any agent
/zcommit                 slash command, in agents that have them
/dev:zcommit             Claude Code, when installed as a plugin
```

## Maintain

Tasks run with [mise](https://mise.jdx.dev); `mise run` lists them.

```
mise run sync              import what sources.yaml declares, regenerate manifests
mise run sync --prune      also delete imports that sources.yaml no longer declares
mise run check             fail when skills, manifests and sources.yaml disagree
mise run skills:outdated   show imported skills with upstream changes
mise run skills:update     pull those changes; review the diff before committing
```

**Own skill.** Create `plugins/<group>/skills/<name>/SKILL.md`. It needs no entry in
`sources.yaml`.

**New group.** Add it under `plugins` in `sources.yaml`, then run `mise run sync`.

**Imported skill.** List it under the group's `imports`, then run `mise run sync`:

```yaml
- name: swift
  description: Swift, SwiftUI and macOS app development
  category: Coding
  imports:
    - repo: Dimillian/Skills
      license: MIT
      ref: 05ba982bfeb0d77d3c97d4542b0ee15034d05f84   # optional pin; skills:update skips it
      skills:
        - swiftui-ui-patterns
```

## How it works

**Sources.** `sources.yaml` is the one file to edit. It names the marketplace, its
groups, and the skills each group imports.

**Import.** `gh skill install` copies each declared skill into its group and records the
source repository and version in the `SKILL.md` frontmatter. The source's license goes
to `licenses/`. Because imports are copies, every upstream change arrives as a diff you
review before committing.

**Manifests.** A generator writes `.claude-plugin/marketplace.json`, a Claude Code and a
Codex `plugin.json` for each group, and `THIRD_PARTY_NOTICES.md`. Codex and
`npx skills` both read the Claude Code marketplace file, so there is only one.

**Tools.** Tasks use the host's `node`, `gh` and `yq`. When one is missing, its wrapper
in `scripts/` has mise install the version set in `mise.toml`. `gh skill` is a preview
feature of the GitHub CLI, so its flags may change.

## License

MIT © Nemanja Zbiljić. Imported skills keep their own licenses; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
