# Herdr sessions

Require `HERDR_ENV=1` and follow the `herdr` skill. Use the member's
`Agent` as the agent kind and `herdr worktree create` for new worktrees.
Create tabs in the current workspace without taking focus. Use the unit's
checkout as the working directory. Record tab and pane IDs with
the session ID in the unit report and any supervisor ledger.
Use the branch without `feature/` as the slug. Keep live agent names unique,
lowercase and at most 32 characters, shortening the slug as needed.

- Give each worker a fresh `work <slug>` tab and name it `work-<slug>`.
  Give a planner a fresh `plan` tab.
- Reuse this unit's `review <slug>` tab or create it. Name reviewers
  `first-<slug>` and `final-<slug>`. Keep the tab for later rounds.
- Use the unit's review tab for council when available, otherwise use
  `council <slug>`.

Close only tabs created by this workflow. For review cleanup, verify
the recorded tab ID, `review <slug>` label and checkout directory.
Without a record, tidy only lists matching tabs. Never close by label alone.
When council shares a review tab, close only the panes created for
council. Leave the reviewers and their tab intact.
