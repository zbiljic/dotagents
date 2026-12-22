# OpenSpec handoff plan template

A plan is one OpenSpec change. Its executor has **zero context**: it has not
seen the advisor session, the audit or any other plan, and it may be a
smaller model. It follows explicit instructions well and fills gaps badly.
Three properties make a plan executable by such a model:

1. **Self-contained context.** Paths, excerpts, conventions and commands are
   in the change itself.
2. **Verification gates.** Every task ends with a command and its expected
   result, so the executor never judges success.
3. **Hard boundaries and escape hatches.** An out-of-scope list, and STOP
   conditions instead of improvisation.

## Writing a change

1. **Name** it for its outcome, kebab-case and starting with a verb:
   `fix-stream-cancel-race`, `add-embedding-batch-limit`. It must be unique
   among active and archived changes.
2. **Create** it: `openspec new change <name> --store <id> --goal "<outcome>"`,
   then put the frontmatter below at the top of its proposal.md.
3. **Write** proposal, specs, design and tasks, in that order. Before each,
   read `openspec instructions <artifact> --change <name> --store <id>`: the
   schema decides headings, file names and the spec delta format. This
   template decides content and detail, and wins where the two disagree;
   keep the separate Tests group, verification tasks, Done criteria and
   Record even though the schema suggests folding tests into each group.
4. **Order** the work: write prerequisites first and list them in
   `depends-on`, with no cycle. Place the change and refresh the project
   roadmap following [roadmap.md](roadmap.md). Preserve existing preferences
   during review unless the intent or prerequisites changed.
5. **Validate** with `openspec validate <name> --store <id> --strict` until
   clean, and check `openspec status --change <name> --store <id>` shows
   every artifact done, or specs skipped under `skip_specs: true`.
6. **Commit and push** as SKILL.md describes under The store.

Fill every placeholder from your own reads. Omit only a section that is genuinely inapplicable, and say why in
one line instead of deleting it silently.

---

## `.openspec.yaml` and frontmatter

`openspec new change` writes `schema`, `created` and `goal` to
`.openspec.yaml`. Keep only OpenSpec's keys there; add `skip_specs: true`
when no observable behavior changes. The plan's own state goes at the top
of proposal.md as frontmatter:

```yaml
---
status: planned           # planned | in-progress | blocked | done
priority: P2              # P1 | P2 | P3
order: <N>                # positive integer in this project; omit for no preference
plan-created: '<YYYY-MM-DD>' # copy created from .openspec.yaml once
effort: S                 # S hours | M about a day | L several days
risk: LOW                 # LOW | MED | HIGH, risk of the fix itself
confidence: HIGH          # HIGH | MED | LOW
category: bug             # bug | security | perf | tests | tech-debt |
                          # migration | dx | docs | direction
depends-on: []            # change names that must land first
selection: user request   # user request | selected finding | default top 3-5
needs-user: null          # or the decision, credential or access needed
planned-at:
  commit: <full SHA of the code repository>
  date: <YYYY-MM-DD>
  dirty: none             # or the uncommitted paths the excerpts reflect
---
```

The executor and the lifecycle add `branch`, `started`, `blocked`,
`unverified` and `commits` later. Never put a secret value in any of
them.

## `proposal.md`

```markdown
# <the outcome, as in --goal: what is true after this change>

## Why

<2-5 sentences: the concrete problem, its evidence-backed cost, and what
improves when this lands. Written so the executor understands the intent: the
intent is what lets a correct judgment call happen when a detail is off. For a
spike, name the question and the decision or artifact that completes it.>

## What Changes

- <Each change, specific. Mark breaking changes with **BREAKING**.>

## Capabilities

### New Capabilities

- `<capability-path>`: <behavior it covers>

### Modified Capabilities

- `<existing-capability-path>`: <requirement that changes>

<Leave both empty and set `skip_specs: true` for a pure refactor, tooling or
docs change. Do not invent a requirement to satisfy validation.>

## Impact

- Category, priority, effort, risk, confidence: <values and one line why>
- Planned at: commit `<short SHA>`, <date>
- Depends on: <for each change name: the outcome it must deliver and why it
  must come first; or none>
- Code: <files, packages, APIs, CLIs affected>
- Users and systems: <who notices, compatibility, migration>
```

## `specs/<capability-path>/spec.md`

Only for behavior a user or another system can observe. A bug fix usually
modifies a requirement: its scenario states the correct behavior and becomes
the regression test. Copy a MODIFIED requirement whole from
`openspec/specs/<capability-path>/spec.md` and edit it. Follow the schema's
delta rules exactly (`## ADDED Requirements`, `### Requirement:`,
`#### Scenario:` with WHEN and THEN).

## `design.md`

Always written, even when the schema calls it optional: it carries the
handoff detail.

```markdown
# Design

> **Executor instructions.** This change lives in the plans repository,
> store `<id>`, folder `projects/<owner>/<repo>/openspec/changes/<name>/`;
> the code lives in `<owner>/<repo>`. Edit code only in the code repository
> and this change only in the plans clone; never copy these files into the
> code repository. Read the whole change before editing code: proposal,
> specs, this design and tasks. Do the tasks in order, run every
> verification and confirm its expected result before the next one. Tick a
> task (`- [x]`) only after its verification passes. On a STOP condition,
> stop and report; do not improvise. Record progress under `## Record` in
> tasks.md, and commit and push the plans clone after each task group.
>
> **Drift check (run first).** In the code repository:
> `git diff --stat <planned-at SHA>..HEAD -- <in-scope paths>` and
> `git status --short`. If an in-scope file changed, compare the excerpts
> under Context with the live code. A mismatch is a STOP condition.

## Context

- `<path>:<lines>` — <role and the symbol that matters>
- <Short excerpts of the code as it is today, each with `file:line`, enough
  to confirm the executor is looking at the right thing.>
- <Data flow, callers and the observed baseline. Distinguish a suspected
  cause from one the evidence establishes.>
- <The repository convention to match, with a short excerpt of one exemplar
  and its path: "Errors use `cactus:` prefixes, see `agent.go:88-97`.">
- <ADR, product or design constraints and vocabulary, quoted: the executor
  has not read those documents.>

## Commands

| Purpose | Command and directory | Expected result | Advisor check |
| --- | --- | --- | --- |
| <setup, if needed> | <exact command> | <exit 0 / output> | <seen in config / ran / unavailable> |
| <focused tests> | <exact command> | <assertions> | <result> |
| <build, vet, lint> | <exact command> | <exit 0> | <result> |

<Exact commands from this repository, verified during recon. Do not imply
the advisor ran something it did not.>

## Goals / Non-Goals

**In scope** (the only files to modify):

- `<path>`
- `<path>` (create)

**Out of scope** (do not touch, even though they look related):

- `<path or behavior>` — <why>

## Decisions

- <Choice> over <alternative>, because <reason>.

## Git workflow

- Branch: <from the repository's convention; the operator's own settings win>
- Commits: <style seen in `git log`, with one real example>
- Push code or open a pull request only when the operator asks. Record
  progress separately in the plans clone as described above.

## Risks / Trade-offs

- [<Risk>] → <mitigation>

## STOP conditions

Stop and report back if:

- The code at the Context locations does not match the excerpts.
- A verification fails twice after a reasonable fix attempt.
- The fix needs an out-of-scope file.
- <Observable result that would rule out the proposed approach.>

## Maintenance notes

- <What future changes will interact with this, and what to revisit.>
- <What a reviewer should look at closely.>
- <Follow-ups deliberately left out of this plan, and why.>

## Suggested executor toolkit

<Optional: skills or documents worth using, and for which task. Omit when
none apply.>
```

## `tasks.md`

```markdown
## 1. <First step, imperative>

- [ ] 1.1 <Exact change: files, symbols, and the target shape when it is
  load-bearing>
- [ ] 1.2 Verify: `<command>` → <expected result>

## 2. <Next step>

- [ ] 2.1 ...
- [ ] 2.2 Verify: `<command>` → <expected result>

## 3. Tests

- [ ] 3.1 Add <test> in `<file>` covering <happy path, the regression, named
  edge cases>, modeled on `<existing test>`
- [ ] 3.2 Verify: `<test command>` → all pass, including <N> new tests

## 4. Done criteria

Machine-checkable. ALL must hold:

- [ ] 4.1 `<check command>` → <result>
- [ ] 4.2 `<test command>` → all pass, including the new tests
- [ ] 4.3 `grep -rn "<old pattern>" <path>` → no matches
- [ ] 4.4 `git diff --name-only <base>...HEAD` lists only in-scope paths
- [ ] 4.5 In the plans clone: `status: done`, `branch` set, a Record entry
  with the proof, and `mise run roadmap:update <owner>/<repo>` run there
  (report any error it names); tick this last, in the same commit, then push

## Record

- <YYYY-MM-DD> planned at `<short SHA>`<, from audit finding N / at the user's request>.
```

If the approach depends on an uncertain assumption, make the smallest
check that could disprove it the first task, before edits. Give the
expected result and tie the contrary result to a STOP condition.

Order steps so the code builds between them: add the new path, switch
callers, then remove the old path. OpenSpec counts every checkbox in
tasks.md as a task, so number task lines `N.M` and never write a Record
entry as a checkbox.

## Quality bar — check before finishing each plan

- Could a model that never saw this repository execute it with only the
  change and the repository? Inline anything that needs this session.
- Is every verification a command with an expected result?
- Does every task name exact files and symbols?
- Are the STOP conditions about this plan's real risks?
- Would a reviewer reading only Why and Done criteria know what they approve?
- No secret values anywhere: locations and credential types only.
- `planned-at` is filled, and the drift check's paths match In scope.
