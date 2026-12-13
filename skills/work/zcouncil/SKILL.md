---
name: zcouncil
description: Get independent takes on one question, such as a plan, a design, a diagnosis or whether an approach is right, from models of different providers. They work in parallel and read-only, and the result says where they agree and where they differ. It can also decide a choice that would otherwise stop the work to ask the user, with scores out of 10 and a pass mark. Use when the user says "council" or asks for several opinions, from `zreview` when a review stalls on the approach, and before stopping to ask the user to choose between options.
argument-hint: "<question>"
---

# zcouncil

Several models answer the same question without seeing each other's
answers. The value is in opinions that do not share a blind spot, so the
members must come from different providers.

## Members

The council is every member with the role `council` in the member table of
the Work settings (see the `zwork` skill). Without that role, it is the two
reviewers of `zreview` and you.

You hold the seat of the model you are running as, so do not start a second
copy of yourself. Write your own position down before you read anyone
else's. It counts as one take, and it should not move just because the
others arrived.

If a member cannot be reached, say so. Do not fill the seat with a second
copy of a model that is already on the council. With fewer than two
providers there is no council: report that and stop.

## The question

Fix known problems first. Do not ask a council about code you already know
is wrong.

Ask one question. Give the context, the options you know of, the decision
that depends on the answer, and what is out of scope. Every member gets the
same brief. Leave your own position out of it.

Ask each member for a recommendation, the reasons, and what would change
its mind.

## Running it

Start the members in parallel and keep them read-only. Do not edit files
they are reading.

In Herdr, use the review tab of the unit when it exists: its reviewers
already know the change. Otherwise use a tab labeled `council <slug>`. See
the `herdr` skill for the commands. Outside Herdr, run each member's CLI
without a terminal or use a subagent that can run that model.

Do not wait idle. When an answer arrives, check its claims against the code
at once. Drop a claim that fails the check and note why.

## Result

- Where the members agree.
- Where they differ: who, and why, in two or three lines for each side.
- Your recommendation, and what would change it.

When the user asked for opinions, this is one pass without scores. Ask
again only after a real change to what was asked about.

## Deciding instead of asking

Use this when the work would otherwise stop to ask the user to choose
between options. The aim is to keep going whenever the answer can be found
without the user.

### What the council may decide

A choice between options whose evidence is in the repository, the request
or the plan: which approach, which reading of an unclear goal, which fix,
whether old work is still worth finishing, how to prove a change.

Two kinds of question always go to the user, whatever the scores:

- **Permission.** An action the request did not allow: deleting data,
  changing production, anything outside the repository, a force push to
  the base branch, going around branch protection, deploying or opening a
  pull request that was not asked for, spending money. A council cannot
  grant what the user did not.
- **Something only the user has.** A credential, access, or a preference
  that nothing in the repository or the request shows.

A choice that is easy and cheap to undo needs no council. Decide it
yourself and list it in the report.

### The brief

Members start cold and cannot ask the user anything, so the brief has to
carry it all:

- Label the options A, B, C, and add "none of these". Do not say which
  one you prefer, wrote or already started on.
- Quote what the user said on the matter in their own words.
- Tell the members to state their assumptions instead of asking back.
- Ask each for one pick, a score from 0 to 10 for how sure it is that the
  pick is right for the stated goal, the one constraint that decided it,
  and what fact would change the pick or raise the score.

Score your own pick before you read the others. Wait for the real
answers. Never fill in a score for a member that has not replied.

### Scores

The pass mark is the one in `Decisions:` of the Work settings, else 8.

- **Cheap to undo,** such as a choice that stays on the branch. Ask one
  other member, from a provider other than yours. It passes when the two
  of you pick the same option at the pass mark or above. If you differ,
  bring in the rest of the council.
- **Costly to undo,** such as a choice that shapes a public interface, a
  schema or what gets landed. Ask every member. It passes only when all
  pick the same option at the pass mark or above.

An option that goes against something the user explicitly asked for
cannot pass, whatever its scores. That question goes to the user.

### More rounds

A round that does not pass is followed by another only if it brings
something new. Never ask again just to move a number.

1. Collect what the members said would raise their scores, and where they
   picked differently.
2. Get that evidence: read the code, run the test, measure, try the
   option on a scratch branch.
3. Send the next round with the evidence and with the picks and reasons
   from the round before, without saying whose they were.

At most three rounds. Stop earlier when a round brings no new evidence.

### After the decision

- **Passed.** Go on with the chosen option. Put the question, the options,
  the pick, the scores of each round and any dissent in the report, under
  the decisions made for the user, so that it can be undone. When the
  decision shaped the change, record the reason in the plan item if one
  exists. Let `zcommit` decide whether the reason merits a commit body.
- **Not passed.** Now ask the user, with the harness's question tool. Put
  the options, the scores and the point the members could not settle in
  the question, with the leading option first.

Do not let rounds widen the scope of the work.
