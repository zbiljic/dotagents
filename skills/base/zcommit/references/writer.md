# Writing through another agent

`Commits:` in the `## Work` section names who writes the messages:

- **A member** of the `## Work` table. Use its agent, model and effort.
- **A command,** when the whole value is in backticks. It reads the brief
  on stdin and prints the message.

Write the message yourself when you already run the named model, for
`fixup!`, `squash!` and `amend!` commits, and for records in a separate
plans repository.

## Brief

Call the writer once per commit, after the commit's content is settled.
You know why the change was made and the writer does not, so give it the
reason, the failure or the trade-off. Leave out your own draft.

```text
Use the `zcommit` skill to draft one commit message. Write it yourself,
without starting another agent. Do not stage, commit or edit anything.
Reply with the message and nothing else.

Read the change with: <git diff --cached | git diff HEAD -- <paths> | git show <sha>>
New files that diff leaves out: <untracked paths, or drop this line>
Why: <reason and facts the diff does not show>
```

## Call

Run the call headless from the checkout, whatever `Sessions:` says. Keep
the brief and the reply in a new temporary directory outside the
repository for each call. It takes about half a minute, so allow a few
before you give up.

```sh
codex exec -m <model> --effort <effort> -s read-only --ephemeral \
  -o <reply> - < <brief>

claude -p --model <model> --effort <effort> --no-session-persistence \
  --tools "Bash,Read,Skill" --allowedTools "Skill" "Read" \
  "Bash(git status *)" "Bash(git diff *)" "Bash(git log *)" \
  "Bash(git show *)" < <brief> > <reply>
```

For a member with another agent, use that CLI's own headless, read-only
mode. Without one, write the message yourself and say so in the report.

## Use the reply

Remove any code fence around it. Check it against the diff and the rules
in `SKILL.md`. Correct wrong facts, long lines and terms the rules
forbid, and cut a body over 100 words. Keep the rest of the wording.

The reply replaces only the message. Commit, amend or hand back the draft
as the request and the calling skill say, with the same paths and options
as for a message of your own.

If the call fails, is denied or returns no message, write the message
yourself and go on. Name the failure in your report. Do not try another
model or wider permissions.
