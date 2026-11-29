# Lifecycle, execution and reconcile

The store's contract with the agents that execute and land changes.
OpenSpec knows active and archived changes and counts ticked tasks; the rest
lives in `.openspec.yaml` and in dated entries under `## Record` in
tasks.md. Every state change is a write (The store, in SKILL.md).

## States

| State | In the store |
| --- | --- |
| Planned | Active change, `x-status: planned` |
| Ready | Planned, no `x-needs-user`, and every change in `x-depends-on` archived |
| In progress | `x-status: in-progress`, `x-branch`, `x-started: <date>`, Record entry |
| Blocked | `x-status: blocked`, `x-blocked: <reason and next action>`, Record entry |
| Done on a branch | Tasks ticked, `x-status: done`, `x-branch`, Record entry with the proof. Not archived. |
| Done with doubts | As done, plus `x-unverified: <what is not proven>`. Not landed without the user. |
| Landed | Base-branch commits in `x-commits`, Record entry, then archived |
| Rejected | Change folder removed; an entry in `rejected.md` |

- **Queue order:** ready changes by `x-priority` (P1 first), then
  `created`, then name.
- **High risk:** `x-risk: HIGH`.
- **Left for the user:** `x-needs-user: <the decision, credential or access
  needed>`, also for a `direction` spike that ends in a product choice.
- **Stacking:** a change whose prerequisites are done only on a branch is
  not ready. Stack it on the prerequisite's branch only when the operator
  asks, and record the stack in both Records.
- **Commits:** while work is on a branch, `x-branch` is the reference,
  since folding and rebasing rewrite commits. At land, record the commits as
  they are on the base branch: the merge commit, or the landed commits after
  a fast-forward or rebase.
- **New branch** for an in-progress change, such as when stalled work is
  picked up again: update `x-branch` and add a Record entry saying why.
- **Archive** only work merged into the base branch:
  `openspec archive <name> --store <id> -y`. It applies the spec deltas, or
  skips them under `skip_specs: true`. With `-y` it only warns about
  unticked tasks: first confirm every task is ticked or the Record says why
  not.
- **`rejected.md`**, at the project folder's root, lists findings not worth
  doing and plans abandoned or superseded, so they are not audited again:
  one bullet each with the finding, evidence, reason, date, and for a
  removed change the last plans commit that held it.

## Executing a change

The executor edits code in the code repository under its own rules, and the
change only in the plans clone. It never copies the change's files into the
code repository.

1. **Find and pull** the store.
2. **Pick** the change the user named, otherwise the first ready one in
   queue order.
3. **Check** it is still planned and its prerequisites are archived, then
   run the drift check at the top of its design.md. On drift, set it blocked
   and stop.
4. **Start:** set `x-status: in-progress`, `x-branch` and `x-started`, add a
   Record entry, commit and push, all before changing code.
5. **Work** through tasks.md in order. Tick a task (`- [x]`) once its
   verification passes. Commit and push the plans clone at least after each
   task group, so progress shows in the browser.
6. **Stop condition or failure:** set `x-status: blocked` with `x-blocked`,
   add a Record entry with the commands and results, commit, push, report.
7. **Done:** when the other done criteria pass and review approves, set
   `x-status: done` (plus `x-unverified` for anything not proven), add a
   Record entry with the proof and the branch, tick the last criterion, and
   commit and push them together. Landing
   archives it, not this step.
8. **Land,** once the branch is merged into the base branch: record the
   base-branch commits in `x-commits`, add a Record entry, archive,
   validate, commit and push.

## Reconcile

Read the selected changes, or every active change with the recent archive
and `rejected.md`. Check the code repository before changing any state:

- **Done on a branch:** check the branch and its commits exist and re-run
  the cheap, safe done criteria in a temporary worktree of that branch,
  removed afterwards. If it is merged into the base branch,
  record the landed commits and archive. If the claim is false, set it
  blocked with the reason.
- **Blocked:** investigate the obstacle. If the approach still holds,
  refresh the change and set it back to planned. For a fundamentally
  different approach, write a new change, move the old one to `rejected.md`
  as superseded by the new name, and update every `x-depends-on` naming it.
- **In progress:** check `x-started` and the branch's latest commit. Flag
  stale work; do not reset it only because it is old.
- **Planned:** run the drift check from `x-planned-at`. Refresh the change
  after re-verifying the finding. If it was fixed independently, verify it,
  record how and archive it with that evidence; if the finding no longer
  holds, move it to `rejected.md`.
- **Archived and rejected:** leave them unless new evidence warrants
  another look. An archived
  prerequisite does not prove its outcome exists: verify it before
  releasing dependent changes.

Finish with change names: verified and archived, refreshed, still blocked or
unverified, rejected, and ready next. Never turn an unknown result into
success.
