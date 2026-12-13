---
name: zreview
description: Use when asked to review a branch or its commits, get a branch reviewed, run another review round or close stale review tabs. Also use before merge and when approved work changes. A standalone review reports findings without edits.
argument-hint: "[branch | tidy]"
---

# zreview

If you received a reviewer brief, answer it directly. Do not start
another review workflow.

For a review alone, take one read-only pass per required reviewer and
report the findings. Leave files, staging and commits untouched.

## Review depth

Read the whole branch diff. Honor a request for deeper review.

- **Self-review** for a few trivial lines no program runs or agent follows,
  such as a README typo. Check them yourself and report the verdict.
- **First reviewer only** for small, low-risk changes that preserve
  behavior, such as a local rename. Stop after stage 1 approves.
- **Both reviewers** for behavior changes, architecture, elevated risk or
  uncertainty. Escalate if a smaller review uncovers any of these.

## Reviewers

Use the `first review` and `final review` roles in the Work settings
(`zwork`). Start only the reviewers needed.

Without those roles, the first reviewer is the strongest model you can
start from a provider other than your own, and the final reviewer is the
strongest model you can start at all. Say which ones you used, by the name
the agent itself reports. If a named reviewer cannot be started, say so. Do
not put another model in its place without telling the user.

## Before the first round

- For merge readiness, confirm the work is committed and passes `zprove`.
  For a read-only review, report missing or failing checks as such.
- Find the base: `git merge-base HEAD <base branch>`. Use the same diff
  command in every round: `git diff <base> HEAD`.
- Write the intent and what is out of scope in a sentence or two.

## The review tab

In Herdr (`HERDR_ENV=1`), reviewers run in a tab of their own. Use the
`herdr` skill for the commands.

- One tab per unit of work, in the current workspace, labeled
  `review <slug>`. The slug is the branch name without `feature/`.
- Look for the tab first and reuse it. Otherwise create it without taking
  focus, with the checkout or worktree of this unit as its directory.
- Name the agents `first-<slug>` and `final-<slug>`. Agent names are
  lowercase, at most 32 characters, and unique among live agents, so
  shorten the slug when needed.
- Pass the configured model and effort to each agent. Use read-only mode
  when available. Start the final reviewer only for stage 2 or a dispute.
- A reviewer belongs to one unit. Never send a new unit to a reviewer that
  has read another one.
- If a reviewer stops at an approval prompt, read the prompt. Approve a
  read of this repository, such as `git diff` or opening a file. Anything
  else goes to the user.
- Leave the tab open when the review ends. The user may want to read it,
  and later rounds reuse it.

Outside Herdr, run the reviewer's CLI without a terminal (`codex exec`,
`claude -p`) or use a subagent that can run the named model. Continue the
same reviewer session between rounds when the tool can. Otherwise send the
brief and the ledger again.

Put the brief in a temporary file outside the repository and prompt the
reviewer to read that file. Wait for the reviewer with the tool's own wait.
Do not edit files in the checkout while a reviewer reads it. A timeout, an
error or an empty reply is not an approval.

## Brief

```
Review only. Do not edit, commit, push, start agents or run skill workflows.
Repository: <absolute path>   Branch: <branch>   Base: <sha>
Intent: <one or two sentences>
Out of scope: <what this change leaves alone>
Spec: <plan file or task, if there is one. Check its done criteria and scope.>
Checks run: <commands and results>
Read: git diff <base> HEAD, git log <base>..HEAD, and the code around it.
Look for: bugs, broken callers, a mismatch with the intent, and code the
intent does not need. Skip style unless it hides a bug.
Weigh impact and likelihood:
  blocker  broken intended case or credible serious harm, even rare data loss
  should   other material regression or likely bug in scope
  nit      minor issue with little impact
Reply:
VERDICT: APPROVE | CHANGES | WRONG APPROACH
F1 [blocker|should|nit] <file>:<line> <claim>. Fix: <suggestion>
Keep the ids stable between rounds.
```

## Stage 1: the first reviewer

At most three rounds. Round 1 covers the whole diff. Later rounds cover
only changed code and open findings.

Verify the path, likelihood and consequences of each finding yourself.
For a standalone review, go straight to the next required reviewer or
the result. Use the fix loop only when asked to fix issues or as part
of `zwork` or `zland`.

- **You agree.** Make the smallest fix. Prefer deleting or narrowing over a
  new helper, option or guard.
- **You disagree.** Say why with evidence: `file:line`, a test, output.
- **A nit.** Fix it when you agree, the fix stays inside lines the change
  already touches, and it adds no new code path. Otherwise decline it in
  one line and list it as a follow-up. `Nits:` in the Work settings can
  move this line either way.

Keep a ledger: id, severity, and one of `fixed`, `disputed`, `declined`.

Commit each fix as a fixup of the commit on the branch that it corrects
(`git commit --fixup=<sha>`), so that `zfold` can put it there later. A fix
that corrects nothing on the branch is a normal commit. Do not rewrite
commits while the review is open.

After fixing, run the checks again and look at
`git diff --shortstat <base> HEAD`. If review made the diff grow, look for
something to cut before going on. Do not agree to a finding just to end the
loop.

Start another round only if a blocker or should was open, or behavior
changed. Send the ledger with your evidence and the change since the last
round. Ask for each old id as `resolved` or `still open: <reason>`. Nit
fixes and declined nits need no new round.

Stage 1 ends when the verdict is APPROVE with no blocker or should open.

## When stage 1 does not settle

- **A finding is still disputed after two exchanges,** or the reviewer
  keeps asking for more than the intent needs: send only those items to
  the final reviewer, with both positions. Ask which are needed. Its
  ruling settles them for this review.
- **The verdict is WRONG APPROACH,** or the rounds end with a blocker
  open: stop the loop and put the question about the approach to the
  `zcouncil` skill, which decides it with scores. If a round passes,
  follow it. If none does, the user decides.

The end of the round budget is not an approval.

## Stage 2: the final reviewer

One pass over the whole settled diff. Send the same brief and the stage 1
ledger, so that declined items are not raised again without a new reason.

Treat its findings as in stage 1. Fixes go back to the final reviewer
only, as one follow-up limited to those fixes. They do not go back to the
first reviewer.

## Result

Approve only when every required reviewer has approved, no blocker or
should is open, and you have no concern of your own.

Report the commit, verdict and review depth. Include reviewers, rounds,
changes, declined findings with reasons and the open tab when applicable.

## Changes after approval

Approval stands after a fold with an identical tree or a rebase where
`git range-diff` shows unchanged patches. Still rerun checks after
rebasing onto new work.

If the changes warrant deeper review, review the whole branch at that
depth. Otherwise send only the changes to the last reviewer or check
them yourself for self-review. Use `git range-diff` for rebases and
`git diff <approved commit> HEAD` otherwise.

## Closing review tabs

Close a review tab only when its unit is merged or dropped. `zland` does
this after a merge. When asked to tidy up, list the tabs labeled
`review <slug>`, close those whose branch is merged into the base branch
or no longer exists, and list the ones you left. Never close a tab this
skill did not create.
