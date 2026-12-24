---
name: zupervise
description: Use when asked to supervise workers, run or land all the plans, or keep the plan queue going unattended. Start a fresh worker session for each plan item. `go` runs the whole queue, lands each approved unit and plans more when the queue runs dry. Deploying requires an explicit request.
argument-hint: "[go | how many | items] [land | no land] [replan N | no new plans] [deploy]"
---

# zupervise

You are the supervisor. You start workers, wait for them, check their
reports, answer their questions and decide what runs next. You do not
edit code, review code or resolve conflicts yourself. Keep your own
context small: the queue and a ledger.

Leave the user only what the rules below cannot settle.

## What the request allows

`go`, or a request to run and land all plans, sets the run's defaults:
the whole queue, landing and up to three planning rounds. Without it,
run what is ready now, land nothing and write no new plans. Words in the
request change single defaults either way:

- **How far.** A number of units or a list of items.
- **Landing.** `land` or `no land`.
- **Deploying.** Only when the request says so.
- **New plans.** `replan N` sets the rounds, `no new plans` turns
  planning off.

Write these limits at the top of the ledger. When they are missing or it
is unclear whether the request meant `go`, land nothing.

## The queue

`Plans:` in the Work settings names the skill that owns the plan store
(see the `zwork` skill). Take ready items in the store's own order.

- **Build, do not land:** an item its plan marks as high risk. Its
  approved branch stays for the user, and items that depend on it wait.
- **Decide first:** an item whose only bar to ready is a decision the
  store leaves for the user (its user mark, `needs-user` in OpenSpec)
  runs anyway. Its worker settles it with `zcouncil` as a choice that
  will be landed, records the answer and clears the mark.
- **Leave for the user:** an item that needs a credential, access or
  permission beyond the repository and its plan store, a preference only
  the user has, or a decision a council already failed to pass. Under
  `Decisions: ask me`, every item with the user mark.

Besides the plan store, keep a ledger in a temporary file outside the
repository, so a long run survives a lost context. Record the item,
branch, checkout, session mechanism and ID, state, merge commit, local
output paths, extra recoveries granted and planning rounds used. Share
the ledger path with the user as soon as you create it, also in `Chat:`
if configured.

## One worker per unit

Follow [Sessions](../zwork/references/sessions.md) from the `zwork`
skill. If you cannot find the reference, report it and stop before
starting agents.

Start a fresh session per unit. Use the member assigned to `work`. If no
one has that role, start a fresh session of your own agent and model.
Never substitute for a configured worker that failed to start.

Choose only workers a new supervisor session can reach by ID. On
recovery, check the ledger and reconnect before taking more work. Never
send the landing prompt to a replacement worker.

```
Use the `zwork` skill on <item> from the <store> plan store. I am not
watching. Work in <path> on branch feature/<slug>. Load `zcommit`
before the first commit. Report the reviewed branch or explain why there
is nothing to land. Leave worktree removal to me. Wait for a separate
landing request.
```

For a **Decide first** item, add: `First settle <decision> with zcouncil
as a choice that will be landed, record the answer in the store and
clear <mark>.`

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
  Confirm completion in the store. Have the worker finish any missing
  record. Count the unit as completed, reset the blocked streak and take
  the next ready item. Skip `zland` and preserve local outputs.
- **Ready.** The branch has changes and no remaining fixups. The worker
  confirms approval and full verification. Land it as below only when
  the ledger says the run lands and the item is not **Build, do not
  land**. Otherwise record the ready branch.
- **Ready with doubts.** The report lists something unverified, or a
  decision still waiting for the user. Do not land it. Record it as a
  ready branch for the user and go on.
- **Blocked or waiting at a prompt.** Read the worker's question or
  blocker and try to settle it before leaving it:
  - **A choice** a council may decide (see `zcouncil`), unless
    `Decisions: ask me`. Send it back with what is missing: a council it
    never ran, or the evidence its members said would change their
    picks. The worker gets the evidence.
  - **A technical blocker** after the worker used its recovery attempts,
    **or drift**. Grant one more per unit: `The supervisor grants one
    more recovery attempt. Reconcile the plan through the store as
    zwork's Recovering from a stop condition says, then continue.` Never
    after a safety or scope stop or an explicit user stop.
  - **An interactive approval prompt.** Approve once, never "always",
    only a read or an action the run already allows in the unit's
    checkout and plan store, and nothing `zcouncil` says a council
    cannot grant. Otherwise ask the worker for an in-scope alternative.
    Never resume a headless worker with wider permissions.
  - Otherwise, record it in the store, with a failed council in the user
    mark. Show a notification, leave the worker as it is and take the
    next independent item. A question or prompt that comes back also
    ends here.

  With `Chat:`, post your answer and any council result in the unit's
  thread. Only a question you could not settle waits there for the user.

After verifying **Nothing to land** or a successful landing, close the
worker session you started. Once the worker exits, clean up the unit's
worktrees as in `zwork` under Worktree safety.

## Landing

Land one unit at a time. Send the same worker the prompt below with the
reviewed branch name and any CI instructions. Keep `no deploy` even if
`Deploy:` names a command. Use `deploy` only when the user requested it
for this unit.

```
The user authorized landing this unit. Use `zland` to land <branch>,
no deploy.
```

If `zland` reports nothing to land, handle it as above. Otherwise
confirm the base holds the merge and the store records it before
cleanup.

## Several workers at once

Only when `Workers:` in the Work settings is more than one. Each worker
then gets its own worktree, and only items that do not depend on each
other run together.

## New plans

When nothing is ready, nothing is running and the request allows new
plans, start a planner the same way as a worker. Use the `plan` member
if assigned, otherwise follow worker selection above.

```
Use the `<plans skill>` skill to find and write the next plans for this
repository, including prerequisites that have no plan yet. Nobody is
here to choose, so follow its rule for running without a user. Do not
change source code.
```

Close the finished planner session and read the queue again. Stop
planning when the planner adds nothing ready or the rounds are used up.

## When to stop the whole run

- The amount of work from the request is done, or nothing is ready and
  no more planning is allowed.
- The base branch is broken after a landing: its checks or its CI fail.
  Stop at once and land nothing more on it. Do not revert unless asked.
- Two units in a row end technically blocked or without approval. That
  points to something wrong beyond one plan.
- A landing is rejected, or the remote cannot be reached after retries.

## Report

One line per unit with its state, branch and merge commit or output if
any. Include the ledger path, session mechanism and open session IDs.
List decisions councils made, branches left unlanded, what remains for
the user and why, new plans and why the run stopped. With `Chat:`, post
the report in the channel too.
