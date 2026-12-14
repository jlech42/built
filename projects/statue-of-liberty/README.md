# Statue of Liberty · 1875–1886

What kept a copper shell upright in the harbor wind? Rewind from the finished
figure through the second assembly to reveal the iron pylon. Compare it with
the first assembly inside the scaffold at the Paris workshop.

[Open locally](http://127.0.0.1:8768/statue-of-liberty.html) after running
`node --run start`. The shared clock maps 156 seconds to 19 chapters.
The [shared player](../../README.md#reconstruction-player) supports seeking
by timeline, wheel, swipe or keyboard. In the camera menu, choose Orbit view
to rotate by dragging sideways. Use the zoom controls to change framing.
Cutaway removes a sector of copper during assembly. The [sound cues](interface/audio.js) follow the work from
hammering in Paris to the unveiling in the rain. The [mix](../../library/audio/README.md)
starts muted.
The final 94 seconds cover the arrival in New York, installation and unveiling.
Open Archive to see six photographs. Five have a divider between the
photograph and a render made with its own camera. Arrow keys adjust the split. Home and End show either side.
The three earlier pairs use fixed renders. The two additional comparisons run live
and use the corresponding WebP when WebGL is unavailable.

## Evidence and credit

The [source register](research/README.md) and [catalogue](research/collection.mjs)
were reviewed December 13, 2026. Read [How to make a fold stand up](http://127.0.0.1:8768/statue-of-liberty-workshop.html)
and [Who paid for Liberty?](http://127.0.0.1:8768/statue-of-liberty-pedestal.html)
in the local build. The first follows the copper from bench to frame. The
second follows public appeals through the suffragists' protest and two Black
newspapers' different responses to the torch. All six photographs link to the player.
P1–P3, P5 and P6 have comparisons. P4 is a process reference only.

Text is original. NPS and Foundation links
are research references. All six photographs are local copies of Library of Congress service JPEGs.
Four are from the Paris album. The album was published in 1883. That
publication date does not establish the exact date of each exposure.

| ID | Record | Use |
| --- | --- | --- |
| A | [National Park Service, Creating the Statue](https://www.nps.gov/stli/learn/historyculture/places_creating_statue.htm) | Repoussé, exhibitions, Paris presentation, arrival, scaffold-free reassembly and dedication |
| B | [NPS, Statue Statistics](https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm) | Copper thickness and height datums |
| C | [NPS, National Register nomination, p. 9](https://npgallery.nps.gov/pdfhost/docs/NRHP/Text/66000058.pdf#page=9) | Foundation, fort, granite courses and dates |
| D | [NPS Foundation Document, p. 7](https://www.nps.gov/stli/learn/management/upload/STLI_Signatures-Deleted_508.pdf#page=7) | April 1886 pedestal completion |
| E | [NPS, New York](https://www.nps.gov/articles/liberty.htm) | Franco-American effort, construction period and 214 cases |
| F | [Statue of Liberty–Ellis Island Foundation, history](https://www.statueofliberty.org/statue-of-liberty/overview-history/) | Iron support, movement of the skin and financing |
| G | [NPS, Liberty Island chronology](https://www.nps.gov/stli/learn/historyculture/liberty-island-a-chronology.htm) | Funding, pylon, immigrant crews, October 15 fingers, October 20 covering, October 23 completion and October 28 dedication |
| H | [NPS historical handbook, pedestal](https://www.npshistory.com/handbooks/historical/11/hh11g.htm) | 29 and 84 ft girder levels, stone setting and coins on April 22 |
| P1 | [Pierre Petit, Paris assembly, Library of Congress, ds.14921](https://www.loc.gov/pictures/item/2020634765/) | 1881–83. Match lower robe, staging and exposed pylon. No known restrictions on publication. |
| P2 | [Albert Fernique, Library of Congress, ds.14922](https://www.loc.gov/resource/ds.14922/) | 1881–83. Detached head and torch positions estimated. No known restrictions on publication. |
| P3 | [Unidentified photographer, Library of Congress, ds.14924](https://www.loc.gov/pictures/item/97502744/) | 1878 head exhibit. No known restrictions on publication. |
| P4 | [Pierre Petit, workmen hammering copper, Library of Congress](https://www.loc.gov/pictures/item/97502750/) | 1881–83. Research reference for the technique. The opening is a demonstration set within the design chapter. The later photograph cannot establish the shop layout in 1875 |
| P5 | [Centennial Photographic Co., Library of Congress, 97502738](https://www.loc.gov/item/97502738/) | Philadelphia, 1876. Left view of stereo card no. 2025, from the Library’s copy negative. [Lighting the way](https://www.uspto.gov/learning-and-resources/journeys-innovation/statue-of-liberty) describes the climb. |
| P6 | [Photographer unidentified, Library of Congress, 2019630616](https://www.loc.gov/item/2019630616/) | May 16, 1886. Exterior of the finished pedestal, ds.12641. Hunt is credited as architect. |
| I | [Académie des Arts et Sciences de la Mer, Sillages 51, p. 23](https://www.academie-arts-sciences-mer.fr/sillages/Sillages51.pdf#page=23) | Research reference for steam power and the three-masted barque rig. Hull lines, sails carried, wakes and weather are illustrative |
| M | [gomeasure3d, Statue of Liberty 3D Scan, 2019](https://zenodo.org/records/10307962), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Replica mesh cropped, rotated, scaled, simplified, shaded, partitioned and rendered for this adaptation. Applies to copper.bin and its stills |

## Reconstruction decisions

| Period | Visible work | Basis and limits |
| --- | --- | --- |
| 1875–78 | Repoussé demonstration, torch arm, then head | A, B, E, P3, P4, P5. The workbench introduces the thin skin. The exhibition displays and people indicate scale |
| 1881–84 | First fitting inside timber staging | A, P1, P2. Approximate camera, scaffold extent and intermediate lifts. The robe fills from below |
| July 1884–June 1885 | Presentation, disassembly, crates, Isère crossing | A, E, I. June 17 anchorage and June 19 reception are separate. Ship and cargo are illustrative. Crate count on screen is representative |
| June 1885–April 1886 | Fort Wood and rising pedestal | C, D, G, H. Foundation work began in 1883. The timeline rejoins construction in progress at the shipment's arrival |
| Spring–October 1886 | Iron first, then copper, then dedication | A, B, F, G. The rig, bracing, stairs, connections and order of lifts are schematic. Rain and fog are documented. Shoreline, crowd, individual vessels and flag movement are illustrative |

The origin is the ground datum beneath the center of the pedestal. Positive Y
is vertical in metres. The New York figure starts at 46.94 m. The pedestal and
foundation together carry the torch to approximately 92.99 m. The Paris model
uses its own yard datum. Scale follows B. The scanned replica is a visual proxy,
especially at the crown, tablet and torch. It is not a survey of the 1886 statue.

## The statue they built twice

Use the paired assemblies to explain how a relief that one worker could shape
became part of a structure taller than a ship's mast. The first camera looks
across the bench. In the yard, watch for the detached head beside the scaffold.
Near the end, the camera moves back within arm's reach of the copper.

| Module | Responsibility |
| --- | --- |
| [Clock and staging](construction/sequence.js) and [score](interface/audio.js) | Dates, chapter durations, shared hammer impacts, last stone and unveiling cues |
| [World](models/world.js) | Select chapters, cameras, lights, shadows and archive overrides. The shared player owns playback and the shared film pass owns focus and contact shading |
| [Atelier](models/atelier.js), [artisan](models/artisan.js) and [masonry](models/masonry.js) | Form, mallet, jointed poses, guide line grips and coin toss. Tool and line positions drive both hands |
| [Panels](models/panels.js), [surface](models/surface.js) and [hoist](models/hoist.js) | Clip ten featured sections out of the scan. Preserve interpolated normals and occlusion. The sling grips points on the upper cut and releases after the offset reaches zero. Other areas fill in compressed courses |
| [Ornament](models/ornament.js) | Taper the replica's rays, refine the brow and lip, and add crown windows and a torch gallery. The downloaded binary is unchanged |
| [Site](models/site.js), [grove](models/grove.js) and [grounds](models/grounds.js) | Structure, shops, pier, exhibition grounds, crowds and harbour traffic. Cutaway exposes curved support bars sampled inside the robe in surface.js |
| [Crossing](models/crossing.js) and [water](models/water.js) | Isère's hull, steam, rigging, crew, swell and wake. Ship and sea use elapsed story time |
| [Finish](models/finish.js) | Surface weathering, rain and the illustrative veil in the October scenes. The park mentions canvas and a French flag. It does not explain how the two descriptions relate. |

The visible cuts are a construction diagram on a replica. Neither the panel
outlines nor the worker poses should be read as records of the original lifts.
Keep the four corner cuts and depth limit in replica coordinates if adjusting a bay.
Review the rig from the story camera and in Orbit view after any such change.

## Field notes · live studies

Study IDs below refer to the comparison plates and field research. The
prefix “study” distinguishes them from the project register above, where
some letters identify different sources.

- **Worked copper and crews.** Study [P8, NPS FAQ](https://www.nps.gov/stli/faqs.htm)
  supports brown copper at completion. The new-penny hue, reflectance,
  size and density of the overlapping blows in [the surface map](models/copper.js)
  are visual estimates. A one-metre patch records slopes so light travels
  across the hammered surface. Its finer marks average out at a distance.
  No original color reading survives in the photographs used here.
  Study [N36](https://images.nypl.org/index.php?id=1161036&t=g),
  [N41](https://images.nypl.org/index.php?id=1161041&t=g) and
  [N46](https://images.nypl.org/index.php?id=1161046&t=g) guide the
  adjacent workers, upper gallery, work clothes and stock. The faces,
  beards, caps, aprons and exact actions are illustrative.

- **Forming the hollow, 0–7 s.** P4 and the [Paris workshop plate,
  NYPL 1161048](https://images.nypl.org/index.php?id=1161048&t=g) guide the
  open timber templates. Study [N42](https://images.nypl.org/index.php?id=1161042&t=g)
  shows a lattice supporting plaster. N48 shows the separate forming
  operation shown here. The later album cannot date this bench to 1875.
  The early chapter introduces a process. A places the start of construction in France in 1876. The grip, steadying iron, profile,
  eight blows on one spot and exaggerated 95 mm change are illustrative.
  The assistant pressing a separate blank on the rear bench is also illustrative.
  [The model](models/atelier.js) blends two worked surfaces and their normals
  from the sound cue times. Compare 1.29, 4.89 and 5.64 s.
- **Exposition, 15–23 s.** Compare P3 with study N45, the [park view, NYPL
  1161045](https://images.nypl.org/index.php?id=1161045&t=g). The fair uses
  the replica through the draped shoulders, while the workshop retains the
  separate head. The cut at the raised arm, base proportions, doorway, visitor
  groups, curved edging, path and slatted bench are estimates. The three-quarter
  view at 22 s favors the near shoulder and the gap above the trees. The P3
  export camera aims to register crown, chin and plinth. Foreground depth and
  the bench position remain uncertain.
- **Paris yard, 23–43 s.** P1 and P2, also seen in the study N37 and N50
  [yard](https://images.nypl.org/index.php?id=1161037&t=g) and
  [scaffold](https://images.nypl.org/index.php?id=1161050&t=g) plates at
  NYPL, guide the offset working decks, upper braces and view between the sheds.
  Look for the detached pieces at 30 s. At 40 s the model is near completion.
  The open middle span, returns at the face, lean-to, workers and extent of
  staging still standing at that point are illustrative. The skids, timber
  truck, stacks and ladders suggest work around the sheds. Their locations
  and the poses of the small groups are interpretive. The earlier view at
  27.77 s supplies the desktop card. The detached head and arm disappear
  before the close view through the working decks. Study
  [N43](https://images.nypl.org/index.php?id=1161043&t=g) and
  [N47](https://images.nypl.org/index.php?id=1161047&t=g) inform the
  service lane and staggered sheds. N37 guides the projecting boom.
  At 40 s the whole elevation is visible. At 40.25–42.7 s a worker hauls
  a slung plank over a fixed sheave. That operation and late staging are
  inferred from earlier views. Two seconds move from the presentation
  chapter to the yard. July 4 now starts at 43 s. Packing still starts at
  48 s, and the historical milestones and total running time are unchanged.
- **Isère, 55–62 s.** [Sillages 51, pp. 16 and 23](https://www.academie-arts-sciences-mer.fr/sillages/Sillages51.pdf#page=16)
  describes a white repaint in 1884 retained for the voyage. The precise
  shade, trim and underwater finish are estimates. Both sizes hold the sailing view at 58 s.
  Story opens the hull and one case from 58.6 to 61 s. E and the unloading account on
  pp. 19–20 support a shipment in cases. The stowage, number visible,
  packing and shape of the copper inside are schematic.
- **Pedestal and leg, 70–78 and 91.3–95 s.** H gives the two levels above
  the foundation. C and Ananta Patel’s [2011 HAER section, sheet 30](https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1251/sheet/00035a.tif)
  inform the granite facing, concrete mass and central opening. Both levels
  appear together with their full masonry backing for comparison, ahead
  of the last stone. The illustrative stepped cut beneath the exposed
  girder ends continues into the adjoining wall. Study map39 guides the void and profile. Study ins11,
  Jet Lowe’s [October 1984 anchorage photograph](https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1251/photos/120345pu.tif),
  shows a built-up connection. These later records do not date individual
  fittings to 1886. Beam sections, bracing, working platform and a worker
  turning a wrench on the lower leg illustrate the assembly principle.
  The deck sits below the first return. At 93.3 s the camera cuts back to
  the full tower with the worker still at its foot.
- **Outer ironwork, 85–103 s.** Study [E, 1881 framework elevations](https://tile.loc.gov/storage-services/master/pnp/cph/3g10000/3g14000/3g14900/3g14967u.tif)
  shows different profiles along the two axes. The [2011 HAER section,
  study map56](https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1251/sheet/00037a.tif)
  and ins51 below help separate the central legs from the wider bracing.
  The four sets of outriggers use different reaches and diagonal knees.
  Their lengths and the taper under the neck follow the replica envelope. The design
  elevations cannot establish every as-built attachment.
- **Summer lifts, 103–122 s.** A and G constrain the broad sequence. Five
  illustrative bays hold the surrounding copper fixed during each approach.
  At 107.15 s the first panel reaches its opening. The seam darkens at empty
  holes and heads fill in before release begins at 107.55 s. The cut at 108 s
  skips intervening work. The second opening stays visible at 112 s,
  seats at 112.475 s and releases from 112.75 s. The block eases down
  and the bridle sags while the visible fasteners take the load. The last summer view
  uses staggered patch boundaries around the next opening instead of a
  horizontal cut across the tablet. The stage support, rope spreader, tag line, path, fastener order
  and abbreviated attachment time explain the action. No individual sheet
  schedule is known. The first shot begins with some copper already standing.
  Paris and the autumn assembly still compress work between featured panels.
- **Inside the robe, 116.55–118.2 s.** [The section](models/saddle.js) draws on
  study ins24, ins19 and ins51 in order, Jet Lowe’s February 1984 HAER
  views of the [robe armature](https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1251/photos/120354pu.tif),
  [short attachments behind the face](https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1251/photos/120371pu.tif)
  and [secondary frame](https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1251/photos/120357pu.tif)
  (Library of Congress, ny1251, later survey, TIFF links). Together they
  inform a schematic connection. The fold, bent tie, saddle, heads, colors
  and enlarged clearance combine details from different locations. They cannot
  establish the joint at this opening in 1886. Story cuts back outside for
  seating and release. The schematic occupies the whole screen. The
  exterior holds the same camera, sheet and rig for 0.24 s on each side
  of the cut. The enlarged connection combines details from several plates.
  Orbit and Cutaway retain the surrounding structure and exterior captions.
- **Above the harbor, 122–131 s.** Study B, the [1886 reconstruction engraving,
  Library of Congress 99614141](https://tile.loc.gov/storage-services/master/pnp/cph/3a50000/3a53000/3a53300/3a53375u.tif),
  shows the arm advanced while the head remains open. It cannot establish
  a precise lift order. The contour cage, its spacing and the intermediate
  states of the replica are inferred. The crossed booms, lines and rounded
  head ribs interpret the engraving. The head remains open through this
  stage. At 125.65 s the camera looks across the inside of the actual
  robe at a worker dressing a dent. At 127.6 s the head, raised arm and ropes
  establish the position of [two finishers](models/finishing.js). At 128.4 s
  the camera closes in on their work outside the same fold. Study R, the unsigned “Bartholdi’s Liberty”
  in the [Buchanan Record, October 14, 1886, p. 4](https://www.buchananlibrary.org/files/51a4f508f/1886-10-14_BR.pdf#page=4),
  describes men suspended on ropes smoothing projections outside while
  others hammered out dents inside. The date belongs to the issue. It cannot
  fix a workday, the number or position of men, the design of a seat, the
  rubbing tools or rope routing. Those details are illustrative.
- **New York Harbor.** Study [T4, Sillages 51, p. 20](https://www.academie-arts-sciences-mer.fr/sillages/Sillages51.pdf#page=20)
  informs low cargo craft with spars. Study [S, pre42](https://tile.loc.gov/storage-services/master/pnp/cph/3b00000/3b08000/3b08400/3b08482u.tif)
  depicts the June 1885 escort. It informs congested traffic, flags and
  smoke, without identifying vessels present in October 1886. The later
  [site plan, study map30](https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1251/sheet/00006a.tif)
  places the fort toward one end of the island. Only this relationship
  carries over. Shore distances, low warehouses, wharves, distant spires,
  ships under sail, wakes and traffic patterns are illustrative. The
  horizon does not attempt a building-by-building survey of 1886.
- **Dedication, 146–156 s.** Story holds on the face through the flag drop.
  At 149.6 s it cuts to an illustrative harbor view. Study G4, the [presidential arrival
  and salute, Library of Congress ds.04491](https://tile.loc.gov/storage-services/master/pnp/ds/04400/04491u.tif),
  guides the paddle boxes, high funnels, flags and smoke obscuring the lower
  monument. The [item record](https://www.loc.gov/pictures/item/97502746/)
  dates the presidential arrival to October 28, 1886 and gives copyright 1887.
  The notice names H. O’Neil. No item-specific publication advisory found in the Library’s PPOC record. Link only. The vessels in [the model](models/reception.js) are
  unnamed composites. Their dimensions, motion, colors and smoke are estimates.

The local Node checks sample tool contact and summer deck clearance at 60 Hz,
repeat lifts backwards and check the exterior pose across the section.
Projection checks cover both tools in portrait, panel gaps at 106, 112 and
121 s, the desktop cap and form, separation from the robe at 109 s, both
ends of the tie and torch clearance at 150 s. Reverse seeks exercise the
cargo opening, wrench and rope poses as well as the hoists. At 60 Hz the
checks compare the fitter’s articulated parts to the individual iron members.
Sight lines to the neck and head are sampled through the close shot.
Checks also cover plank travel, the ship silhouette and visible crew,
the inside hammer against the replica triangles, the two copper material
hooks, differing outrigger profiles, the full-screen study and the
autumn landmarks at phone width. The workshop checks sample shoulder strap fit
and shirt, apron and tool clearance
at 60 Hz. Tests intersect the pylon and contour bar ends with the
scanned robe at one-second intervals from 100 through 124 s. They also
check sight lines to the guide’s hands and contact at the rear bench.
Rendered review, device performance, refreshed chapter and fallback stills and
the P1–P3 exports remain pending. The browser checks below describe earlier builds.

## Reproduction and testing

Download the GLB from M. Run Blender in background mode from this folder.

```sh
blender --background --factory-startup --python models/prepare.py -- /path/to/6807cf4a3c8748aeb34acebd5debe649.glb
```

The script verifies the source checksum and bakes ambient occlusion. Binary
layout is a little-endian uint32 vertex count, float32 XYZA per vertex and
uint32 triangle indices. A stores occlusion. The runtime uses the shared Three.js,
clock, mixer, figure library, icons and existing shared bay textures.
The model loader checks integrity and length for the gzip or raw mesh.
The shared film pass adds contact shadows and depth-aware focus on WebGL2.

### Additional archive cameras

The [source register](research/README.md#additional-comparisons--december-13-2026)
records the acquisition, credit and rights decisions. These
[fits](cinematography/archive.js) are approximate. No part of the model was
relocated. Screen coordinates below run from the upper left of the full
Library service image. The horizon is estimated from the camera rise and
lens. The mount of the pedestal photograph gives no surveyed horizon.

| Link | Fit and limits |
| --- | --- |
| [P4 · 14915](http://127.0.0.1:8768/statue-of-liberty.html#archive=14915) | Process reference only. Paris workshop, 1881–83. The opening scene demonstrates repoussé with an invented bench and gesture. It does not document work in 1875. The story link goes to the sixth impact at 4.89 s. |
| [P5 · 3a53267](http://127.0.0.1:8768/statue-of-liberty.html#archive=3a53267) | The gallery extends from about 42% to 62% across at 39% height. The photographed handle ends about 68% down, the replica near 66%. The closer model view loses the stand. The replica omits the pair at the railing and changes the arm, fingers, gallery, flame and fairgrounds. The divider opens at 68% with the complete left view available in one step. |
| [P6 · 12641](http://127.0.0.1:8768/statue-of-liberty.html#archive=12641) | The photograph dates to May 16, 1886. The model shows a spring construction stage at 85 s. Follow the corner from the visible footing above the fort wall (51%, 69%) to cornice (50%, 22%). The openings, foreground and roof perspective differ. The photograph cannot authenticate the hidden girders, last stone operation or first lift. |

For the two additional fixed renders, run from the repository root with
Playwright Chromium installed (`node --run setup:browser` if needed).

```sh
node --run build && node projects/statue-of-liberty/research/render-views.mjs && node --run test
```

The exporter runs the existing `tests/liberty-frames.html` harness against
the local build. It saves only
`view3a53267.webp` (1024 × 1280) and `view12641.webp` (760 × 1024) to
`public/statue-of-liberty/` and records the checksums in `research/views.sha256`.
Keep that file with the renders. Tests require both checksums. Review the three links live and with WebGL disabled. Verify P4 has no divider. To refresh
all frames manually, serve the harness at the build root and save its
rendered links. The shots estimate perspective from a replica.
They do not register every edge. The right side of the Paris yard and people
in the exhibition foreground are particularly uncertain.

Run `node --run test` from the root. Copy `tests/liberty.html` into a local
preview build and open it for the browser walkthrough. Rebuild before release.

## Creative reviews and retrospective

- Concept review used P1 to choose the two assemblies as the central contrast.
- The first camera comparison was blocked by a building. Leaving the near side
  of the yard open and cropping the model to portrait orientation exposed the
  scaffold clearly. Differences in staging height and the crown remain visible.
- The desktop and mobile review used Chrome at 1280 × 800 and 390 × 844.
  WebGL-off playback uses chapter stills with camera and cutaway disabled.
  No external historical review or physical phone testing has been performed.
- A missing vector length call made instanced beams invisible even though the
  module loaded. The project now tests every construction matrix for finite values.
  Repeat that check on future instanced geometry.
- The earlier load was an independent curved sheet. It could never match the
  folds beneath it. The clamp vertices now come from the moving cut itself.
  The last fingers provide the clearest check. Review 134.0, 135.2 and 136.0 s,
  then rewind from 149.4 s. Chrome produced byte-identical WebP captures on both
  visits to 135.2 s. Cutaway at 114 s also reproduced after a reverse seek.
- On December 12, 2026, local QA covered the opening impacts at 1.29 and 4.89 s,
  the Paris yard at 24–30 s, the voyage at 55–61 s, the last stone at 78–85 s,
  both assemblies, and the flag at 147–149.4 s. P1–P3 were compared with the new
  archive renders. P3 still has less shoulder detail and a different foreground.
  P2 guides the workshop assembly, not the precise location of each head or hand.
- The Node checks sample both installation sequences at 60 Hz. They check cut
  area, clamp height, seating before release and reversible ship and lift poses.
  Chrome passed the player, bridge, Empire State, Liberty and WebGL-off Liberty
  walkthroughs. Pointer and touch drags landed at 96%, 3.5% and 50% on both
  sliders. Also checked wheel reversal, audio toggle, fullscreen, portrait,
  landscape and a 4× CPU slowdown. A local headless run reached the live title
  in about 1.7 s and measured about 60 animation callbacks per second over two
  seconds of the lift. This is a desktop sample, not a phone performance test.
- Refreshed 20 fallback stills, 19 chapter frames, three archive views and the
  Liberty homepage card, desktop and mobile posters and clips. The revised
  reconstruction is a local preview. No publication or push in this pass.
