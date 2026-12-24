---
name: zwork
description: Use when asked to take a task or issue end to end, work on the next plan, or keep going through plans one by one in the same session. Also use when another workflow needs a task implemented, checked and reviewed. Report a reviewed branch or a verified result with nothing to land.
argument-hint: "[task | plan item | next | keep going]"
---

# zwork

Finish one unit at a time. Pushing code, merging and deploying belong
to `zland` and happen only when the user asks for them.

## Settings

The skills of this set read a `## Work` section in the agent instructions
(`AGENTS.md`, `CLAUDE.md` or the file your agent uses). A project's
section wins over the global one, line by line, and a project's table
replaces the global one. Every part is optional:

```markdown
## Work

| Member | Agent | Model | Effort | Roles |
|---|---|---|---|---|
| Opus | claude | `claude-opus-5-5` | high | work, council |
| Astra | codex | `gpt-6.3-astra` | high | first review, council |
| Fable | claude | `claude-fable-5-2` | high | final review, council |

- Plans: `improve`
- Base: `main`, branches `feature/<slug>`
- Nits: fix when small and inside the change
- Review tabs: one per unit of work, closed on land
- CI: push the branch only when asked
- Deploy: none
- Workers: 1
- Commits: none
- Chat: none
- Decisions: council before asking, pass at 8/10
```

The table lists the models this set may start. `Agent` is the CLI that
runs the model. `Roles` assigns responsibilities. The `work` member
implements the unit. `first review` and `final review` are the two seats
of `zreview`, and `council` is a seat in `zcouncil`. An optional `plan`
role names the model that writes new plans for `zupervise`. A member can
hold several roles.

`Commits:` names who writes commit messages in the code repository: a
member of the table, such as `Commits: Astra`, or a command when the whole
value is in backticks. `zcommit` says how to call it. By default, without
the line or with `none`, the session that commits writes the message.

`Chat:` names the skill of a channel where the user follows each unit and
answers its questions, and can say which channel. Each unit has one thread
there, found by its branch name and started by whichever step finds none.
Write under your agent's name and the unit's slug, such as `claude-<slug>`.
Without the line, nothing is posted.

Without a line or a role, use the default its skill states. When a setting
names something you cannot find, such as a model, a skill or a command, say
so instead of substituting.

For `Sessions:` and agent lifecycle rules, follow
[Sessions](references/sessions.md). If the reference is missing, report
it before proceeding and leave sessions untouched.

## The unit of work

A unit is one request or one plan item. Before changing anything, state the
goal and what is out of scope in a sentence or two. With `Chat:`, this
starts the unit's thread.

For a plan item, `Plans:` names the skill that owns the plan store. The
default is `improve`, which keeps plans in `plans/` with an index in
`plans/README.md`. Whatever the store is:

- Read and update plans only in the configured store. Follow its rules
  for committing and pushing records in a separate plans repository,
  subject to the user's limits. Never include code in a plan push.
- Take the named item or the first ready item in the store's order.
  Follow the store's prerequisite rules in either case.
- If the base already meets the goal, verify it and follow the store's
  reconciliation rules. Otherwise run the drift check and stop on drift.
- Its scope, done criteria and stop conditions are binding. On a stop
  condition, follow **Recovering from a stop condition** below.
- Record it as in progress when you start. When its criteria pass, record
  the approved branch as done but unmerged, or record why nothing needs
  landing.
- The branch name from `Base:` wins over one the plan suggests.

## Where to work

1. Fetch, then find the base branch: `Base:`, else `main`, else the remote's
   default branch.
2. Reuse this unit's worktree if it has one. Before switching branches,
   check for local file collisions as below. Use a separate worktree for
   collisions, someone else's changes, retained outputs or another active
   session. Use `git worktree add` unless the selected session
   instructions specify a worktree command.
3. Start new branches as `feature/<slug>` from the fresh base. Stack on
   an unmerged prerequisite only when the user requests it and the plan
   store allows it. Record the stack. Never commit to the base branch.
   Install missing dependencies before checks.

## Worktree safety

Before a checkout, rebase, merge or worktree removal, inspect
`git status --short --ignored`, including files inside listed directories.

For a branch switch, rebase or merge, compare untracked and ignored
paths against `git diff --name-only --no-renames HEAD <target>` and the
paths touched by each commit to replay. Stop that operation in this
checkout on any collision, including file/directory conflicts.

After landing or verifying **Nothing to land**, remove only clean
worktrees created for this unit. Under `zupervise`, leave removal to the
supervisor after the worker exits. Keep worktrees still in use by another
session or holding local deliverables, including ignored files. Run
`git worktree remove <path>` from outside the worktree. Never force
removal. Report any retained worktree and why.

## Steps

1. **Check the premise.** Look for existing behavior that meets the goal
   or a redundant step you can remove. For a bug, capture the failure
   with `zprove` before editing. If the cause is unclear, use `zdebug`
   with that case.
2. **Change.** Make the smallest change that reaches the goal. Load the
   `zcommit` skill before the first commit and follow it for every commit
   to the repository, including reports meant for the repo. If it is not
   installed, say so in the report. Keep local deliverables out of
   disposable worktrees when the requested destination allows it.
3. **Prove.** Use `zprove` to repeat the case and run local checks.
4. **Review.** If nothing needs landing, skip to the report. Otherwise
   use `zreview` on the committed changes.
5. **Fold.** After approval, use `zfold` to check commit boundaries and
   fold review fixes.
6. **Report**, then stop. With `Chat:`, post it in the unit's thread too.

## Recovering from a stop condition

Stop the affected work immediately. Record and report the blocker and
evidence as the plan store requires. End the unit on drift, a safety or
scope violation, or an explicit user stop. If permission or a product
decision is needed, ask the user. For a technical blocker, including one
found during review, continue in the same session after that report:

1. Use `zdebug` on the failing case. Identify which assumption failed.
2. Choose a clear in-scope correction. For competing approaches, follow
   **Before asking the user** below, including `zcouncil`.
3. Before refreshing any excerpts, check for drift since the unit started.
   Compare its starting revision with the fresh base and separately
   inspect the branch commits and working tree. Exclude only changes
   verified as this unit's work. Stop on drift.
4. Reconcile through the plan store. Refresh or replace the plan against
   the actual checkout, preserving the goal, scope, constraints, safeguards,
   acceptance criteria and evidence. Run the revised plan's prerequisite
   and drift checks. If ready, publish the revision and its in-progress claim
   on this branch in one store update. Stay blocked if the checks fail
   or the store cannot preserve ownership.
5. Undo obsolete parts of this unit's work in follow-up changes. Turn
   the failure into a regression test where possible. Resume
   implementation, proof and review.

Allow at most two recovery attempts per unit, including replacement
plans. End the unit blocked if no viable approach remains, the same
blocker recurs without new evidence, or both attempts fail.

## Nothing to land

Use this only when the base already meets the goal or the task calls
solely for a report or file meant to stay uncommitted. Verify the result.
Check `git status --short` and account for every task change. If a branch
exists, confirm `git diff --quiet <base>...<branch>` exits 0.

Record **Nothing to land** with the evidence and complete any required
archive. Apply Worktree safety above before reporting success. Skip
empty commits, branch review, folding and landing. Continue from the base.

## Several plans

When asked to keep going, start the next ready item only after the
current unit's final report of an approved branch or **Nothing to land**.
A blocker report during recovery does not advance the queue. Give each
unit its own branch.

End the run if nothing is ready or if, after any allowed recovery, the
unit remains blocked or review ends without approval.

This keeps every unit in one session and lands nothing. For a long run,
for landing each unit, or for new plans when the queue is empty, the user
starts the `zupervise` skill, which gives each unit a fresh session.

## Before asking the user

Stopping to ask is the last step, not the first. Work through this order:

1. **Easy and cheap to undo.** Decide it yourself with a sensible default
   and list the decision in the report.
2. **A real choice between options.** Use the `zcouncil` skill to decide
   it, as its "Deciding instead of asking" section says. This covers a
   goal that can be read two ways, and a change you cannot prove the
   direct way. If no other proof is found, finish the branch anyway and
   report it as not verified. Such a branch is not landed without the
   user.
3. **Permission, or something only the user has.** Ask. No council can
   stand in for the user here: deleting data, touching production,
   writes outside the authorized repository and plan store, or a credential.

`Decisions:` in the Work settings sets the pass mark. `Decisions: ask me`
turns step 2 off, and a real choice then goes straight to the user.

With `Chat:`, put the question in the unit's thread and wait there. A
wait that times out is not an answer, so wait again. When the request says
nobody is watching, wait only once. Without `Chat:`, use the harness's
question tool, so the session shows that it is waiting. Put the whole
context in the question, with the council's result when there was one. If
there is no such tool or no answer comes, leave the branch as it is and
start the report with the question.

Being unattended adds no permission to push, merge or deploy.

## Report

Lead with the outcome and branch if any. Give checks and results, review
depth and verdict or why review was skipped. Always state what remains
unverified or blocked, even if the answer is "nothing". Include the
worktree, local output paths, plan state and open sessions when relevant.

Include decisions, council scores and declined findings with reasons when
applicable. Omit routine steps.
