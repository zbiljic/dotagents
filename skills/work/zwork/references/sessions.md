# Sessions

Read `Sessions:` under `## Work` in the agent instructions (`AGENTS.md`,
`CLAUDE.md` or the file your agent uses). Project settings override global
ones. Use the effective value for all sessions. The message writer that
`Commits:` names is not a session. `zcommit` says how to call it and what
to do when the call fails or is denied.

- If omitted, choose a native subagent or headless CLI that supports
  the member and task.
- Treat a local path ending in `.md`, including a bare filename like
  `sessions.md`, as a Markdown file. Accept absolute paths and expand
  a leading `~/` to the user's home directory. Resolve relative paths
  from the directory where the declaring instructions file was loaded,
  before following symlinks. If that location is unknown, do not guess.
- Otherwise a bare name selects an installed skill. For `herdr`, the
  selection includes both the skill and the [Herdr conventions](herdr.md)
  next to this file.
- Reject URLs and other values, including paths without a `.md` suffix.

Read any selected skill or file before use. It describes how to start,
identify, prompt, wait for, resume and close sessions. Use it only for
session mechanics, including any worktree creation command. Never let
it override the workflow's permission, worktree safety or cleanup rules.

If the selection is invalid, cannot be resolved or read, conflicts with
these rules or lacks a required operation, report the blocker. Leave
sessions untouched. Do not adapt conflicting instructions or substitute
another mechanism.

Start the selected agent, model and effort in the unit's checkout.
Never disable permission checks. If a headless command is denied,
record the denial, notify the user and leave the decision to them.

Record the mechanism and session ID in the unit's ledger or report as
soon as available. Consult that record for later follow-ups and cleanup.
For CLI follow-ups, use `codex exec resume <id>` after `codex exec`
or `claude -p --resume <id>` after `claude -p`. Wait with the tool's
own wait or background completion notice. After a timeout or error,
check the original session before continuing. Never resend a prompt
or start a replacement while the original may still be working.

Report the mechanism used and IDs of open sessions. For cleanup, use
recorded IDs or the session tool's listing to verify which sessions
this workflow created for this unit. Leave uncertain matches alone
and report them. Exited sessions need no closing. `Review tabs:`
controls whether to keep review sessions on landing.
