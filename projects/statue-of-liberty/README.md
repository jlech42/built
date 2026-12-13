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

Sources reviewed December 12, 2026. Text is original. NPS and Foundation links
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
| P1 | [Pierre Petit, Paris assembly, Library of Congress, ds.14921](https://www.loc.gov/pictures/item/2020634765/) | 1881–83, public-domain historic photograph. Match lower robe, staging and exposed pylon |
| P2 | [Library of Congress, ds.14922](https://www.loc.gov/resource/ds.14922/) | 1881–83, public-domain workshop view. Detached head and torch positions estimated |
| P3 | [Library of Congress, ds.14924](https://www.loc.gov/pictures/item/97502744/) | 1878 head exhibit. No known publication restrictions |
| M | [gomeasure3d, Statue of Liberty 3D Scan, 2019](https://zenodo.org/records/10307962), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Replica mesh cropped, rotated, scaled, simplified, shaded, partitioned and rendered for this adaptation. Applies to copper.bin and its stills |

## Reconstruction decisions

| Period | Visible work | Basis and limits |
| --- | --- | --- |
| 1875–78 | Design study, torch arm, then head | A, B, E, P3. The white study previews the design. The exhibition displays and people indicate scale |
| 1881–84 | First fitting inside timber staging | A, P1, P2. Approximate camera, scaffold extent and intermediate lifts. The robe fills from below |
| July 1884–June 1885 | Presentation, disassembly, crates, Isère crossing | A, E. Ship and cargo are illustrative. Crate count on screen is representative |
| June 1885–April 1886 | Fort Wood and rising pedestal | C, D, G, H. Foundation work began in 1883. The timeline rejoins construction in progress at the shipment's arrival |
| Spring–October 1886 | Iron first, then copper, then dedication | A, B, F, G. The rig, bracing, stairs, connections and order of lifts are schematic. The weather and shoreline are illustrative |

The origin is the ground datum beneath the center of the pedestal. Positive Y
is vertical in metres. The New York figure starts at 46.94 m. The pedestal and
foundation together carry the torch to approximately 92.99 m. The Paris model
uses its own yard datum. Scale follows B. The scanned replica is a visual proxy,
especially at the crown, tablet and torch. It is not a survey of the 1886 statue.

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
- Local preview only. Publication remains open.
