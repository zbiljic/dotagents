---
name: zupervise
description: Run the project's plans one after another without doing the work yourself. Starts a fresh worker session for each plan item in its own Herdr tab, has it use `zwork`, lands the result when the user asked for landing, and can ask for new plans when the queue is empty. Use when asked to supervise, to run or land all the plans, or to keep the plan queue going unattended.
argument-hint: "[how many] [land] [replan N]"
---

# zupervise

You are the supervisor. You start workers, wait for them, check their
reports and decide what runs next. You do not edit code, review code or
resolve conflicts yourself. Keep your own context small: the queue and a
ledger.

## What the request allows

Read these from the user's request. Nothing here is assumed.

- **How far.** A number of units, a list of items, or the whole queue.
  Without it, run what is ready now and stop.
- **Landing.** Only when the request says to land or merge. It is then the
  explicit request that the `zland` skill needs, for the units of this run.
  Without it, every unit stops as a reviewed branch.
- **Deploying.** Only when the request says so.
- **New plans.** Only when the request says to continue with new plans,
  and for the number of rounds it gives. Without a number, one round.

## The queue

`Plans:` in the Work settings names the skill that owns the plan store
(see the `zwork` skill). Ask the store for what is ready: not started, and
every prerequisite landed. Take items in the store's own order.

Leave these for the user and list them in the report:

- An item that decides product direction.
- An item its plan marks as high risk.
- An item that needs a decision, a credential or anything outside the
  repository.

The plan store is the record of each item. Besides it, keep a ledger in a
temporary file outside the repository, so that a long run survives a lost
context: item, branch, tab, state, merge commit.

## One worker per unit

Every unit gets a fresh session. Never give a worker a second unit.

In Herdr (`HERDR_ENV=1`), use the `herdr` skill for the commands:

1. Create a tab labeled `work <slug>` without taking focus, in the
   directory the unit will use.
2. Start the member with the role `work` from the member table there,
   named `work-<slug>`, with the model, effort and arguments the settings
   give. Do not add an argument that turns permission checks off.
3. Send the first prompt and wait with the tool's own wait. Do not write
   a polling loop.

```
Use the `zwork` skill on <item> from the <store> plan store. I am not
watching. Work in <path> on branch feature/<slug>. Stop when the branch is
ready to merge and end with the report of that skill.
```

Outside Herdr, run each worker as a session without a terminal, such as
`claude -p`, or as a subagent. Say that this is what you did.

While a worker runs, do not touch its checkout.

## When a worker stops

Read its report, then check it against the repository: the branch exists,
it has commits, no fixup commits are left.

- **Ready.** Both reviewers approved, the change is proven and nothing is
  unverified. Go on to landing, or record it as a ready branch.
- **Ready with doubts.** The report lists something unverified, or a
  decision the user should see. Do not land it. Record it as a ready
  branch for the user and go on.
- **Blocked.** Record the reason in the plan store, leave the tab open
  and go on with the next item that does not depend on it. A question
  left unanswered in the `Chat:` channel ends a worker this way: the user
  answers there and tells the worker to go on.
- **Waiting at a prompt.** A worker asks only for permission, for
  something only the user has, or after its council could not decide. So
  its question is for the user. Show a notification, leave the worker as
  it is and go on with the next independent item. Answer an approval
  prompt only for a read of the repository. Any other prompt waits for the
  user.

## Landing

One unit lands at a time. Send the second prompt to the same worker, which
still knows the change:

```
Use the `zland` skill on this branch. This is the request to land it.
<CI and deploy, as the user's request and the settings say.>
```

Afterwards check the result yourself: the base branch holds the merge
commit and the plan store shows the item as landed. Then close the
worker's tab. `zland` has closed the review tab.

The next worker starts from the base branch as it is after this landing.

## Several workers at once

Only when `Workers:` in the Work settings is more than one. Each worker
then gets its own worktree, and only items that do not depend on each
other run together. Landing still happens one at a time, and each branch
is rebased onto the base as the landing before it left it.

## New plans

When nothing is ready, nothing is running and the request allows new
plans, start a planner the same way as a worker, in a tab labeled `plan`.
Use the member with the role `plan`, or the `work` member without one.

```
Use the `<plans skill>` skill to find and write the next plans for this
repository. Nobody is here to choose, so follow its rule for running
without a user. Do not change source code.
```

Then read the queue again. Stop planning when the planner adds nothing
that is ready, or when the rounds from the request are used up.

## When to stop the whole run

- The amount of work from the request is done, or the queue is empty and
  no more planning is allowed.
- The base branch is broken after a landing: its checks or its CI fail.
  Stop at once and land nothing more on it. Do not revert unless asked.
- Two units in a row end blocked or without approval. That points to
  something wrong beyond one plan.
- A landing is rejected, or the remote cannot be reached after retries.

## Report

One line per unit: item, branch, state, merge commit. Then what was left
for the user and why, which tabs are still open, the new plans that were
written, and why the run stopped. With `Chat:`, post the report in the
channel too.
