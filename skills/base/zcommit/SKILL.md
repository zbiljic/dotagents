---
name: zcommit
description: Use whenever creating a Git commit or drafting a commit message, whether requested directly or as part of a larger task. Group changes by intent and default to a short subject alone.
---

# zcommit

## What to commit

- Run `git status --short`. If anything is staged, limit the work to that
  selection. Otherwise consider only changes that belong to this task.
  Leave unrelated changes alone and mention them.
- If you already made or reviewed the changes this session, use that context.
  Otherwise read `git diff --cached` for staged work or `git diff` and the
  relevant untracked files for unstaged work.
- Unless the user specifies the grouping, split changes a maintainer might
  revert independently, even in the same file. Keep a change with its tests,
  docs and generated files. Keep each commit buildable.
- Stage one group at a time by path or hunk. If splitting would disturb
  partial staging, commit the selection as staged without path arguments
  and suggest the split. If that would include unrelated work or violate
  requested grouping, leave the index intact and explain why.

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

For each group, use `git commit -m 'subject'` or, when a body earns its place,

```sh
git commit -F - <<'EOF'
fix(auth): refresh token before expiry

Requests made in the last seconds of a token's life failed with 401
because the refresh ran only after the server rejected the token.
EOF
```

Check each commit before moving on.

```sh
git log -1 --format=%B | awk '
  NR == 1 && /^(fixup|squash|amend)! / { next }
  length > (NR == 1 ? 50 : 72) { printf "line %d: %d characters\n", NR, length }
'
```

Shorten flagged subjects when meaning survives and rewrap long body lines.
Correct only the commit you just made with `git commit --amend -F -`, then
check again.

Never use `--no-verify`. Push only when asked.
