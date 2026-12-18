---
name: zpickup
description: Use when asked to pick up, resume, finish or revive old work, catch the user up on it, list what is unfinished, or decide whether a change is still worth finishing. Covers old branches, stashes, worktrees, uncommitted changes and stalled plan items. For inventory, assessment or a catch-up alone, leave the work untouched.
argument-hint: "[branch | stash | path | plan item]"
---

# zpickup

Finish the goal of the old work, not necessarily its code. A clean rebase
does not show that the work still belongs in the project.

## Find it

What the user wrote after the skill name says what to pick up:

- **A branch, a stash such as `stash@{2}`, a worktree path or a plan
  item.** Take that one.
- **A file, directory or package.** Check each unmerged branch with
  `git diff --stat <base>...<branch> -- <path>`, each stash with
  `git stash show --stat --include-untracked <stash>` and each worktree
  with `git status`. If several match, list them for the user to choose.
- **A description,** such as "the retry change from last month". Match it
  against branch names, commit subjects and stash messages.

With nothing named, list unfinished work, one line each:

- `git branch --no-merged <base>`, leaving out `backup/*`, with the last
  commit date and how far each branch is ahead and behind.
- `git stash list`.
- `git worktree list`.
- Items the plan store shows as in progress (see the `zwork` skill).

Stop after an inventory. If asked to resume without a target, ask which
item.

## What it was for

For any selected stash, save the SHA from `git rev-parse 'stash@{n}'`
before inspection. Read `git stash show -p --include-untracked <sha>`.

Read the commits, their messages, the plan item or issue, and any notes
left with the work. State the smallest goal it was trying to reach. Notes
and descriptions are context, not proof: check them against the code.

## What changed around it

Fetch, then read what the base branch gained since the work branched off:

- Is the same problem already solved?
- Did it already land as other commits, such as a squash merge? If the
  branch was pushed and you can reach its host, look for a pull request
  from it, open or closed.
- Was the code it changes moved, deleted or simplified on purpose?
- Did APIs, types or schemas it relies on change?
- Would it bring back old behavior, or create a second way to do one
  thing?

## Verdict, before the rebase

- **KEEP.** The goal still matters and the shape is right. Rebase and
  finish.
- **REWORK.** The goal still matters, but the old code would be the wrong
  shape now. Say what you will redo in two lines, then continue.
- **DROP.** It is superseded or no longer worth its cost. Give the
  evidence and stop. Delete or close nothing unless asked.

Be willing to say DROP. Age alone is not evidence, and effort already
spent is not a reason to keep work alive.

Settle a close call, or a rewrite that would change the goal, with
`zcouncil` before asking, as "Before asking the user" in `zwork` says.
For a catch-up alone, name it as the decision in Next step instead.

## Brief

For assessment or a catch-up alone, stop at the verdict with a brief the
user can read in 15 seconds. Use plain words, not commit logs:

- **What it is:** the problem, and why it matters now, in one sentence.
- **Where it's at:** what is built. For a branch, also how far behind
  the base and whether it merges cleanly
  (`git merge-tree --write-tree <base> <branch>`).
- **What's left:** up to three items, or nothing.
- **Next step:** the verdict as one action or decision.

## Keep the original

Before resuming:

- For a branch, record the tip and create `backup/<name>` at it.
- Restore a stash in a new worktree so checking out its old base cannot
  overwrite ignored files in the current checkout. Use the saved SHA:
  `git worktree add -b feature/<slug> <new-path> '<sha>^1'`, then
  `git -C <new-path> stash apply --index <sha>`. Keep the stash. Continue
  in the new worktree and check the restored files before committing.
- Check for an active session and ask before taking uncommitted work.

Preserve authorship. Add your commits on top of the inherited ones.

## Rebase

1. Check for local file collisions as in `zwork` under Worktree safety.
   Rebase onto the fetched base with `--no-update-refs` to keep the backup
   in place.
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

Continue with the steps in `zwork`, including reproduction before a bug
fix. Include the inherited work in the review.

Add to the report: what you inherited, the verdict with its evidence, and
the backup ref.
