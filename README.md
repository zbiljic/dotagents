# dotagents

Like dotfiles, but for coding agents: my personal collection of agent skills,
grouped into installable sets. One set is for every machine, and the others are
each for one kind of project.

Some skills are mine. The rest are copied in from other repositories and pinned
to an upstream commit, so an update is a diff I can review. All of them follow
the [Agent Skills](https://agentskills.io) format, so any agent that supports it
can use them.

```
skills/<set>/<name>/            →  a skill in a set, mine or copied
skills/<set>/skills-lock.json   →  source and commit of each copied skill
skills/<name>/                  →  a skill of mine that belongs to no set
```

## Install

The repository is private, so each tool uses your existing GitHub credentials.
[`npx skills`](https://github.com/vercel-labs/skills) works with any agent and is the
only tool needed.

To set up a machine, install the base set globally:

```bash
npx skills add zbiljic/dotagents/skills/base --skill '*' -g -a claude-code -a codex -y
```

`-a` names the agents to install for and `-y` skips the prompts. Change the `-a`
values for other agents, or drop both to be asked.

Everything else:

```bash
# See what is here
npx skills add zbiljic/dotagents --list

# One skill, into the current project
npx skills add zbiljic/dotagents --skill improve -a claude-code -a codex -y

# A whole set, into the current project
npx skills add zbiljic/dotagents/skills/swift --skill '*' -a claude-code -a codex -y
```

Run the set command once for each set a project needs. A project install writes
`skills-lock.json`; commit it, and `npx skills install` restores the same skills in
another checkout. To install from a local checkout, use its path instead of
`zbiljic/dotagents`.

Claude Code and Codex can also install a set as a plugin. Nothing is copied into the
project, and the set updates when the marketplace does:

```bash
# Claude Code
claude plugin marketplace add zbiljic/dotagents
claude plugin install zswift@zbiljic

# Codex
codex plugin marketplace add zbiljic/dotagents
codex plugin add zswift@zbiljic
```

A plugin is named after its set with a `z` in front, and its skills carry that name as
a prefix: `/zbase:zcommit`, `/zswift:swiftui-ui-patterns`. Installed with `npx skills`,
the same skills have no prefix: `/zcommit`.

## Sets

| Set | For |
|---|---|
| `base` | every machine and project |
| `work` | taking work from a local branch through checks and review to `main` |
| `extra` | picking from, one skill at a time |
| `web` | testing layouts with realistic data, refining interactions and reviewing animations in web apps |
| `swift` | Swift, SwiftUI and macOS apps |

My own skills:

| Skill | Set | What it does |
|---|---|---|
| `zcommit` | `base` | Groups changes by intent and explains substantial or non-obvious changes in the commit body |
| `zwork` | `work` | Finishes a request or plan item with a reviewed branch or a verified result that needs no merge |
| `zdebug` | `work` | Diagnoses failures and regressions with a reproducible case and a comparison |
| `zprove` | `work` | Gets evidence that a change works: locally, in CI, or deployed |
| `zreview` | `work` | Reviews a branch by risk, from self-review to two reviewers |
| `zcouncil` | `work` | Asks models of different providers the same question and reports where they differ |
| `zfold` | `work` | Folds review fixes into the commits they correct, regroups or splits commits, keeping the final tree |
| `zland` | `work` | Merges a reviewed branch into `main` when asked, with optional CI and deploy |
| `zupervise` | `work` | Runs the plan queue, a fresh worker session per plan; `go` lands eligible branches and plans up to three more rounds |
| `zpickup` | `work` | Finds an old branch, stash or stalled item, decides if it is still worth it, and finishes it |
| `board` | `extra` | Chats with the user on the team's Vercel Board: posts progress, asks and waits for answers |
| `openspec-improve` | `extra` | Audits a repository and writes `improve`-style plans as OpenSpec changes in the shared plans repository; the plan store for `work` |
| `zreflect` | `extra` | Recommends how to prevent a recurring mistake after a task or review |

The `work` skills use native subagents or headless CLIs by default.
Running inside Herdr no longer selects it automatically. To opt in,
install the `herdr` skill and add
`- Sessions: herdr` under `## Work` in your agent instructions (`AGENTS.md`,
`CLAUDE.md` or the file your agent uses).

For a custom session tool, point `Sessions:` at a local Markdown file
that explains how to start, identify, prompt, wait for, resume and close
sessions. For example, `- Sessions: ./docs/tmux-sessions.md` resolves
relative to the file containing the setting. Absolute paths and paths
like `~/.config/agents/sessions/wezterm.md` also work.

To have one model write all commit messages, name it under `## Work`:
``- Commits: Astra, through the `zcommit` skill``, where `Astra` is a row in
the member table. The value can also be a command, all of it in backticks,
that reads the brief on stdin and prints the message. Without the line, the
session that commits writes the message. `- Commits: none` in a project
turns off a global line.

The `work` skills call each other, so install the set as a whole. They read reviewer
models, the plan store and similar choices from a `## Work` section in those
instructions; the `zwork` skill lists the lines.

Copied skills:

| Skill | Set | Source |
|---|---|---|
| `cli-gh` | `base` | [PaulRBerg/agent-skills](https://github.com/PaulRBerg/agent-skills) |
| `show-me` | `base` | [humanlayer/skills](https://github.com/humanlayer/skills) |
| `improve` | `extra` | [shadcn/improve](https://github.com/shadcn/improve) |
| `break-ui` | `web` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| `emil-design-eng` | `web` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| `interrupt-ui` | `web` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| `review-animations` | `web` | [emilkowalski/skills](https://github.com/emilkowalski/skills) |
| `macos-spm-app-packaging` | `swift` | [Dimillian/Skills](https://github.com/Dimillian/Skills) |
| `swift-concurrency-expert` | `swift` | [Dimillian/Skills](https://github.com/Dimillian/Skills) |
| `swiftui-liquid-glass` | `swift` | [Dimillian/Skills](https://github.com/Dimillian/Skills) |
| `swiftui-performance-audit` | `swift` | [Dimillian/Skills](https://github.com/Dimillian/Skills) |
| `swiftui-ui-patterns` | `swift` | [Dimillian/Skills](https://github.com/Dimillian/Skills) |
| `swiftui-view-refactor` | `swift` | [Dimillian/Skills](https://github.com/Dimillian/Skills) |

For group entrances, `emil-design-eng` and `review-animations` also point
to the upstream `choreograph` skill. The `web` set includes the inline
timing guidance and omits that additional skill.

The pinned commit and license of each one is listed in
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

For changes to workflow behavior, see the [skill evaluations](evals/README.md).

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
plugin, named with the `pluginPrefix` from `sets.json`. Codex and `npx skills` both
read the Claude Code marketplace file, so there is only one.

## License

MIT © Nemanja Zbiljić. Copied skills keep their own licenses; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
