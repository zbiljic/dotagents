---
name: zcommit
description: Commit the current changes with a short message. The subject aims for 50 characters, a body is added only when it tells the reader something the diff cannot, and body lines wrap at 72. Use when asked to commit or to write a commit message, especially in a session where the changes are already known.
---

# zcommit

Commit the work with a message that can be read at a glance. You already write
good commit messages; this skill only holds the lengths and keeps the body
honest.

## What to commit

- If you made or reviewed the changes in this session, do not read the diff
  again. Run `git status --short` to see what is staged. Otherwise read
  `git diff --cached`, or `git diff` when nothing is staged.
- Commit what is staged. If nothing is staged, stage the files that belong to
  this work by name. Leave unrelated changes alone and mention them.

## Subject

- Aim for 50 characters or fewer. This is a target, not a hard limit, but
  never go past 72.
- When it runs long, cut rather than squeeze: drop file names, articles and
  detail that belongs in the body. Abbreviating words makes it worse.
- Follow the repository's style, which `git log -8 --format=%s` shows. Without
  a clear style, use Conventional Commits: `type(scope): description`.
- Imperative mood, lowercase description, no trailing period.
- Name the change, not the activity: `fix(auth): refresh token before expiry`,
  not `fix(auth): fix token bug`.

## Body

Most commits do not need one. Leave it out when the subject says everything: a
rename, a typo, a dependency bump, formatting, a small self-evident fix.

Add a body when the reader needs something the diff cannot tell them: why the
change was made, what behaves differently afterwards, a trade-off taken, or a
breaking change and what to do about it.

- Put one blank line between the subject and the body.
- Wrap every line at 72 characters. Only a URL, a command or a trailer that
  cannot be broken may run longer.
- Explain why, in a few sentences or short bullets. Do not list the files or
  retell the diff, and do not use headings.

## Commit and check

```sh
git commit -F - <<'EOF'
fix(auth): refresh token before expiry

Requests made in the last seconds of a token's life failed with 401
because the refresh ran only after the server rejected the token.
EOF
git log -1 --format=%B | awk 'length > (NR == 1 ? 50 : 72) { printf "line %d: %d characters\n", NR, length }'
```

The check prints nothing when the lengths are fine. If it prints a body line,
rewrap it. If it prints the subject, shorten it when that loses no meaning and
keep it otherwise. Fix the message of the commit you just made with
`git commit --amend -F -` and run the check again.

Do not use `--no-verify`, and do not push unless asked.
