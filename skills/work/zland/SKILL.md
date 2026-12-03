---
name: zland
description: Land a unit of work on the base branch. Takes a branch, or a plan item or task that is not finished yet and is then worked, proven and reviewed first. Optionally pushes for CI, merges into the base branch, deploys and checks the deployed version when the settings include it, then cleans up. Use only when the user explicitly asks to land, merge to main, ship or deploy the work. Never opens a pull request unless asked.
argument-hint: "[branch | plan item] [ci] [deploy | no deploy]"
---

# zland

If the user did not ask to land, merge, ship or deploy in clear words, do
not use this skill. Finishing the work is not such a request.

## What to land

The user names a branch, a plan item or a task. With nothing named, it is
the current branch.

A request to land is a request for the whole way there. Whatever the unit
still lacks, do it now and then go on. Do not stop to ask whether to
start:

- **Not worked yet,** or only partly: no branch, or a plan item that is
  not done. Use the `zwork` skill on it first, deciding as if the user is
  not watching.
- **Worked but not reviewed.** Use `zreview`.
- **Reviewed.** Go to the gate.

What still does not pass after that is handled as the end of the gate
says.

## What the request allows

- Pushing the feature branch, and `--force-with-lease` on it after a
  rebase.
- Merging into the base branch and pushing the base branch.
- Deleting the merged branch on the remote, removing its worktree and
  closing its review tab. Local branches stay.
- Deploying, as "Deploy and check" below says.

It does not allow a force push to the base branch, skipping hooks, going
around branch protection, or changing production data. Stop and ask before
any of those.

## Gate

All of this holds for the current head of the branch. An item that is not
done yet is a step to take, not a reason to stop:

1. **Proof** covers every change in the diff (`zprove`).
2. **Review** approved the content of this head (`zreview`). A fold
   changes the commits and not the content, so it needs no new review. If
   the content changed after the approval, send only that change to the
   final reviewer first, as `zreview` describes.
3. **Folded.** No fixup commits are left on the branch. Run the `zfold`
   skill if there are.
4. **Up to date.** Fetch. If the base moved, rebase onto it. After a rebase
   with conflicts, or when the new base commits touch the same files, run
   the checks again and have the conflict resolution reviewed when it
   changed behavior.
5. **CI,** when the project has it and the user or the `CI:` setting wants
   it. Look at what triggers CI. If it runs only for pull requests, say so
   and do not open one to get a run. Otherwise push the branch and wait
   for the runs of the pushed commit with the tool's own wait, such as
   `gh run watch <id> --exit-status`. Do not write a polling loop.

If the gate does not pass, first try to make it pass: fix the failing
check, rebase again, get the missing review. When what blocks it is a
choice between ways to go on, decide it as "Before asking the user" in the
`zwork` skill says, with `zcouncil` before the user. Stop and report only
when what blocks it is permission or something only the user has.

## Merge

Merge the way the repository's history shows. Linear history means a
fast-forward after the rebase (`git merge --ff-only`). Use merge commits or
a squash only where recent history uses them.

The base branch is usually checked out in the main checkout. Merge there
when that checkout is clean. If it holds someone's uncommitted work, stop
and say so.

Push the base branch when the project has a remote. If the push is
rejected, stop. Do not retry with force. A protected branch is the one case
that needs a pull request, so ask.

When the base branch has CI, watch the run of the merge commit.

## Deploy and check

Whether landing includes a deploy comes from the `Deploy:` line of the
Work settings and from the request:

- The line names a deploy command: deploy after the merge.
- The line says `only when asked`: deploy only when the request says so.
- The line says `none`, or there is no line: do not deploy.
- The request wins either way: "deploy" adds it, "no deploy" leaves it
  out.

Never guess a deploy command or a target. Do not stop to ask whether to
deploy. When the deploy is left out, land without it and list in the
report the checks that still need one, such as the after-deploy checks of
a plan.

After a deploy, use `zprove` against the deployed version: confirm it runs
the merged commit, repeat the behavior check there, and run the plan's
after-deploy checks. A check that needs hours to show a result is listed
as pending with the time to look, not waited for. If a check fails, report
it at once with the evidence. Roll back only when the user asked for it or
the settings name the rollback.

## Clean up

- Record the unit as landed in the plan store, with the merge commit.
- Delete the branch on the remote if it was pushed. Keep the local branch,
  and any `backup/` branch made for it.
- Remove the worktree created for it.
- Close the unit's review tab, unless `Review tabs:` says to keep it.
  Close only a tab labeled for this unit.

## Pull requests

Only when the user asks for one. It then replaces the local merge: push the
branch and open the pull request. Start the description with the problem,
then the solution in a line or two, then the proof.

## Report

The merge commit, the CI result, the deploy and its check when there was
one, what was cleaned up, and what is not verified. With `Chat:` (see the
`zwork` skill), post it in the unit's thread too.
