# How BUILT renders a construction scene

At [96.8 seconds in Empire State](http://127.0.0.1:8768/empire-state.html#t=96.8),
two ironworkers guide a column into position. Pause there. Can you see daylight
under the steel? Which way can each hand slide? Rewind three seconds. Those
questions tell you where to put the camera, which details need geometry and
what to test.

| Approach · 93 s | Guiding · 96.8 s | Release · 99.94 s |
| --- | --- | --- |
| ![Workers reach as the column swings over the deck](figures/empire-approach.webp) | ![Gloves on the edge and face with a gap below the column](figures/empire-contact.webp) | ![Hands withdraw as the shoe seats on the deck](figures/empire-release.webp) |
| 770 mm above the splice | 368 mm above | Seated |

These are close views rendered from our model for this guide. The
[July record](../projects/empire-state/README.md#construction-sequence-and-decisions)
establishes the height of the steelwork. The individual lift, timing and poses
are illustrative. The measurements describe the model.

- [Build a shot](#build-a-shot) from a reference to the final frame.
- [Trace the July lift](#trace-the-july-lift) through the code and repeat the seek.
- [Find a shared module](#shared-modules) or [choose a project example](#project-techniques).
- [Check what needs to be re-rendered](#after-a-visual-change).

## Build a shot

1. **Find the physical change.** Start with a plan for dimensions and a dated
   photograph for what was present. Block out the permanent structure, access,
   rigging and one person in the same units. Give the load a single position
   throughout the lift. Hide its permanent copy until the moving one hands
   over. Scrub the untextured scene. A clear gap should close once and reopen
   on rewind.
2. **Fit the camera before dressing the set.** Pick fixed corners at different
   depths. Match horizon, viewpoint, field of view, then framing offset.
   Slide across the [June comparison](http://127.0.0.1:8768/empire-state.html#archive=june).
   If one roof aligns while a nearer roof slips, check camera position and
   parallax. If all points shift together, check the crop. Empire State's
   [photo cameras](../projects/empire-state/cinematography/photographs.js)
   have six tested landmarks with a tolerance of 2% of the relevant image
   axis. Record residual errors beside the source.
3. **Give the eye a path.** Establish the height and route, then let the
   camera settle while the load moves past a fixed edge. In the middle frame,
   the vertical rivet line shows the direction of travel and the base plate
   shows how far remains. Keep both in view with captions and controls open.
   Check portrait separately. Adjust the target and frame offset before
   pulling the lens back through nearby geometry.
4. **Spend detail where it casts a shadow.** Give a flange its thickness,
   a rivet its dome and a glove its fingers. Aim the palm at the actual
   contact plane. Solve back toward the elbow. Check the far hand from
   another angle. Use material variation for smaller marks such as scratches
   and grime. Keep grain at a consistent physical scale across pieces.
5. **Separate the work from the distance.** Let light rake across the joint
   so one face reads darker and the fasteners cast shadows. Keep distant
   buildings lower in contrast with haze. In [Empire State's renderer](../projects/empire-state/models/renderer.js)
   the same 2048 × 2048 shadow map covers 380 m across in wide views and
   146 m around the target in close views. The narrower coverage puts more
   shadow pixels on the joint. Check that the hoist's shadow still falls inside it.
6. **Set focus and review the finish.** Focus on the action. Check a
   thin cable against bright sky and a dark boot against the deck. The
   [optics pass](../engine/renderer/optics.js) uses depth to darken small
   creases and limit blur across edges. The film treatment adds local
   contrast, highlight glow, color separation, grain and a vignette.
   Keep archive comparisons in deep focus so distant edges stay measurable.

### Where the optics pass fits

This is the order for a simple perspective scene using the shared pass.
With the scene and renderer initialized, create `post` once. On each draw, set
the camera pose, lens, aspect and clipping planes, then finish any shadow or
reflection passes.

```js
import { optics } from './engine/renderer/optics.js' // relative to the repo root

const post = optics(renderer, { film: true })

function present(camera, subject, isSurvey) {
  camera.focus = camera.position.distanceTo(subject)
  camera.updateProjectionMatrix()
  post.capture(camera, isSurvey)
  renderer.render(scene, camera)
  post.show()
}
```

Here `subject` is a Three.js world-space point and the camera has no transformed
parent. `camera.focus` is a distance in scene units. Update it as the camera
tracks. `capture` binds a color and depth target with up to four samples.
`show` resolves the image to the screen. Passing `true` for `isSurvey` keeps
the deep-focus treatment. The [bay](../projects/golden-gate/models/bay.js)
also draws sky and water. The bridge's close tower lift has its own finish.

## Trace the July lift

Run `node --run start` at the repo root to use the local links above. Compare
[Story](http://127.0.0.1:8768/empire-state.html#t=96.8) and
[Floor guide](http://127.0.0.1:8768/empire-state.html#t=96.8&view=guide)
at the same instant. The address uses **screen seconds**. The player passes
a **fraction** `p` to the project. Construction runs on a **historical date** `t`.

1. [app.js](../projects/empire-state/interface/app.js) passes `p` to
   [timeAt](../projects/empire-state/construction/timeline.js). At 96.8 of
   198 seconds the result is day 131.68 from March 17, 1930. The trade
   schedules calculate steel, concrete and stone levels independently.
2. [frame.js](../projects/empire-state/construction/frame.js) defines the
   splice. [rigging.js](../projects/empire-state/construction/rigging.js)
   calculates the moving column and hook. [crew.js](../projects/empire-state/models/crew.js)
   uses that same pose to place the hands. See the [glove fix](../projects/empire-state/README.md#guiding-the-july-column)
   for the contact geometry and test limits.
3. [stage.js](../projects/empire-state/interface/stage.js) selects the live
   scene or fallback. For a live Story frame the [director](../projects/empire-state/cinematography/director.js)
   supplies the view. [world.js](../projects/empire-state/models/world.js)
   selects how many floors to show, rebuilds moving parts when the date or
   layer changes and sends them to the renderer.
4. The [sound cues](../projects/empire-state/interface/audio.js) use
   `clock.onScreen(day(726) + .84)` for the impact. At 98.4 seconds the gap
   closes and you hear the splice seat. Deriving both from the same landing
   date keeps them together when an earlier chapter changes length. Check
   that the impact plays on a normal pass and stays silent on a seek.

Run this check from the repo root without a browser. The final seek comes
from the opposite direction.

```sh
node --input-type=module <<'NODE'
import { clock, dateLabel, timeAt } from './projects/empire-state/construction/timeline.js'
import { lift } from './projects/empire-state/construction/rigging.js'
import { pick } from './projects/empire-state/construction/frame.js'

for (const seconds of [93, 96.8, 99.94, 96.8]) {
  const t = timeAt(seconds / clock.duration)
  const column = lift(t)
  console.log(seconds, dateLabel(t), (column.y - pick.y).toFixed(3))
}
NODE
```

All four samples should read July 26, 1930. The vertical offsets in metres
should be `0.770`, `0.368`, `0.000` and `0.368`. This checks the column origin
against the splice. The [mesh tests](../tests/empire-state.mjs) separately
check for hands passing through steel. To reproduce the tighter illustrations
above, draw those three times at 700 × 540 with `cameraFor(t, 700/540)` and
override `fx: 0.5`, `fy: 0.53` and `vertical: 22` in the pose before drawing.

## Shared modules

Start at the project's `interface/app.js`. It supplies the story duration,
chapters, views, labels, actions, scene and audio to the shared player.
`scene.prepare(repaint)` loads the model. A false `scene.ready` holds the
clock while the scene catches up. A false `scene.live` disables controls that
need live geometry. `describe(p, index, mode)` returns the text and action for
that frame. `scene.draw` receives the position, chapter, camera and playback
state. Compute every pose from that input so a seek works on the first draw.

| Source | What to change here |
| --- | --- |
| [clock.js](../engine/timeline/clock.js) | Bidirectional pacing. `createClock` takes increasing dates paired with seconds to the next date. Use positive durations and a final zero. `at(p)` returns a date, `pos(t)` a fraction and `onScreen(t)` seconds. Put the actual dates in the project. |
| [player.js](../engine/interface/player.js) | Playback loop, play, pause, seek, links and coordination of text, camera, scene and sound. |
| [input.js](../engine/interface/input.js) · [range.js](../engine/interface/range.js) | Wheel, keys and gestures. The range helper maps the full track for pointers and keeps the native input for keyboards. |
| [timeline.js](../engine/interface/timeline.js) | Chapter marks, dates, hover preview and exact chapter positions on the integer slider. Use a project's `fromTick` for additional exact cuts. |
| [views.js](../engine/interface/views.js) | Camera selection, orbit, layers, menus and playback speed. |
| [ui.js](../engine/interface/ui.js) · [icons.js](../engine/interface/icons.js) | Labels, time formatting, overlay bounds and SVG symbols. The [build](../scripts/build.mjs) inserts shared [player markup](../README.md#reconstruction-player) into each page. |
| [exhibits.js](../engine/interface/exhibits.js) | Chapter drawer, notes, project information and entry into the archive. |
| [gallery.js](../engine/archive/gallery.js) · [divider.js](../engine/archive/divider.js) | Align a print and a live or saved render, pan the pair, clip the overlay and expose the split percentage. Keep source data in the project. |
| [dolly.js](../engine/cameras/dolly.js) | `dolly` eases between arrays of camera values. `lookFrom` converts eye, aim, field of view and screen position to the bridge's shot format. |
| [three.js](../engine/renderer/three.js) · [optics.js](../engine/renderer/optics.js) | Vendored Three.js runtime and the shared image treatment. Tune lighting and materials in the project first. |
| [insert.js](../engine/renderer/insert.js) | Let a local scene borrow a renderer. `insert` restores the render target, clear color, alpha and automatic clearing. `recordedInsert` keeps the latest seek while video decoding is busy. |
| [mixer.js](../engine/audio/mixer.js) · [soundtrack.js](../engine/audio/soundtrack.js) | Web Audio routing, panning and samples. The soundtrack schedules beds and contacts in screen seconds, keeps recordings at natural pitch and suppresses impacts skipped by seeks. |

The [library](../library) holds assets and reusable geometry. [People](../library/workers/people.js)
and [vehicles](../library/vehicles/cars.js) supply shapes. Each site chooses
the period, wardrobe, routes and interactions. Keep [recording credits](../library/audio/README.md)
with the audio and the cue sequence with the project.

## Project techniques

| Golden Gate Bridge | Empire State Building | Statue of Liberty |
| --- | --- | --- |
| ![A signalman on timber staging with a ferry far below](../website/public/reel/bridge-card.webp) | ![Open steel, bare floors and finished stone against hazy Midtown](../website/public/reel/iron-card.webp) | ![Small figures work above the copper face beside the torch](../website/public/reel/copper-card.webp) |
| Follow the signalman's arm to the suspended section. | Count the bands of work between the stone and the derricks. | Compare the workers on the platform with the hand holding the torch. |

### Golden Gate Bridge · large distances and a close lift

[The timeline](../projects/golden-gate/construction/timeline.js) counts
fractional months from January 1933. [model.js](../projects/golden-gate/models/model.js)
assembles parts and movers. [world.js](../projects/golden-gate/models/world.js)
groups similar pieces for drawing. [batches.js](../projects/golden-gate/models/batches.js)
keeps stationary instances together until a start or end date is crossed in
either direction. Moving and distance-limited pieces update separately. Reuse
that pattern for thousands of repeated parts. Keep the [span sequence](../projects/golden-gate/construction/span.js)
and the [bay environment](../projects/golden-gate/models/bay.js) local.

In [the tower lift](http://127.0.0.1:8768/golden-gate.html?scene=lift),
`liftTime(t)` turns a short interval into 38 seconds of local action.
[Motion](../projects/golden-gate/lift/motion.js) drives the [close scene](../projects/golden-gate/lift/render.js),
[steel](../projects/golden-gate/lift/steel.js) and [crew](../projects/golden-gate/lift/crew.js).
The close scene borrows the canvas in Story view. Other cameras and photo
matches stay in the main world. Compare both ends of the insert to the wide
shot. Keep a single clock even when the foreground needs its own renderer.

Look at the light along the plates in the first image. The lift shader samples
steel at different scales for stains, chips and vertical streaks. It uses the
distance to a plate edge to place wear. A warm sun, sky bounce and fill keep
the worker's shaded side readable. The [lift background](../projects/golden-gate/lift/bay.js)
gets its own depth and haze so the ferry can recede while the glove stays sharp.
For a change to the main bridge view, start with [shot timings](../projects/golden-gate/cinematography/moments.js)
and [composition](../projects/golden-gate/cinematography/cinematography.js).

### Empire State Building · trades advancing at different rates

Use independent dated schedules when one trade trails another by a changing
number of floors. The tower draws ordered layers up to each trade's level.
[Batch](../projects/empire-state/models/kit.js) stores transforms, tint and
surface data for repeated geometry. [Lighting shaders](../projects/empire-state/materials/light.js)
shade the tower and [Midtown](../projects/empire-state/models/midtown.js).
The [floor guide](../projects/empire-state/cinematography/levels.js) and
[labels](../projects/empire-state/interface/annotations.js) project the same
dated state. Reuse the separation between standing and moving work. Keep
the Manhattan grid, specific lifts and camera fits here.

If details sharpen on pause, check `stage.js` before changing textures. It
starts with a 2.2 megapixel budget during motion and allows 3.4 megapixels
when paused, subject to display scale and viewport size. Slow frames reduce
the playback budget further. Judge the moving silhouette and paused details
separately on the same device.

### Statue of Liberty · installing a curved skin

[stage(p)](../projects/statue-of-liberty/construction/sequence.js) evaluates
the sequence in fractional years. [surface.js](../projects/statue-of-liberty/models/surface.js)
computes smooth normals before grouping triangles of the replica scan into
patches. The shader reveals patches in order and can open a cutaway.
This preserves the silhouette as the skin goes on. The patches illustrate
assembly order. Historical seam locations require separate evidence.
[world.js](../projects/statue-of-liberty/models/world.js) handles scene and
camera, [finish.js](../projects/statue-of-liberty/models/finish.js) handles
weather, rigging and the veil, and [archive.js](../projects/statue-of-liberty/cinematography/archive.js)
holds the matched views.

The sky also provides reflections. A rim light separates the raised arm
from the sky. Follow a highlight across the folds as the camera orbits.
The shader places grain and seams in local coordinates so the marks stay
on the copper as the reflection moves.

### What happens without WebGL2

Check the same moment with the live renderer disabled. Golden Gate draws a
[simpler bridge](../projects/golden-gate/models/software.js) and plays a
recording for the lift. [Empire State](../projects/empire-state/interface/stage.js)
seeks a muted film and can fall back to chapter stills. [Liberty](../projects/statue-of-liberty/interface/app.js)
uses a title still and one still per chapter. A saved frame cannot respond
to orbit or cutaway controls. Check that those controls disappear and that
captions, chapter jumps and the archive still work.

## After a visual change

Run `node --run test` and use `node --run start` to serve a fresh build.
A rebuild copies existing media. Check which saved images or movies include
the changed shot before running the optional exporters.

| What looks stale | Where to refresh it |
| --- | --- |
| Chapter drawer | [Chapter frames](../README.md#reconstruction-player) for Golden Gate and Liberty. Use the Empire State exporter for its chapters. |
| Empire State stills, photo matches or fallback film | [Rendering and verification](../projects/empire-state/README.md#rendering-and-verification). `--stills` covers chapter and comparison images. `--movie` covers the seekable recording. |
| Golden Gate lift recording and posters | [Lift exporter](../projects/golden-gate/lift/export.mjs) and [field notes](../projects/golden-gate/README.md). Also inspect the [software view](../projects/golden-gate/models/software.js). |
| Liberty stills and comparisons | Copy [Liberty frames](../tests/liberty-frames.html) to a temporary build. Open it locally and save the affected `still*.webp` and `view*.webp` images under [Liberty's public assets](../projects/statue-of-liberty/public/statue-of-liberty/). |
| Homepage film, posters, covers or comparison | [Homepage export instructions](../website/README.md#refresh-the-visuals). [Shot definitions](../website/reel-shots.mjs) use bridge months and playback seconds for the other two. The homepage plays saved clips. |

For example, a glove change affects the July chapter thumbnail, Empire State
fallback and homepage ironworker film. With the exporter prerequisites and
server in place, regenerate the Empire State stills and movie, then run
`node website/render-reel.mjs --film --only=iron`. Review both crops and the
first-frame posters. Rebuild before the [release checks](production.md#release).
If the documentation frames changed, refresh them separately using the pose
above. The site build excludes `docs/`.
