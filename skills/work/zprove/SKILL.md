---
name: zprove
description: Get evidence that a change works before calling it done. Reproduces the problem, re-runs it after the fix and runs the project's own checks locally, then says what stays unverified. Use when finishing a change, when asked to prove or verify one, and again for a CI run or a deployed version.
argument-hint: "[local | ci | deployed]"
---

# zprove

Proof is evidence you observed yourself in this session: command output, a
reproduction, a screenshot. Reading the code and concluding that it works is
not proof. Neither is a result from an earlier session or another agent's
report, until you run it again.

## Pick the most direct proof

- **A bug.** Reproduce the failure first. Apply the fix. Run the same
  reproduction and watch it pass.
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
