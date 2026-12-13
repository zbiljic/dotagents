---
name: zupervise
description: Use when asked to supervise workers, run or land all the plans, or keep the plan queue going unattended. Start a fresh worker session for each plan item. Landing, deployment and generating new plans each require an explicit request.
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
- **Landing.** Relay the user's explicit request to land or merge only
  for the units it covers. Leave other reviewed branches local.
- **Deploying.** Only when the request says so.
- **New plans.** Only when the request says to continue with new plans,
  and for the number of rounds it gives. Without a number, one round.

## The queue

`Plans:` in the Work settings names the skill that owns the plan store
(see the `zwork` skill). Ask the store for what is ready: not started, and
every prerequisite satisfied under the store's rules. Take items in the
store's own order.

Leave these for the user and list them in the report:

- An item that decides product direction.
- An item its plan marks as high risk.
- An item that needs a decision, a credential or access beyond the
  repository and its configured plan store.

The plan store is the record of each item. Besides it, keep a ledger in a
temporary file outside the repository, so that a long run survives a lost
context. Record the item, branch, checkout, session mechanism and ID,
state, merge commit and local output paths. Share the ledger
path with the user as soon as you create it, also in `Chat:` if configured.

## One worker per unit

Follow [Sessions](../zwork/references/sessions.md) from the `zwork` skill.
If you cannot find the reference, report it and stop before starting agents.

Start a fresh session per unit. Use the member assigned to `work`.
If no one has that role, start a fresh session of your own agent and
model. Never substitute for a configured worker that failed to start.

Choose only workers a new supervisor session
can reach by ID for verification and landing. On recovery, check the
ledger and reconnect before taking more work. Never send the landing
prompt to a replacement worker.

```
Use the `zwork` skill on <item> from the <store> plan store. I am not
watching. Work in <path> on branch feature/<slug>. Report the reviewed
branch or explain why there is nothing to land. Leave worktree removal
to me. Wait for a separate landing request.
```

While a worker runs, do not touch its checkout. Pass retained output
paths to later workers and landing prompts. Start the next worker in a
separate checkout if the previous one holds a local deliverable.

## When a worker stops

Check the worker's evidence against the repository and plan. Missing
verification is a reason to follow up with the worker.

If the session is lost, check the checkout, base and plan store first.
Preserve verified results. Leave a reviewed, unmerged branch as ready
for the user. Count unfinished work as blocked. If landing may have
started, stop the queue until the outcome is known. Never retry blindly.

- **Nothing to land.** Check the evidence and any branch as in `zwork`.
  Confirm completion in the store, including the archive for OpenSpec.
  Have the worker finish any missing record. Count the unit as completed,
  reset the blocked streak and take the next ready item even in a landing
  run. Skip `zland` and preserve local outputs.
- **Ready.** The branch has changes and no remaining fixups. The worker
  confirms approval and full verification. Land only if requested
  and the worker is available. Otherwise record the ready branch.
- **Ready with doubts.** The report lists something unverified, or a
  decision the user should see. Do not land it. Record it as a ready
  branch for the user and go on.
- **Blocked.** Record the reason in the plan store, preserve any live
  session and take the next independent item. A question
  left unanswered in the `Chat:` channel ends a worker this way: the user
  answers there and tells the worker to go on.
- **Waiting at a prompt.** A worker asks only for permission, for
  something only the user has, or after its council could not decide. So
  its question is for the user. Show a notification, leave the worker as
  it is and go on with the next independent item. Answer an approval
  prompt only for a read of the repository. Any other prompt waits for the
  user.

After verifying **Nothing to land** or a successful landing, close the
worker session you started. Once the worker exits, clean up the
unit's worktrees as in `zwork` under Worktree safety.

## Landing

Land one unit at a time. Send the same worker the prompt below with the
reviewed branch name and any CI instructions. Keep `no deploy` even if
`Deploy:` names a command. Use `deploy` only when the user requested it
for this unit.

```
The user authorized landing this unit. Use `zland` to land <branch>,
no deploy.
```

If `zland` reports nothing to land, handle it as above. Otherwise confirm
the base holds the merge and the store records it before cleanup.

The next worker starts from the base branch as it is after this landing.

## Several workers at once

Only when `Workers:` in the Work settings is more than one. Each worker
then gets its own worktree, and only items that do not depend on each
other run together. Landing still happens one at a time, and each branch
is rebased onto the base as the landing before it left it.

## New plans

When nothing is ready, nothing is running and the request allows new
plans, start a planner the same way as a worker.
Use the `plan` member if assigned, otherwise follow worker selection above.

```
Use the `<plans skill>` skill to find and write the next plans for this
repository. Nobody is here to choose, so follow its rule for running
without a user. Do not change source code.
```

Close the finished planner session and read the queue again. Stop
planning when the planner adds nothing ready or the requested rounds
are used up.

## When to stop the whole run

- The amount of work from the request is done, or the queue is empty and
  no more planning is allowed.
- The base branch is broken after a landing: its checks or its CI fail.
  Stop at once and land nothing more on it. Do not revert unless asked.
- Two units in a row end blocked or without approval. That points to
  something wrong beyond one plan.
- A landing is rejected, or the remote cannot be reached after retries.

## Report

One line per unit with its state, branch and merge commit or output if any.
Include the ledger path, session mechanism and open session IDs. List
what remains for the user and why, new plans and why the run stopped.
With `Chat:`, post the report in the channel too.
