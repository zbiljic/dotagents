# Lifecycle, execution and reconcile

The store's contract with the agents that execute and land changes.
OpenSpec knows active and archived changes and counts ticked tasks; the rest
lives in the frontmatter of proposal.md and in dated entries under
`## Record` in tasks.md. Every state change is a write (The store, in SKILL.md).

## States

| State | In the store |
| --- | --- |
| Planned | Active change, `status: planned` |
| Ready | Planned, no `needs-user`, and every change in `depends-on` archived |
| In progress | `status: in-progress`, `branch`, `started: <date>`, Record entry |
| Blocked | `status: blocked`, `blocked: <reason and next action>`, Record entry |
| Done on a branch | Tasks ticked, `status: done`, `branch`, Record entry with the proof. Not archived. |
| Done with doubts | As done, plus `unverified: <what is not proven>`. Not landed without the user. |
| Nothing to land | `status: done`, Record entry with proof and any local output paths, then archived without a merge commit. |
| Landed | Base-branch commits in `commits`, Record entry, then archived |
| Rejected | Change folder removed; an entry in `rejected.md` |

- **Queue order:** ready changes by `priority` (P1 first), then
  numeric `order` ascending (missing last), then creation date from
  `.openspec.yaml` and change name. Apply this within a single project.
  Read the project roadmap for sequencing rationale. Recompute from live
  proposals after every landing. Skip unavailable work even if ranked first.
  An explicit request selects a change but does not waive prerequisites.
- **Roadmap:** every commit below that changes a status or archives,
  rejects or adds a change also refreshes the project's `roadmap.md` by
  [roadmap.md](roadmap.md#refresh-on-every-queue-change). That includes
  claims, blocks, done and landing records.
- **High risk:** `risk: HIGH`.
- **Left for the user:** `needs-user: <the decision, credential or access
  needed>`, also for a `direction` spike that ends in a product choice.
- **Stacking:** a change whose prerequisites are done only on a branch is
  not ready. Stack it on the prerequisite's branch only when the operator
  asks, and record the stack in both Records.
- **Commits:** while work is on a branch, `branch` is the reference,
  since folding and rebasing rewrite commits. At land, record the commits as
  they are on the base branch: the merge commit, or the landed commits after
  a fast-forward or rebase.
- **New branch** for an in-progress change, such as when stalled work is
  picked up again: update `branch` and add a Record entry saying why.
- **Archive** work merged into the base branch or verified complete with
  nothing to land:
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
3. **Check** it is still planned, has no `needs-user` and its
   prerequisites are archived, apart from an explicitly requested stack
   as described above. If the goal is
   already met on the base, reconcile it as below. Otherwise run the drift
   check in design.md. On drift, set it blocked and stop.
4. **Start:** set `status: in-progress`, `branch` and `started`, add a
   Record entry, commit and push, all before changing code.
5. **Work** through tasks.md in order. Tick a task (`- [x]`) once its
   verification passes. Commit and push the plans clone at least after each
   task group, so others see the progress.
6. **Stop condition or failure:** set `status: blocked` with `blocked`,
   add a Record entry with the commands and results, commit, push, report.
7. **Done:** if the base already satisfies the goal or the only deliverable
   is a verified report or file meant to stay uncommitted, record
   **Nothing to land**. This also applies when a rebase leaves no changes
   and the goal is verified on the new base. Tick completed tasks, archive,
   validate, commit and push the plan update. Skip the landing step.
   Otherwise, when the other done criteria pass and review approves, set
   `status: done` (plus `unverified` for anything not proven), add a
   Record entry with the proof and the branch, tick the last criterion,
   commit and push them together. Archive at landing.
8. **Land,** once the branch is merged into the base branch: record the
   base-branch commits in `commits`, add a Record entry, archive,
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
  as superseded by the new name, and update every `depends-on` naming it.
- **In progress:** check `started` and the branch's latest commit. Flag
  stale work; do not reset it only because it is old.
- **Planned:** run the drift check from `planned-at`. Refresh the change
  after re-verifying the finding. If it was fixed independently, verify it,
  record how and archive it with that evidence; if the finding no longer
  holds, move it to `rejected.md`.
- **Archived and rejected:** leave them unless new evidence warrants
  another look. An archived
  prerequisite does not prove its outcome exists: verify it before
  releasing dependent changes.

Review order and milestone notes affected by replacements, dependency
changes or new priorities. Preserve the rank on blocked work.

Finish with change names: verified and archived, refreshed, still blocked or
unverified, rejected, and ready next. Never turn an unknown result into
success.
