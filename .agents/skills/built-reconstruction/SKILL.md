---
name: built-reconstruction
description: Plan, research, build or review interactive historical construction reconstructions for BUILT. Use for new structures, dated sequences, archival comparisons, camera work, reconstruction QA and project retrospectives. Skip routine homepage styling and unrelated Git work.
---

# BUILT reconstruction

Make the work of construction legible when a visitor pauses or rewinds. Start
with the engineering question a single change in the scene can answer.

## Choose the scope

Run commands at the repository root. Read the [production guide](../../../docs/production.md)
for the relevant phases and inspect the project's README and implementation.
Use [Golden Gate](../../../projects/golden-gate/README.md) as a worked example.
For a specific fix or review, enter at the relevant phase and verify that change.
For planning only, return the plan without scaffolding. For a full build, work
through the three reviews below.

Check `projects/` and `website/public/built.js` before choosing a slug. A coming-soon
card may exist without a model. For a new implementation, run
`node scripts/new-project.mjs <slug>` once. It creates the [worksheet](../../../docs/worksheet.md)
as `projects/<slug>/README.md`. Resume existing work in place.

## Review 1 — Research and concept

Find dated primary records, plans, photographs and footage. Log sources, reuse
terms, disagreements and unknowns. Distinguish documented milestones, inferred
progress and illustrative activity. Keep restricted material outside the repo.
Outline the human story, the obstacle, the temporary works and the outcome.

Show the user the central question, a short sourced sequence, a proposed first
camera match and the biggest uncertainty. Record the creative decision and
next step in the worksheet. For a full project, invite feedback at each review
before committing to the next major creative choice. Follow the user's preference
for continuous work or explicit approval. Never record silence as approval.

## Review 2 — Visual prototype

Block out one difficult handoff at real scale. Fit a camera to a dated image
using fixed landmarks. Show the source beside the render, or document why a
match would mislead. Demonstrate the before, during and after states, including
a reverse seek. Share desktop and phone views and identify what still looks wrong.

Use `engine/timeline/clock.js` for the mapping between historical time and playback.
Keep project dates and intervals in the project. Check the [repository map](../../../README.md)
for shared rendering, audio, archive, camera and library code. Retain custom
construction methods and art direction in the project. Refine materials, light,
workers, sound and camera movement after the geometry and chronology hold up.

## Review 3 — Finished experience

Add tests for the project's critical dimensions, construction dependencies,
milestones and reverse seeking. Run `node --run test` and the
[release checks](../../../docs/production.md#release). Extend browser coverage to
the new page. The existing walkthrough exercises Golden Gate.

When making a second experience available, inspect the index-zero assumptions
in `website/public/built.js`. Use explicit project URLs for availability across
cards, filters, search, atlas and timeline. Verify preview artwork, counts, the
return link and existing deep links. Keep unfinished entries marked coming soon.

Show a working preview, source comparisons, test results and remaining historical
or visual limitations. Separate creative sign-off from any request to publish or
push. Record the actual release state.

## Learn from the work

At project close or on request, fill the retrospective in the project's README.
Connect each lesson to an observed mismatch, test or user decision. Keep local
exceptions there. Improve the shared guide for repeatable production lessons,
this skill for changes in how Codex should act, and tests for repeatable failures.
Review the diff and rerun affected checks. Avoid turning a single aesthetic
choice into a universal rule.
