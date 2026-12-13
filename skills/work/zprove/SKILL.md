---
name: zprove
description: Use when asked to reproduce a bug, prove a fix works or verify a change. Also use before fixing a bug, when finishing a change, after rebasing onto new work and when checking CI or a deployed version. Report observed results and what remains unverified.
argument-hint: "[local | ci | deployed]"
---

# zprove

Proof is evidence you observed yourself in this session: command output, a
reproduction, a screenshot. Reading the code and concluding that it works is
not proof. Neither is a result from an earlier session or another agent's
report, until you run it again.

## Pick the most direct proof

- **A bug.** Before editing, capture the failing input, command and result.
  After the fix, rerun the same case and check the expected behavior.
  If already fixed, try the case in a temporary worktree at the pre-fix
  revision. Even on failure, clean up with `git worktree remove <path>`.
  Keep it if it holds work to preserve. Never force removal. Report any
  retained path or missing evidence.
- **The project's checks.** Find what CI runs in the CI config and the task
  runner, and run the same commands locally: typecheck, lint, tests. Start
  with what the change touches, then run the whole set when it is cheap.
- **Behavior without a test.** Add one focused test that fails without the
  change, when the repository has a test setup. One test, not a suite.
- **UI and runtime behavior.** Run the app and look at the change. Green
  tests on mocks do not show that it works for the user.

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

Say so. Do not report a change as verified because the code looks right or
the tests you could run passed. Name what is unverified and why: no test
setup, a service you cannot reach, a platform you cannot run.

When the user is not watching, an unprovable change is a reason to ask.

## Report

One line per piece of evidence: what ran, where, and the result. Then what
is unverified.
