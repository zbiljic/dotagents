---
name: zfold
description: Tidy the commits of a branch before it lands, without changing its final tree. Folds review fixes into the commits they correct and regroups a long run of commits into fewer coherent ones, never into one big squash. Use after review approves a branch, when asked to fold, fix up or clean up commits, or before landing a branch that still has fixup commits.
argument-hint: "[branch | fixups only]"
---

# zfold

A branch should tell the story of the change, not of how it was written.
Only the commits change. The files at the tip stay exactly as they are.

## When

- After review approves, and before the branch is pushed or landed. Not
  while a review is open: reviewers compare rounds by commit.
- Only commits that are not on the base branch yet.
- The working tree is clean and no rebase is in progress.

If the branch was pushed before, the rewrite stays local until the user
asks to push. Then use `--force-with-lease`.

## Keep it safe

1. Create a backup branch at the tip: `backup/<slug>-<short sha>`.
2. Rewrite the branch in place.
3. Compare `git rev-parse <backup>^{tree}` with `git rev-parse HEAD^{tree}`.
   They must be equal. If they differ, reset the branch to the backup and
   report what went wrong.

The tree is the same, so the proof and the review still hold. Do not run
the review again because of a fold.

Keep authorship. Do not fold one author's commit into another author's
unless the user asked for it.

## Fold fixes

A fix belongs in the commit that introduced what it corrects.

- **Marked fixes.** Commits made with `git commit --fixup=<sha>` fold with
  `git rebase --autosquash <base>`.
- **Unmarked fixes,** such as "fix typo" or "address review". Find the
  commit on the branch that introduced the lines each one changes, with
  `git blame <fix>^ -- <file>`. When all of a fix maps to one commit, fold
  it there.
- **Leave a fix as its own commit** when it spans several commits, when
  folding it conflicts, or when it corrects code that was already on the
  base branch. Give it a message that says what it fixes. Do not force a
  fold.

When asked for fixups only, stop here.

## Fewer commits

Do this only when the branch has more commits than the change has parts.

Group by intent, not by file and not by the order the work happened in.

Keep a boundary between two commits when it earns its place:

- Either side can be understood, checked or reverted by itself.
- It separates a move or a mechanical refactor from a change in behavior.
- It puts shared types, schemas or interfaces before the code that uses
  them.

Fold commits together when the boundary only mirrors how the work went:
work in progress, checkpoints, "more of the same".

One commit is the right answer only when the change has no meaningful
order inside it. Do not squash everything into one because it is easy.

Each commit that remains should build. Check where that is cheap, with
`git rebase --exec '<check>' <base>`. Write the messages by the `zcommit`
rules when that skill is installed.

Splitting a mixed commit or moving hunks between commits is a bigger job.
Use the `rewrite-git-history` skill for it when it is installed. Otherwise
leave those commits alone and say so.

## Report

The commit list before and after, what was folded into what, what was left
alone and why, the backup branch, and that the trees are identical.
