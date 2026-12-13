# BUILT homepage

The collection data, renderers and dialogs live in `public/built.js`. The build
runs this plain script without a DOM and inserts the output of `projectLists()` at the
`<!-- built:cards -->` and `<!-- built:planned -->` markers in `public/index.html`.
The browser keeps those lists and uses the same renderers for search.

The opening film and archive comparisons live in `public/home.js`. Only entries
in `pages` are playable. The rest appear as text in the development list and
search. Keep the original contact-sheet indices stable when changing the order
of the collection.

## Link previews and icons

Each page supplies its own title and description. During the build,
[`shared-head.mjs`](shared-head.mjs) adds the public URL, icons and social
tags. Set the origin there if the canonical domain changes.

Run `node website/render-share.mjs` with Chrome, Playwright and Sharp to
refresh the 1200 × 630 JPEGs and PNG icons from the existing stills, Instrument
Serif and the [arch](public/built-by-humans-mark.svg). Check the centered
square crop and the full image. The two Liberty exports carry the scan
credit in their JPEG metadata. Commit the outputs with any source changes.

## Refresh the visuals

The finished clips and stills under `public/reel/` go directly into the static
build. Regenerate them when the featured models, cameras or timelines change.
The [rendering guide](../docs/rendering.md#after-a-visual-change) lists the
other images and recordings that may need the same fix.
For a normal build or deployment, run `node --run test`.

The optional exporter uses a local installation of Chrome, the Node packages
`playwright` and `sharp`, and FFmpeg with the libx264 encoder. Run the following
from the repository root in separate terminals.

```sh
node --run start
```

```sh
node website/render-reel.mjs --stills --film
node --run test
```

Use the same `PORT` in both terminals if you change the default of 8768.
Set `FFMPEG` to the encoder path if it is outside the shell search path.
Use either flag on its own to export just one group. To refresh a single
project, append `--only=iron`, `--only=bridge` or `--only=copper`.

- `--film` renders nine silent seconds per project and exports wide and portrait
  copies with matching first-frame posters. Iron and Bridge run at 24 fps.
  Liberty runs at 60 fps. The [camera move](reel-shots.mjs) stays between the
  removal of the derrick and the arrival of the veil. Crossing either event
  during the orbit makes the hardware or cloth appear to jump.
- `--stills` exports three covers and the Golden Gate view for photograph 3
  using the existing calibrated camera. The other two comparisons use the stills
  shipped with those projects. For credits, see the linked original prints in
  the homepage archive and the research notes for each project.

The stills export also runs [reel-previews.mjs](reel-previews.mjs). Run
`node website/reel-previews.mjs` with Sharp to regenerate just the phone
covers and initial comparison from existing files. The Liberty card uses
the [workshop yard](../projects/statue-of-liberty/public/statue-of-liberty/still4.webp)
from the reconstruction, including the detached head and torch arm. Refresh
the small cover after exporting new Liberty stills. The original reel cover
remains the fallback and the illustration in the rendering guide. The two smaller comparison
images use the same full frame. The photograph is a resized copy of National
Archives NAID 7455640. See the [record](../projects/golden-gate/research/collection.mjs).
The detail on the gap record uses CSS to magnify the original photograph
(NH 51386). If the scan changes, check the position of both derricks again.

Keep the portrait crop aligned with the CSS focus for each shot. Review both
orientations, switch films while paused, and compare the image pairs near both
edges of the divider. Repeat with reduced motion enabled. Run the shared player
and all three project walkthroughs in the [release guide](../docs/production.md#release)
before shipping.

## Shareable timelapse

Run these commands from the repository root in separate terminals, with the
same `PORT` if you override 8768.

```sh
node --run start
node website/render-timelapse.mjs
```

Chrome and `playwright-core` capture the Golden Gate build and rewind. Swift
and macOS AVFoundation encode both 28-second, 30 fps MP4s in `social/`.
No FFmpeg or Sharp is needed. Add `--preview` for ten JPEGs per format
without running Swift. Use `--format=vertical` or `--format=wide` for one
view, `--out=DIR` to change folders, or `--software` for SwiftShader.
