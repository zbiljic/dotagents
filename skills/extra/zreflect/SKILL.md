---
name: zreflect
description: Use when asked what to learn from completed work, recurring mistakes or repeated review findings. Recommend the smallest change that would prevent a repeat. Leave files unchanged unless asked to apply it.
---

# zreflect

Start with a specific failure or repeated manual step. Find the evidence
in the supplied history, diff, review or check output. Distinguish a
repeated cause from several comments about one incident.

Find the earliest point where something could have caught it. Check what
already exists there and why it missed. Prefer a change you can test.

| What would have prevented it? | Where the change belongs |
|---|---|
| Rejecting an invalid value or operation | Type, validation or existing check |
| Detecting a behavioral regression | Focused test at the affected boundary |
| Repeating the same mechanical steps reliably | Existing task or script |
| Knowing a project-specific fact | Project docs or agent instructions |
| Making a better judgment across projects | The skill that owns the decision |

For example, if two reviews caught missing generated files, try the
repository's generation check on the stale tree. If it already fails,
find out why the check was skipped before proposing another one.

For each recommendation give the evidence, the proposed change and how
to replay the incident to show it would have helped. Recommend a new
skill only for a recurring workflow with a distinct trigger. If the
evidence supports no durable change, say so and stop.
