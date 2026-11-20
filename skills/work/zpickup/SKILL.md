---
name: zpickup
description: Pick up unfinished work in a project, such as an old branch, a stash, a worktree, uncommitted changes or a stalled plan item. Decides whether it is still worth finishing, brings it onto the latest base branch and completes it. Use when asked to pick up, resume, finish or revive old work, or to list what is lying around unfinished.
argument-hint: "[branch | stash | path | plan item]"
---

# zpickup

Finish the goal of the old work, not necessarily its code. A clean rebase
does not show that the work still belongs in the project.

## Find it

What the user wrote after the skill name says what to pick up:

- **A branch, a stash such as `stash@{2}`, a worktree path or a plan
  item.** Take that one.
- **A file, directory or package.** Find the unfinished work that touches
  it: `git diff --stat <base>...<branch> -- <path>` for each unmerged
  branch, `git stash show --stat` for each stash, and `git status` in each
  worktree. One match is the work. List several for the user to choose.
- **A description,** such as "the retry change from last month". Match it
  against branch names, commit subjects and stash messages.

With nothing named, list what is unfinished, one line each, and ask which
one to take:

- `git branch --no-merged <base>` with the last commit date and how far
  each branch is ahead and behind.
- `git stash list`.
- `git worktree list`.
- Items the plan store shows as in progress (see the `zwork` skill).

## Keep the original

Before changing anything:

- Record the tip commit. For a branch, create `backup/<name>` at it.
- For a stash, record `git rev-parse stash@{n}`, then turn it into a
  branch with `git stash branch feature/<slug> stash@{n}` and commit the
  result as it is.
- Uncommitted changes in a checkout may belong to a session that is still
  running. Check for one, and ask before taking them.

Keep the original authorship. Add your commits on top of the inherited
ones. Do not squash someone else's commits into yours.

## What it was for

Read the commits, their messages, the plan item or issue, and any notes
left with the work. State the smallest goal it was trying to reach. Notes
and descriptions are context, not proof: check them against the code.

## What changed around it

Fetch, then read what the base branch gained since the work branched off:

- Is the same problem already solved?
- Was the code it changes moved, deleted or simplified on purpose?
- Did APIs, types or schemas it relies on change?
- Would it bring back old behavior, or create a second way to do one
  thing?
- Is the benefit still worth the cost of keeping it?

## Verdict, before the rebase

- **KEEP.** The goal still matters and the shape is right. Rebase and
  finish.
- **REWORK.** The goal still matters, but the old code would be the wrong
  shape now. Say what you will redo in two lines, then continue.
- **DROP.** It is superseded or no longer worth its cost. Give the
  evidence and stop. Do not delete the branch or the stash unless asked.

Be willing to say DROP. Age alone is not evidence, and effort already
spent is not a reason to keep work alive.

When the verdict is a close call, or a rewrite would change the goal, do
not stop to ask at once. Decide it with the `zcouncil` skill first, as
"Before asking the user" in the `zwork` skill says.

## Rebase

1. Rebase onto the freshly fetched base branch.
2. Resolve each conflict by the intent of the work and the newer rules of
   the base. If a conflict shows that the two disagree about the product,
   stop and reconsider the verdict.
3. Compare before and after with `git range-diff`. Nothing intended
   should have disappeared, and nothing that already landed should have
   come back.
4. Run the checks for the touched area.

If the branch was pushed before, update it with `--force-with-lease` only
when the user asked you to push.

## Finish

Continue with the `zwork` skill from its change step: finish the goal,
`zprove`, `zreview`, report. Tell the reviewer that the branch holds
inherited work, so the whole diff gets read.

Add to the report: what you inherited, the verdict with its evidence, and
the backup ref.
