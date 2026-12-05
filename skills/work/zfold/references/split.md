# Split and rebuild

Use this to split a mixed commit, to move hunks between commits, or to
rebuild the whole branch from its final tree. Everything in `SKILL.md`
still applies. The only difference is that the new commits are built in
a separate worktree, and the branch moves only at the end.

## Scope

- To split one commit, or move hunks between a few, keep the others as
  they are. `<c>` is the last commit that changes and `<first>` the
  oldest. Build the worktree below at `<c>` and reset it to `<first>^`.
  After the new commits are made, if `<c>` is not the tip, run
  `git cherry-pick --allow-empty <c>..<tip>` there.
- To rebuild the branch, the range is `<start>..<tip>`. If the user names
  the first commit to rewrite, use its parent as `<start>`.
- A range that starts at the root commit is out of scope. Say so.
- Asked only to suggest or review: present the plan and stop. Make no
  refs, worktrees or commits.

## Plan from the final tree

Plan the commits from the whole diff of the range. The commits that
are there now show how the work went, not where its parts are.

- Each hunk goes to the planned commit that owns its behavior. This is
  often not the first commit or the largest one. Do not recreate a bug
  that a later commit fixed.
- A run of fixes in one area often shows a missing boundary, such as a
  contract or a test layer.
- Keep tests, generated files, lockfiles and narrow docs with the change
  they belong to. Broad docs, benchmarks, packaging and CI can come later
  as their own commits.
- Do not split by layer if that leaves a commit that does not compile.

Before you build, list the plan: the order, the message, the source
commits and the files or hunks of each commit.

## Build in a separate worktree

After the backup:

```sh
git worktree add -b rewrite/<slug> <tmp>/<slug> <tip>      # or <c>
git -C <tmp>/<slug> reset --mixed <start>                 # or <first>^
```

Put `<tmp>` outside the repository. Run every later command with
`git -C <tmp>/<slug>`. The whole change is now unstaged. Commit it one
intent at a time:

- Stage whole files with `git add <paths>`, never `git add .`.
- For a mixed file, first mark a new one with `git add -N <path>`. Then
  use `git add -p`. Without a terminal, write the hunks to a patch file
  outside the worktree and run `git apply --cached <patch>`.
- Before each commit, check `git diff --cached` and the diff that is
  still unstaged.
- A commit made only from one author's commits keeps that author:
  `git commit -C <sha>` with one of them, then `git commit --amend` for
  the new message. `-C` also keeps that commit's author date.
- Do not use `--no-verify`. If a hook needs a later change, move the
  boundary.

The unstaged rest makes checks run in the worktree unreliable. Run the
build check from `SKILL.md` only after the last commit, and install the
project's dependencies in the worktree first.

## Apply

Run the tree check against `rewrite/<slug>`. Then check the conditions
in `SKILL.md` again in the checkout that has the branch, and that the
branch is still at `<tip>`. If anything changed, stop and keep the
worktree.

```sh
git -C <checkout> reset --hard rewrite/<slug>
```

Only when the branch now points at `rewrite/<slug>`, remove
`<tmp>/<slug>` with `git worktree remove` and delete `rewrite/<slug>`.

In the report, add the old-to-new commit map and the recovery command
`git -C <checkout> reset --hard <backup>`.
