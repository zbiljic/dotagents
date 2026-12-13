---
name: zdebug
description: Use when asked why something fails or regressed, or when the cause of a bug, flaky test or slowdown is unclear. Diagnose before proposing a fix. A diagnosis request leaves the project unchanged.
---

# zdebug

Find the first point where actual behavior diverges from the expected
behavior. The place that reports an error may only be passing it on.

1. **Reproduce.** Reuse the failing case from this session or capture it
   with `zprove`. Keep the input, command, environment and actual result.
   For an intermittent failure, record failures per attempt and what
   differs between passing and failing runs.
2. **Narrow it down.** Compare with the nearest working case. Trace the
   input through the code until you can explain the difference. If two
   explanations fit, pick a check where they predict different results.
   For example, replay the same input with a cold cache and a warm one
   while keeping the build and data fixed.
3. **Test the explanation.** Change one condition at a time. Use existing
   diagnostics or a disposable fixture. A successful retry alone tells
   you little about the cause. Stop when the evidence explains the failure
   or the next useful check needs access or data you lack.

Report the cause with its code location, the observation that distinguishes
it from alternatives, and the smallest case to rerun. If still uncertain,
give the competing explanations and the next check that would separate them.

For diagnosis alone, stop here. When a fix was requested, return the case
to the implementing workflow and rerun it with `zprove` after the change.
