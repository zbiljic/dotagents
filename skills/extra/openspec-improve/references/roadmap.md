# Maintain the project roadmap

The project folder in the plans clone is `projects/<owner>/<repo>/`. Read
`roadmap.md` there for milestones, integration risks and parallel work.
Read active proposals and the archive for current eligibility. SilverBullet's
`Plans.md` reads proposal frontmatter. The roadmap table is a generated view.

## Place a change

1. List genuine prerequisites by change name in `depends-on`. Check that
   each belongs to this store and that the graph stays acyclic. Describe
   cross-project handoffs in prose. Use `needs-user` for outstanding decisions
   or credentials. Neither a date nor a rank overrides these gates.
2. Keep `priority` for urgency. Choose a positive integer `order` for a
   preferred position within the project. Use gaps of ten where practical.
   Insert between existing ranks without renumbering unrelated plans. Equal
   ranks are fine. Omit the field when there is no preference. Do not set
   it to null. Preserve the author's order unless reordering is requested
   or a new dependency or milestone calls for a change.
3. Copy the change's `.openspec.yaml` creation date into `plan-created`
   as a quoted ISO date for SilverBullet. Keep it fixed when refreshing
   `planned-at`. Never put queue keys in `.openspec.yaml`.
4. For related work, explain the first useful milestone, sequencing
   trade-offs, parallel tracks and integration checks outside the generated
   section. Keep narrative notes short. Avoid a second list of ranks or
   status values. Use stable change names when discussing completed work.

## Order modes

- `order --check` reads the current checkout without pulling or writing.
  Run the check below for this project. Report errors, warnings, missing
  ranks, the first ready change and anything waiting for an operator.
- `order` reviews the current project's active queue and existing rationale
  after the normal pull. Preserve claims, dependencies, priorities and
  execution records. Place unranked work where a preference is useful.
  Review positions after dependency or priority changes. Explain material
  moves and report work that can proceed independently. Validate, commit
  and push only actual changes under The store.

## Refresh on every queue change

Replace `<owner>/<repo>` with the exact project path below `projects/`
(case sensitive, independent of store ID). `-C` runs the tasks from any
directory.

```sh
mise -C <clone> run roadmap:update <owner>/<repo>
mise -C <clone> run roadmap:check <owner>/<repo>
```

The updater reads every proposal in the working tree. Before it runs,
`git -C <clone>/projects/<owner>/<repo> status --short -- openspec/changes roadmap.md`
must show only your own edits. Otherwise wait for the other writer; if the
edits stay, treat them as a failing check below.

The check alone is read-only. Without a project these commands cover the
whole clone. Keep normal writes scoped to one project. The updater creates
the roadmap when needed and replaces only the queue table under
`## Execution queue`. Preserve the heading and column names. Leave a blank
line before any following notes or tables. Review the diff. If a
manual change link broke on archive, fix it or cite the stable name. Resolve
missing dependencies, cycles, bad metadata and stale tables before commit.
Review order warnings without inventing blockers to silence them.
If the check fails on a proposal you did not change, repair a mechanical
error such as the `plan-created` copy in the same commit. Otherwise
record a blocked, done or landed state anyway and report the checker
output without the refresh. Stop only before a new claim.

Refresh after creating, claiming, blocking, finishing, archiving, rejecting
or replacing a plan and after changing queue metadata. For a replacement,
reconsider the old rank and update references from other active proposals.
A completed branch remains pending until archived. No refresh is necessary
for a task tick alone. Commit the roadmap with the proposal changes.
After a rebase onto concurrent edits, preserve both sets of prose. On a
conflict in the queue table, drop the conflict markers and keep either side's rows.
Then update and check again before the retry push. Recheck any claim first.
