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

Two reviewers, one after the other. The first one takes the rounds of
back and forth. The final one reads a diff that has already settled.

A diff of a few lines that no program runs and no agent follows, such as
prose in a document, a typo or an ignore entry, needs no reviewer. Read it
yourself and report it as approved without reviewers.

## Reviewers

Read the member table in the Work settings (see the `zwork` skill). The
member with the role `first review` and the one with `final review` are the
two reviewers. Each row gives the agent that runs the model, the model and
the effort.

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
- Start each reviewer with the model and effort from the settings, passed
  as the agent's own arguments, and read-only when the agent has such a
  mode. Start the final reviewer only when stage 2 begins.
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
Severity:
  blocker  the intended case is wrong
  should   a real bug that callers will hit, inside the intent
  nit      everything else
Reply:
VERDICT: APPROVE | CHANGES | WRONG APPROACH
F1 [blocker|should|nit] <file>:<line> <claim>. Fix: <suggestion>
Keep the ids stable between rounds.
```

## Stage 1: the first reviewer

At most three rounds. Round 1 covers the whole diff. Later rounds cover
only changed code and open findings.

Check every finding, and its severity, against the code yourself. A rare
case, another code path or a small cost is a nit, whatever label it came
with.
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

Approved means both reviewers, where any were needed, approve the current
head, no blocker or should is open, and you have no concern of your own.

Report the approved commit, the rounds, the reviewers by the names they
reported, what review changed, the diff size before and after, each
declined finding with its reason, and the name of the tab left open.

## Changes after approval

A change made after the approval, such as a CI fix or a late request, goes
to the final reviewer only. Send it as `git diff <approved commit> HEAD`,
not as the whole branch. That diff stays small after a `zfold` too, because
a fold keeps the content of the approved commit. The approved commit is
still reachable from the backup branch that `zfold` made.

## Closing review tabs

Close a review tab only when its unit is merged or dropped. `zland` does
this after a merge. When asked to tidy up, list the tabs labeled
`review <slug>`, close those whose branch is merged into the base branch
or no longer exists, and list the ones you left. Never close a tab this
skill did not create.
