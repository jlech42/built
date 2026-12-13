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
Open Archive to drag between each historical photograph and a render made with
its own camera. Arrow keys adjust the split. Home and End show either side.
The comparison images are fixed renders so the divider also works without WebGL.

## Evidence and credit

The [source register](research/README.md) and [catalogue](research/collection.mjs)
were reviewed December 13, 2026. Read [How to make a fold stand up](http://127.0.0.1:8768/statue-of-liberty-workshop.html)
and [Who paid for Liberty?](http://127.0.0.1:8768/statue-of-liberty-pedestal.html)
in the local build. The first follows the copper from bench to frame. The
second follows public appeals through the suffragists' protest and two Black
newspapers' different responses to the torch. Only P1–P3 link to the player.

Text is original. NPS and Foundation links
are research references. The three album photographs are local copies of
Library of Congress service JPEGs. The album was published in 1883. That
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
| P1 | [Pierre Petit, Paris assembly, Library of Congress, ds.14921](https://www.loc.gov/pictures/item/2020634765/) | 1881–83. Match lower robe, staging and exposed pylon. No known publication restrictions |
| P2 | [Albert Fernique, Library of Congress, ds.14922](https://www.loc.gov/resource/ds.14922/) | 1881–83. Detached head and torch positions estimated. No known publication restrictions |
| P3 | [Unidentified photographer, Library of Congress, ds.14924](https://www.loc.gov/pictures/item/97502744/) | 1878 head exhibit. No known publication restrictions |
| P4 | [Pierre Petit, workmen hammering copper, Library of Congress](https://www.loc.gov/pictures/item/97502750/) | 1881–83. Research reference for the technique. The opening is a demonstration set within the design chapter. The later photograph cannot establish the shop layout in 1875 |
| I | [Académie des Arts et Sciences de la Mer, Sillages 51, p. 23](https://www.academie-arts-sciences-mer.fr/sillages/Sillages51.pdf#page=23) | Research reference for steam power and the three-masted barque rig. Hull lines, sails carried, wakes and weather are illustrative |
| M | [gomeasure3d, Statue of Liberty 3D Scan, 2019](https://zenodo.org/records/10307962), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Replica mesh cropped, rotated, scaled, simplified, shaded, partitioned and rendered for this adaptation. Applies to copper.bin and its stills |

## Reconstruction decisions

| Period | Visible work | Basis and limits |
| --- | --- | --- |
| 1875–78 | Repoussé demonstration, torch arm, then head | A, B, E, P3, P4. The workbench introduces the thin skin. The exhibition displays and people indicate scale |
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
| [Finish](models/finish.js) | Surface weathering, rain, the October 20 canvas and the separate October 28 tricolor. A and G document the two coverings. Their exact exchange is unknown |

The visible cuts are a construction diagram on a replica. Neither the panel
outlines nor the worker poses should be read as records of the original lifts.
Keep the four corner cuts and depth limit in replica coordinates if adjusting a bay.
Review the rig from the story camera and in Orbit view after any such change.

## Reproduction and testing

Download the GLB from M. Run Blender in background mode from this folder.

```sh
blender --background --factory-startup --python models/prepare.py -- /path/to/6807cf4a3c8748aeb34acebd5debe649.glb
```

The script verifies the source checksum and bakes ambient occlusion. Binary
layout is a little-endian uint32 vertex count, float32 XYZA per vertex and
uint32 triangle indices. A stores occlusion. The runtime uses the shared Three.js,
clock, mixer, figure library, icons and the existing sky panorama at bay/clouds.jpg.
The shared film pass adds contact shadows and depth-aware focus on WebGL2.
To regenerate WebP stills, copy tests/liberty-frames.html to a temporary local
build root and open it over HTTP. Save the rendered image links under
public/statue-of-liberty. The three camera fits in cinematography/archive.js
target the original image dimensions, independent of viewport and pixel ratio.
Check the scaffold corners, crane tip, chin and crown against the photographs
after camera or geometry changes. The shots estimate perspective from a replica.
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
