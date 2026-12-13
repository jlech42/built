# BUILT homepage

The collection and its dialogs live in `public/built.js`. The opening film and
the archive comparisons live in `public/home.js`. Only entries in `pages` are
playable. The remaining projects open previews. Keep the original contact-sheet
indices stable when changing the order of the collection.

## Refresh the visuals

The finished clips and stills under `public/reel/` go directly into the static
build. Regenerate them when the featured models, cameras or timelines change.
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
Use either flag on its own to export just one group.

- `--film` renders nine seconds at 24 frames per second per project and exports
  both wide and portrait copies with matching first-frame posters. The changes in
  time and camera angle in `shot()` are editorial choices. The clips have no audio.
- `--stills` exports three covers and the Golden Gate view for photograph 3
  using the existing calibrated camera. The other two comparisons use the stills
  shipped with those projects. For credits, see the linked original prints in
  the homepage archive and the research notes for each project.

Keep the portrait crop aligned with the CSS focus for each shot. Review both
orientations, switch films while paused, and compare the image pairs near both
edges of the divider. Repeat with reduced motion enabled. Run all three browser
walkthroughs in the [release guide](../docs/production.md#release) before shipping.
