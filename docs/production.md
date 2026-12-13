# Making a reconstruction

## Research

Deliver a source map, curated [records](design.md#published-record-fields) and a short historical synthesis before modeling. Keep decisions in the project README. See the [Golden Gate register](../projects/golden-gate/research/README.md) for a worked example.

Start with a question about the place before construction. Trace proposals, financing, opposition, working conditions and consequences after opening. Search plans, contracts, logs, photographs, newspapers, film, interviews and artifacts. Check local libraries, unions, families and community collections alongside official repositories. Log search terms, alternate names, languages, historical place names, date ranges, failed searches and missing perspectives.

## Source register

Assign stable IDs. For each accession record the following.

- Preserve the original title, spelling and catalogue statement, especially where our interpretation differs. Distinguish creator and role, custodian, collection and digitization host. Capture identifier, persistent URL, edition, language, page or timecode, date precision and access date.
- Log the rights advisory and URL, permitted use, required credit and decision date. Respect donor restrictions and interview consent. Keep private originals, correspondence and personal details outside the repo. When reproduction terms are unclear, publish a citation, link and our description. Check the [rights register](rights.md).
- For permitted copies retain the supplied file, URL and checksum. Separate masters from display copies. Log crops, cleanup, color changes, transcription and excerpts. Preserve access to the uncropped version. A remote link alone preserves no file. Never generate a missing primary source. Label illustrations and reconstructions.
- Compare institutional IDs, captions, crops and exposures before merging duplicates. Relate separate impressions and editions. Caption one observable detail and its significance. Verify identities or give known roles. Check OCR against scans, review names and numbers separately and mark editorial insertions. Supply alt text, captions, descriptions or transcripts as appropriate.

## Chronology and brief

Keep creation, depicted event, publication and recollection dates separate. For each milestone connect a visible change and its dependencies to a source locator, [evidence status](design.md#evidence), conflicts, decision and eventual code and test. Seek primary evidence and an independent check for consequential claims. Explain institutional perspectives and preserve dissenting accounts in public notes.

Write a sourced account linking people, need, engineering obstacle and consequences. A reader should be able to follow it across records and check each original without opening the player. Record the reviewer, gaps and what new evidence could change.

Choose a decisive physical change, date range, human-scale view and explicit omissions. Look for a scale drawing, dated progress view and sequence account. If evidence is thin, narrow the episode or show alternatives. Cross-check dimensions against plans and landmarks. Record origin, axes, units, datum and conversions once.

## Prove one scene

Give each chapter a question, action and consequence. Follow a component from delivery through lifting, seating and fastening. Include temporary access, supports, failures and removal. Plan wide, close and dated views. Hold a stable angle across the change so visitors can scrub through it. Allow time to read captions on a phone.

Block out terrain, structure and temporary works at scale. Fit a dated photograph using landmarks at different depths. Match horizon, lens and viewpoint. Compare silhouette, overlaps, scale and shoreline with a divider. Never stretch the photograph. Save the comparison and note mismatches or explain why a match would mislead.

Use the [worked lift](rendering.md#trace-the-july-lift) to connect clock, geometry and camera. Record clock units, shot bounds, screen seconds for approach, contact and release, reference IDs, landmarks and phone crop. [Check physical contact](visual-direction.md#check-physical-contact) against expected gaps and tolerances in both directions. Save desktop and portrait frames. Expand once a viewer can explain the handoff without narration.

## Build the sequence

Use one calendar. Evaluate each pose at the requested date with installation and removal intervals and seeded variation. Seeking from opening day or day one to the same lift must yield identical geometry. Test immediately before, at and after each handoff.

Use the shared clock for pacing. Keep dates, methods and direction in the project. Document reused modules and assets. Give reusable library geometry period, dimensions, inputs and credit. Test shared engine behavior independently of project dates.

Review the start, middle and end of each chapter against the [visual direction](visual-direction.md) and [rendering guide](rendering.md#build-a-shot). Check daylight, wear, material scale, shadows, period clothing, traffic and neighboring buildings. Look for floating loads, buried feet, repeated crowds and abrupt cuts. Check portrait framing before refining detail. Keep essential information available with sound off.

## Release

- [ ] Compare every new record to its original. Check locators, rights, credits, units, disagreements and uncertainty notes. Log corrections with previous attribution, reason, source and review date. Recheck affected stories, labels, narration and comparisons. Credit contributors with permission.
- [ ] Test direct record URLs, related records, essays, full images, external links and back navigation without JavaScript or WebGL. With scripts enabled check search and format through refresh and Back.
- [ ] Compare milestones, temporary works and load transfers with originals and a subject expert when available. [Refresh affected media](rendering.md#after-a-visual-change) and compare chapters, archive matches, fallback and homepage crops to the model.
- [ ] Add tests for dimensions, sequence, reverse seeks and camera bounds. Run `node --run test`.
- [ ] Run `node --run start`. In another terminal run `cp tests/browser.html tests/empire-walkthrough.html tests/liberty.html tests/player.html dist/`. Check for PASS in [shared player](http://127.0.0.1:8768/player.html), [Golden Gate](http://127.0.0.1:8768/browser.html), [Empire State](http://127.0.0.1:8768/empire-walkthrough.html) and [Liberty](http://127.0.0.1:8768/liberty.html). Rebuilding removes these pages. Use a separate build copy during concurrent work.
- [ ] On desktop and phones in portrait and landscape, check Play story, duration, dated timeline, keyboard focus, vertical swipes, reverse scrolling, audio, fullscreen, replay and return navigation. Check Field notes for control overlaps. Verify pause and position after closing records or credits. Test explicit jumps and [deep links](design.md#returning-to-a-scene).
- [ ] Drag timeline and comparison handles with mouse and touch at both ends, 3%, midpoint and 97%. Direct value assignment misses native thumb offsets. Vertical photo drags should scroll credits without shifting the divider. Check archive zoom, sideways orbit drag, turn, zoom and reset.
- [ ] Delay or block requests, interrupt WebGL and test without WebGL2. Check bridge date recovery, tower recording and statue stills. Hide live-only tools during fallback and retain originals if matches fail. Compare cold load, frame rate and missing requests on the same device as last release, including slower hardware.
- [ ] Verify live cards, refreshed URLs and coming-soon labels across search, filters, atlas and timeline. Rebuild with `node --run test` to remove walkthroughs. Review the diff and keep a rollback target.
- [ ] Publish only on request. Deploy the tested build, verify public URLs and record commit, deployment version and date. On failure restore the previous deployment and reproduce locally.
