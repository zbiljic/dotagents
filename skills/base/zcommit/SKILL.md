---
name: zcommit
description: Use whenever creating a Git commit or drafting a commit message, whether requested directly or as part of a larger task. Group changes by intent and default to a short subject alone.
---

# zcommit

## What to commit

- Run `git status --short`. Follow the user's explicit scope. Otherwise
  include the changes you made or reviewed for this task, staged or
  unstaged. Without task context, use the staged selection if present.
- Read unfamiliar changes with `git diff --cached`, `git diff` and the
  relevant untracked files. Leave unrelated changes alone, including
  staged ones, and mention them.
- For a message only, draft it without staging or committing.
- If asked to commit the entire index, commit it as is without path
  arguments unless the user requests a split. For staged subsets or
  splits, include only the selected staged hunks in each commit.
- Unless the user specifies the grouping, split changes a maintainer might
  revert independently, even in the same file. Keep a change with its tests,
  docs and generated files. Keep each commit buildable.
- If scope is unclear or you cannot isolate a group without disturbing
  partial staging, leave the index intact and ask. Otherwise stage each
  group by path or hunk and verify what will be committed before committing.

## Subject

Keep Git's `fixup!`, `squash!` and `amend!` subjects intact at any length for
autosquash. Apply these rules to other subjects.

- Name the outcome. If the body has to explain what changed, rewrite the
  subject or reconsider the split.
- Follow `git log -8 --format=%s`. Without a clear style, use Conventional
  Commits, e.g. `fix(auth): refresh token before expiry`.
- Use the imperative, a lowercase description and no trailing period.
- Aim for 50 characters. Cut incidental detail. Avoid abbreviations.
  Never exceed 72.
- Omit versions and digests throughout unless they identify the change
  (a release or upgrade) or explain a compatibility constraint.

## Body

Default to the subject alone. What would a future maintainer still need to
know after reading the subject and diff, including comments? If nothing,
stop there.

Keep only a known reason, trade-off, failure mode or required migration step
that answers that question. One sentence often suffices. Skip feature lists,
test walkthroughs and local Git housekeeping.

Leave a blank line after the subject. Use short prose or bullets without
headings. Wrap at 72 characters except for unbreakable URLs, commands or
trailers.

## Commit and check

When the index contains exactly the group, use `git commit -m 'subject'`
or, when a body earns its place,

```sh
git commit -F - <<'EOF'
fix(auth): refresh token before expiry

Requests made in the last seconds of a token's life failed with 401
because the refresh ran only after the server rejected the token.
EOF
```

To leave other staged changes alone, use
`git commit --only -m 'subject' -- <paths>` only when every working-tree
change in those paths belongs in the commit. Include deletions and both
sides of renames.

Check the committed paths and message before moving on.

```sh
git show --stat HEAD
git log -1 --format=%B | awk '
  NR == 1 && /^(fixup|squash|amend)! / { next }
  length > (NR == 1 ? 50 : 72) { printf "line %d: %d characters\n", NR, length }
'
```

Shorten flagged subjects when meaning survives and rewrap long body lines.
Correct only the commit you just made with `git commit --amend --only -F -`, then
check again.

Never use `--no-verify`. Push only when asked.
