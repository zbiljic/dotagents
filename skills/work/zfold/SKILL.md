---
name: zfold
description: Use when asked to clean up commit history, fold in fixes, split a mixed commit, regroup or reorder commits, or rebuild a branch from its final tree. Also use after review approves a branch and before landing if fixup commits remain. Preserve the final tree.
argument-hint: "[branch | fixups only]"
---

# zfold

A branch should tell the story of the change, not of how it was written.
Only the commits change. The files at the tip stay exactly as they are.

## When

- After review approves, and before the branch is pushed or landed. Not
  while a review is open: reviewers compare rounds by commit.
- Only commits that are not on the base branch yet.
- Work in the checkout that has the branch (`git worktree list`). It is
  clean, and no rebase, merge, cherry-pick or revert is in progress.
- The range has no merge commits. Do not flatten one silently: choose a
  range after it, or ask.

Record the branch tip as `<tip>`, a SHA. `<start>` is
`git merge-base <base> <tip>`. Use the remote base branch as `<base>`
when it is ahead of the local one. Rebase onto `<start>`, never onto the base
branch: that would pull in new base commits and change the tree.

If the branch was pushed before, the rewrite stays local until the user
asks to push. Then use `--force-with-lease`.

## Before rewriting

Read `git log --reverse --stat <start>..<tip>` and inspect unclear patches.
Look for fixes, fragmented changes and mixed commits. In `fixups only`
mode, skip regrouping and splitting. If no rewrite is needed, say so and
stop before creating a backup or worktree.

## Keep it safe

1. Check for local file collisions as in `zwork` under Worktree safety.
   Create a backup branch at the tip: `backup/<slug>-<short sha>`, where
   `<slug>` is the branch name with `/` turned into `-`.
2. Rewrite the branch. Pass `--no-update-refs` to every rebase, so the
   backup and other branches stay where they are.
3. Compare `git rev-parse <tip>^{tree}` with `git rev-parse HEAD^{tree}`.
   They must be equal. If they differ, reset the branch to the backup and
   report what went wrong.

The tree is the same, so the proof and the review still hold. Do not run
the review again because of a fold.

Write new and changed messages with the `zcommit` skill when it is
installed.

Keep authorship. Do not fold one author's commit into another author's
unless the user asked for it.

Other local branches built on these commits still point at the old ones
afterwards. Find them with `git branch --contains <old>`, where `<old>` is
`git rev-list --reverse HEAD..<tip> | head -1`. Leave out the backup, and
name the rest in the report. If `<old>` is empty, nothing was rewritten.

## Fold fixes

A fix belongs in the commit that introduced what it corrects.

- **Marked fixes.** Commits made with `git commit --fixup=<sha>` fold with
  `git rebase --autosquash <start>`.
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
`git rebase --exec '<check>' <start>`.

## Split

Split independent changes even in a single-commit branch. For splits,
moving hunks or a rebuild, follow [references/split.md](references/split.md).

## Report

The commit list before and after, what was folded into what, what was left
alone and why, the backup branch, branches left on the old commits, and
that the trees are identical.
