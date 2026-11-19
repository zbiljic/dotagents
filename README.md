# Agent Skills

Agent Skills are folders of instructions, scripts, and resources that agents can discover and use to do things more accurately and efficiently.

These are the skills I use, grouped into sets: one for every machine, and one for each
kind of project. Some are mine and some are copied from other repositories, with their
source recorded so they can be updated. They follow the
[Agent Skills](https://agentskills.io) format, so any agent that supports it can use them.

```
skills/<set>/<name>/            →  a skill in a set, mine or copied
skills/<set>/skills-lock.json   →  source and commit of each copied skill
skills/<name>/                  →  a skill of mine that belongs to no set
```

## Install

The repository is private, so each tool uses your existing GitHub credentials.
[`npx skills`](https://github.com/vercel-labs/skills) works with any agent and is the
only tool needed.

```bash
# See what is here
npx skills add zbiljic/agentskills --list

# One skill, into the current project
npx skills add zbiljic/agentskills --skill improve

# A whole set, into the current project
npx skills add zbiljic/agentskills/skills/swift --skill '*'

# The base set, for every project on this machine
npx skills add zbiljic/agentskills/skills/base --skill '*' -g
```

Run the set command once for each set a project needs. A project install writes
`skills-lock.json`; commit it, and `npx skills install` restores the same skills in
another checkout. To install from a local checkout, use its path instead of
`zbiljic/agentskills`.

Claude Code and Codex can also install a set as a plugin. Nothing is copied into the
project, and the set updates when the marketplace does:

```bash
claude plugin marketplace add zbiljic/agentskills    # Claude Code
claude plugin install zswift@zbiljic
codex plugin marketplace add zbiljic/agentskills     # Codex
codex plugin add zswift@zbiljic
```

A plugin is named after its set with a `z` in front, and its skills carry that name as
a prefix: `/zbase:zcommit`, `/zswift:swiftui-ui-patterns`. Installed with `npx skills`,
the same skills have no prefix: `/zcommit`.

## Sets

| Set | For | Skills |
|---|---|---|
| `base` | every machine and project | `zcommit`, and copies of `cli-gh`, `show-me` |
| `extra` | picking from, one skill at a time | a copy of `improve` |
| `swift` | Swift, SwiftUI and macOS apps | copies of six skills from [Dimillian/Skills](https://github.com/Dimillian/Skills) |

My own skills:

| Skill | Set | What it does |
|---|---|---|
| `zcommit` | `base` | Commits the current changes with a short subject, and a body only when it adds something |

The source of every copied skill is listed in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Maintain

Maintenance tasks run with [mise](https://mise.jdx.dev) and need `node`, `gh` and
`claude` on the host; `mise run` lists them. Installing skills needs none of this.

```
mise run check                  fail when copies, lock files and manifests disagree
mise run sync                   copy every locked skill in again, regenerate manifests
mise run sets:add <set> <owner/repo> <skill>...   copy skills into a set and lock them
mise run sets:update [set...]   move copied skills to their latest upstream commit
```

**Own skill.** Create `skills/<set>/<name>/SKILL.md`, or `skills/<name>/SKILL.md` for
one that belongs to no set, then run `mise run manifests:gen`.

**New set.** Add it to `sets.json`, put a skill in `skills/<set>/`, then run
`mise run manifests:gen`.

**Copied skill.** `mise run sets:add swift Dimillian/Skills swiftui-ui-patterns`. To
remove one, delete its folder and its entry in the set's `skills-lock.json`, then run
`mise run manifests:gen`.

**Updates.** `mise run sets:update` rewrites the copies and the lock files. Review the
diff before committing: a skill is instructions your agents will follow.

## How it works

**Lock files.** Each set's `skills-lock.json` is the file `npx skills` itself writes. It
records the source repository and commit of every copied skill. Skills without an entry
are my own.

**Copies.** A task restores the lock file into a temporary project with `npx skills`
and copies the result into the set, so a copy is exactly what `npx skills add` would
install from the source. `mise run check` does the same and compares, which catches a
copy edited by hand. The source's license goes to `licenses/`.

**Manifests.** A generator writes `.claude-plugin/marketplace.json`, a Claude Code and a
Codex `plugin.json` in each set, and `THIRD_PARTY_NOTICES.md`. Each set folder is one
plugin, named with the `pluginPrefix` from `sets.json`. Codex and `npx skills` both read the Claude Code marketplace file, so there is
only one.

## License

MIT © Nemanja Zbiljić. Copied skills keep their own licenses; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
