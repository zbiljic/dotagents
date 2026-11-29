# New store

For a code repository with no store in the plans clone, in a mode that
writes plans (audit, `branch`, `next`, `plan`):

1. `openspec store setup <repo> --path <clone>/projects/<owner>/<repo> --no-init-git`.
   It accepts a missing or empty folder and refuses one with other files:
   then stop and report. If another owner already uses the id, use
   `<owner>-<repo>`.
2. Write `openspec/config.yaml` from recon: `schema: spec-driven`, a short
   `context` (what the project is, its stack, and the conventions and
   constraints every plan must honor), and `rules.tasks` with the checks
   every task group ends with. OpenSpec shows this context with every
   artifact instruction.
3. Commit it alone, such as `feat(<repo>): add OpenSpec store`, then plan.
