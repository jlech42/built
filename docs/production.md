# Producing a Built by Humans project

Start with [archival research](archival-research.md). Deliver a source map,
curated records and a historical synthesis before planning a reconstruction.
The archive and editorial stories can open independently. For a project
with a visual reconstruction, continue through the steps below.

## 1. Decide what the viewer should discover

Use the [product principles](product-philosophy.md) and [visitor journey](experience-design.md)
to pick one moment worth pausing on. Check the [system map](architecture.md)
for existing clocks, camera tools and archive records before adding a module.

Write a one-page brief covering the need, the engineering obstacle, the people
who solved it and the consequences for the place. Identify the first and last
dates, the decisive physical change and one human-scale view. Define which
parts of the site are outside the reconstruction. Use the [project worksheet](worksheet.md).

Before committing to a full model, look for a drawing that establishes scale,
a dated view of work in progress and a record of the sequence. If the record
is thin, choose a smaller episode or show alternative interpretations.

## 2. Establish evidence

Give each source a stable ID. Record creator, institution, catalog number,
original URL, page or frame, date precision, access date, reuse terms and
required credit. Separate permission to study a photograph from permission
to publish it. Keep restricted originals out of the repo. Label generated
illustrations and never use them as historical evidence.

Connect every milestone to a source and to a visible change. Separate the date
of an event from the date a photograph was published. Cross-check dimensions
against plans and site features. Record the unit, datum and conversion once.
Keep disagreements visible in the worksheet and explain important ones in the
published notes.

| Evidence | How to present it |
| --- | --- |
| Documented | Cite the dated record or measured drawing |
| Inferred | Give the interval and explain the inference |
| Illustrative | Identify representative lifts, people, color, weather and motion |
| Unknown | Omit the detail or show the uncertainty |

## 3. Design the sequence

Give each chapter a question, an action and a consequence. Follow a component
from delivery through lifting, positioning and fastening. Include temporary
access, supports, failures and removal. Find a moment when a person or tool
makes the scale legible. Allow time to read captions on a phone.

Sketch a wide establishing frame, a view close enough to explain the work and
a dated archive match. Hold a stable angle across important changes so a
visitor can study them by scrubbing. Plan camera moves around the work.

## 4. Prove one scene

Set a local origin, axes and units. Block out the terrain, permanent structure
and temporary works with plain geometry. Build one difficult transition all
the way through, including captions and reverse playback. Pick a photograph
with several known landmarks at different depths. Match the horizon, lens and
viewpoint. Compare silhouette, scale, overlaps and shoreline with a divider.
Save a comparison and describe unresolved mismatches. Avoid stretching the
photograph to fit. Leave unmatched photographs available as originals.

Use the [worked example](rendering.md#trace-the-july-lift) to connect one
dated change to playback, geometry and camera. Record the scene modules and
the three review times in the worksheet. Expand the model once a viewer can
explain that transition without narration.

## 5. Construct the full experience

Use a single calendar. Give each component an installation interval, a removal
date where relevant and a pose evaluated at the requested date. Seed any random
variation. A jump from opening day to the first lift must produce the same
geometry as a jump from day one. Test the instant before, at and after each handoff.

Use the shared clock for narrative pacing. Keep site constants, lifting methods,
camera framing, sound cues and captions in the project. Move reusable geometry
into the library with its period, dimensions, inputs and attribution. Extract
shared behavior into the engine with a test that does not depend on bridge dates.

## 6. Direct the finished scene

Use the [visual direction guide](visual-direction.md) to plan the camera around
the work. Pick the moment when a joint closes or a load changes hands. Show
where it came from, how it seats and what the crew can now do.

Follow the [rendering guide](rendering.md#build-a-shot) for camera fitting,
material scale, shadow coverage and focus. [Check contact](visual-direction.md#check-physical-contact)
on the moving geometry. Record the expected gap and how you tested it.

Review stills at the start, middle and end of each chapter. Establish believable
material scale, wear, daylight, depth and shadows. Check clothing, traffic and
adjacent buildings against the period. Watch for floating loads, buried feet,
repetitive crowds and abrupt camera cuts. Listen with and without sound. Keep
essential information in text and imagery. Test portrait framing before adding
fine detail that disappears on small screens.

## Release

For an archive release check original links, credit lines, reproduction basis,
record IDs, captions, search, direct URLs, stories and related records.
Check the reading experience without the model. For a player release add
the motion and geometry checks below. Publishing requires a separate request.

- [ ] Review the source register, units, disagreements, credits, rights and public uncertainty notes. Record the reviewer and remaining limitations.
- [ ] Compare milestone frames against the originals. Check temporary structures and the sequence of load transfers. Review dated views with a subject expert when available.
- [ ] [Refresh affected renders](rendering.md#after-a-visual-change) and compare chapter images, archive matches, fallback media and homepage crops with the current model.
- [ ] Run `node --run test`. Add project-specific assertions for physical dimensions, sequence, reverse seeks and camera bounds. Confirm the previous projects still pass.
- [ ] Run `node --run start`. In another terminal run `cp tests/browser.html tests/empire-walkthrough.html tests/liberty.html tests/player.html dist/`. Check for PASS in the [shared player](http://127.0.0.1:8768/player.html), [Golden Gate](http://127.0.0.1:8768/browser.html), [Empire State](http://127.0.0.1:8768/empire-walkthrough.html) and [Statue of Liberty](http://127.0.0.1:8768/liberty.html) walkthroughs. Each rebuild replaces these pages. Use a separate copy of the same build if other sessions are rebuilding.
- [ ] Manually check phone portrait, landscape and desktop. Test keyboard focus, touch, scroll in both directions, paused reading, audio, archive credits, fullscreen, replay and return navigation.
- [ ] Drag the time and comparison controls near both ends with a pointer and touch. Check where the handle lands. Assigning a range value directly can miss an offset caused by the browser’s native thumb.
- [ ] Test a cold load, slower hardware and the fallback without WebGL2. Record device, load time, frame rate and any missing requests. Compare to the last release on the same device.
- [ ] Check that previews are still marked coming soon. Point each live card to its own page and verify direct URLs after a refresh.
- [ ] Rebuild with `node --run test` to remove the test page. Review the Git diff and keep a known-good commit. When publishing is requested, deploy the tested dist folder. Verify public URLs and record the commit, deployment version and date. If checks fail, restore the previous deployment and reproduce locally.

## Review and improve the process

Use the [worksheet](worksheet.md) to carry creative feedback across sessions.
Bring a sourced question to the concept review, a reversible working scene to
the prototype review and a tested preview to the final review. Record which
decisions were confirmed, which are working assumptions and what needs follow-up.

After a reconstruction, compare one successful shot and one unresolved limitation
against their evidence. Record the result in the project retrospective.
Separate lessons about how to make the work from instructions for Codex.
Put repeatable production methods here, rendering techniques in the
[rendering guide](rendering.md), workflow changes in the
[reconstruction skill](../.agents/skills/built-reconstruction/SKILL.md) and
reproducible errors in regression tests. Document what changed and how it
was verified. A project-specific exception may only need a field note.
