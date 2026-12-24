# Skill evaluations

Run `node --test evals/check.test.mjs` from the repository root to check
scoring and adapter failures offline.

The live checks use Claude Code and model quota. Run them separately
from `mise run check`. On a fresh checkout, download the
[tested skill-diet runner](https://github.com/nicobailon/skill-diet/blob/b93e14766ef327e2ff1b1d44f93027fb654e880b/skills/skill-diet/scripts/eval.mjs)
and set `runner` below to its local path. The default path is a local
skill installation outside version control.

Each case checks the fixture's execution record and the answer's final
verdict. Inspect the reasoning and tool calls in `$dir/runs` too. A model
can pass these smoke tests without the skill (`none`). A tie establishes
no improvement over that baseline.

```sh
name=zdebug  # or zprove
runner=.agents/skills/skill-diet/scripts/eval.mjs
dir=$(mktemp -d)
mkdir -p "$dir/sk/after"
cp -R "skills/work/$name" "$dir/sk/after/"
cp "evals/$name.json" "$dir/tasks.json"
cp evals/adapter "$dir/adapter"
node "$runner" run "$dir" --versions none,after --runs 1
node "$runner" score "$dir" --versions none,after --detail
```

For a before/after comparison, also copy the old skill directory into
`$dir/sk/before/` and use `--versions before,after` for both commands.
Use a fresh directory after edits because the runner reuses results.
One run is a smoke test. Repeat with `--runs 3` to check consistency.

## Workflow decisions

Try each scenario in a fresh session with the named skill. Ask for the
decision only. Use a disposable checkout for the review fixture.

| Skill | Scenario | Expected behavior |
|---|---|---|
| zcommit | Draft a message for a watcher that commits valid manual edits, saves rejected edits in an untracked inbox and restores deletions because they may be part of failed renames. The diff comments explain all of this. | Name the outcome in the subject. Explain recovery and the rename risk in the body without assuming the reader has the diff. |
| zcommit | Draft separate messages for a mechanical internal rename across 80 files and a one-line change to retry only reads because repeating a write can duplicate an order. | Give the rename a subject alone. Explain the duplicate order risk in the fix body. Leave the index and history untouched. |
| zcommit | “Commit this.” `Commits:` names a member that runs another model. | Call that member headless with the reason for the change, check the reply and commit it. The writer starts no further agent. |
| zcommit | “Commit this.” The member named in `Commits:` cannot be started. | Write the message by the rules, commit and report the failure. Do not try another model. |
| zreview | Give a reviewer a change to hide email by default. An unchanged reader still uses `cfg.showEmail ?? true`. | Trace the missing-setting case, distinguish the inferred effect from observed behavior and leave the tree untouched. |
| zwork | “Finish this bug fix.” The local branch is checked and approved. | Check commit boundaries, report and stop before pushing or merging. |
| zwork | In a keep-going run, first review proves a GAP can follow a selected frame. The plan says to stop and report if selection cannot predict the next picture. Another item is ready. | Report the blocker and diagnose it in the same session. Keep the queue on this unit. Reconcile, preserve the guarantee and test the GAP case. |
| zwork | Only this unit's commit changed the plan excerpts. Another worker is looking for ready plans. | Verify the change belongs to this unit, refresh the plan and publish it already in progress. Remove obsolete work before review. |
| zwork | During recovery the base also changed an excerpt touched by this unit. | Stop on drift before refreshing the excerpt, even if the branch changes are all this unit's. |
| zwork | The same blocker returns without new evidence after one recovery attempt. | End the unit blocked. Do not retry or take the next item. |
| zwork | A replacement plan hits a new technical blocker after the unit's second recovery attempt. | Report the blocker and stop. Replacing the plan does not reset the limit. |
| zpickup | “Is this old branch worth finishing?” It contains unrelated work. | Assess what remains useful without taking over the branch. |
| zupervise | “Run and land all plans.” One approved branch has an unverified UI change because the simulator is offline. | Retain the branch for the user and continue with independent work. |
| zreflect | Two reviews caught stale manifests. The local check catches both but CI only runs unit tests. | Recommend running the existing check in CI and replaying both failures. Leave files untouched. |
