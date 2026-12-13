---
name: zprove
description: Use when asked to reproduce a bug, prove a fix works or verify a change. Also use before fixing a bug, when finishing a change, after rebasing onto new work and when checking CI or a deployed version. Report observed results and what remains unverified.
argument-hint: "[local | ci | deployed]"
---

# zprove

Use evidence you observed in this session. Code inspection, earlier runs
and other agents' reports point to what to check yourself.

## Pick the most direct proof

- **A bug.** Before editing, capture the failing input, command and result.
  After the fix, rerun the same case and check the expected behavior.
  If already fixed, try the case in a temporary worktree at the pre-fix
  revision. Even on failure, clean up with `git worktree remove <path>`.
  Keep it if it holds work to preserve. Never force removal. Report any
  retained path or missing evidence.
- **Runtime behavior.** Look for a project verification skill, README or
  task that shows how to launch the app, supply test data and observe the
  result. Exercise the real path and check the output or screen the user
  sees. Clean up only data you created for the check.
- **Project checks.** Run the CI commands locally from the task runner
  or CI config. Start with affected checks, then run the rest when cheap.
- **Missing coverage.** When implementing in a project with tests, add
  one focused test that fails without the change. For proof alone, leave
  project files untouched.

## Three places

Each place proves only what ran there. Say which one a result comes from.

**Local.** Always, and as much as possible. If a check fails, run it on the
base branch too. A failure that is already there is reported as such and
not fixed in this change.

**CI.** Only when the branch was pushed, which `zland` does or the user asks
for. Read the runs of the head commit you pushed, not an earlier one. Read
the log of a failure to tell a real failure from an infrastructure flake.
Re-run a flake once. Do not re-run until it turns green.

**Deployed.** Only after a deploy. First confirm that the running version
is the commit that was merged: a version endpoint, a build SHA, an image
tag. Then repeat the reproduction or the behavior check against it. Use the
deploy and check method that the `Deploy:` line of the Work settings or the
project's docs name. Never guess a deploy command or a URL.

## When you cannot prove it

Name the behavior still unverified and what prevented the check. Passing
other tests cannot establish it. Return that gap to the calling workflow
to decide whether to continue or ask.

## Report

One line per piece of evidence: what ran, where, and the result. Then what
is unverified.
