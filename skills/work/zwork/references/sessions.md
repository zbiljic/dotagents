# Sessions

Read `Sessions:` under `## Work` in `AGENTS.md` or `CLAUDE.md`. Project
settings override global ones. The named skill manages all agent sessions.
For `Sessions: herdr`, follow the [Herdr conventions](herdr.md) next to
this file and the `herdr` skill. If either is missing, report it and
leave sessions untouched. Do not start new ones.

Without a `Sessions:` setting, choose a native subagent or headless CLI
that supports the member and task. If neither works or a named skill
cannot do the job, report the blocker. Never switch session skills or
bypass a configured one.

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
recorded IDs or the session skill's listing to verify which sessions
this workflow created for this unit. Leave uncertain matches alone
and report them. Exited sessions need no closing. `Review tabs:`
controls whether to keep review sessions on landing.
