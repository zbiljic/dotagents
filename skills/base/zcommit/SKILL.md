---
name: zcommit
description: Use whenever creating a Git commit or drafting a commit message, whether requested directly or as part of a larger task. Group changes by intent and explain substantial changes in the body.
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

## Who writes it

You do, by the rules below, unless your agent instructions (`AGENTS.md`,
`CLAUDE.md` or the file your agent uses) name a writer in a `Commits:`
line under `## Work`. Then get each message as
[references/writer.md](references/writer.md) says. A project's line wins
over the global one, and `none` means no writer. When asked to write it
yourself, do so whatever the line says.

## Subject

Keep Git's `fixup!`, `squash!` and `amend!` subjects intact at any length for
autosquash. Apply these rules to other subjects.

- Name the primary outcome in concrete terms a maintainer would search
  for in `git log`. Say it in the words of someone who uses the project,
  not terms coined in this change: `encrypt backups on protected targets`,
  not `protect the objects of a target`.
- Match the subject format in `git log -8 --format=%s`. Without a clear
  style, use Conventional Commits, e.g. `fix(auth): refresh token before expiry`.
- Use the imperative, a lowercase description and no trailing period.
- Aim for 50 characters. Cut incidental detail. Avoid abbreviations.
  Never exceed 72.
- Omit versions and digests throughout unless they identify the change
  (a release or upgrade) or explain a compatibility constraint.

## Body

Read the message as a maintainer scanning `git log` without the diff, the
plan or your session. Explain or replace any term they would have to look
up. Leave design detail to the docs and code comments.
Use the subject alone for self-explanatory changes, even a mechanical
rename across many files.

Write a body for substantial changes in behavior or when the reason
or consequences are hard to infer from the subject. Explain what
changes and why it matters. For a new workflow, describe how the parts
work together. Even a small fix may need a sentence about a failure
mode, trade-off or migration step. Use only facts supported by the
change or task context. Skip file lists, test walkthroughs and local
Git housekeeping. Aim for 60 words or fewer, never over 100.

Leave a blank line after the subject. Use short prose or bullets without
headings. Wrap at 72 characters except for unbreakable URLs, commands or
trailers.

```text
feat: validate and commit manual file edits

The server checks references across each batch of edits from the
file watcher. It saves rejected edits and the reasons for rejection
in an untracked inbox.

If a file fails an individual check, the server restores files
deleted in the same batch because a deletion may be half of a
failed rename.
```

## Commit and check

When the index contains exactly the group, use `git commit -m 'subject'`
or, for a message with a body,

```sh
git commit -F - <<'EOF'
fix(auth): refresh token before expiry

Requests made in the last seconds of a token's life failed with 401
because the refresh ran only after the server rejected the token.
EOF
```

To leave other staged changes alone, add `--only` to either command
and put `-- <paths>` after the options, before any `<<'EOF'`.
Use this only when every working-tree change in those paths belongs in
the commit. Include deletions and both sides of renames.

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
