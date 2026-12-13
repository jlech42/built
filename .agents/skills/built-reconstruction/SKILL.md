---
name: built-reconstruction
description: Plan, research, build or review interactive historical construction reconstructions for BUILT. Use for new structures, dated sequences, archival comparisons, camera work, reconstruction QA and project retrospectives. Skip routine homepage styling and unrelated Git work.
---

# BUILT reconstruction

Bring scattered records together so a visitor can explore the people, places
and decisions behind construction. Read the [mission](../../../docs/product-philosophy.md)
and [archival research standards](../../../docs/production.md#research) for new projects.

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

Make the first deliverable a collection that can stand on its own. Map the
institutions, acquire permitted files and link the rest. Curate permanent
[records](../../../docs/design.md#published-record-fields) and write a sourced synthesis.
Include earlier visions, opposition, ordinary workers and the aftermath.
Record unresolved questions and research that should continue after opening.
For an archive-only request check reading, discovery and citations and stop
before the scene reviews. Preserve independent availability for each format.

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

Follow the [illustrated rendering guide](../../../docs/rendering.md) for the
module map, worked lift and project examples. Use `engine/timeline/clock.js`
for playback. Keep site dates, construction methods and art direction in the
project. Record which shared modules and library assets the scene uses.

For close work, [check contact](../../../docs/visual-direction.md#check-physical-contact)
on the visible geometry through approach, hold and release. Test both penetration
and unintended gaps. Save the review times and frames. Refine light, material
scale, focus, sound and camera movement once the handoff works in both directions.

## Review 3 — Finished experience

Add tests for the project's critical dimensions, construction dependencies,
milestones and reverse seeking. Run `node --run test` and the
[release checks](../../../docs/production.md#release). Extend browser coverage
to the new page. Check the shared player and the Golden Gate, Empire State and
Statue of Liberty walkthroughs. [Refresh affected media](../../../docs/rendering.md#after-a-visual-change)
when a model, shot or clock changes. Compare live and fallback views.

When opening a project, update `pages` and `covers` in `website/public/built.js`.
Check the URL, artwork, duration, counts, return link and existing deep links.
Verify availability across cards, filters, search, atlas and timeline. Keep
unfinished entries marked coming soon.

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
