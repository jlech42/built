# Shared player review · December 12, 2026

Codex tested the shared player locally before committing it. The three existing
project URLs, standalone lift study and collection links remain in place.
Public deployment and independent historical review were outside this check.

## Interaction decisions

Start with Play story, a duration and a dated timeline. Scroll, swipe vertically
or drag the timeline to inspect a date. Reading or comparing a print pauses
playback. Closing the panel leaves the visitor at the same date. View in story
explicitly jumps to the date of an exhibit.

| Project | Camera tools | Archive |
| --- | --- | --- |
| Golden Gate Bridge | Six fixed views and Dimensions | Photographs, a patent drawing and opening footage |
| Empire State Building | Floor guide, Whole building, Working floor and Steel frame | Photographs and plans |
| Statue of Liberty | Orbit view and a Cutaway during assembly | Three Paris photographs |

Sideways drags rotate the model in orbit views. The adjacent buttons turn, zoom
and reset the view. When a camera tool needs a live model, it disappears during
recorded playback or chapter stills. The archive keeps unmatched prints intact.

## Local checks

- `node --run test` and all four [browser walkthroughs](production.md#release)
  passed in Chrome with WebGL2 on and off and in macOS WebKit.
- Checked the layout at 40 viewport sizes. Tested mouse and emulated touch at
  3%, 97%, the center and both ends of the timeline and the comparison divider.
  Vertical drags on a phone photo scrolled the credits without moving the split.
- Played all 36 chapters through at 4× with sound enabled. Checked pause,
  replay, reverse seeks, keyboard focus, fullscreen, hidden controls, the camera
  tools, source links, archive zoom and the return to the collection.
- Visited every chapter’s field notes at four sizes and checked 720 frames for
  overlaps between the annotations and controls. Verified the position after
  returning from credits. Regenerated the 27 bridge and statue thumbnails and
  compared the files byte for byte.
- Delayed and blocked scene requests and simulated a WebGL interruption.
  The bridge held the date through recovery. The tower switched to its recording
  and the statue to stills. A missing live match left the original print visible.

## Timing samples

Chrome 159 on an Apple M4 Pro, 1440 × 900, loopback server, cache disabled.
Each value is the median of three runs in milliseconds. Ready measures the first
sized scene canvas after initialization. The baseline is a saved local build
from before the interface revision. Other project work was underway in the
checkout, so small differences cannot be attributed to the player alone.

| Story | Previous ready | Shared player ready | Shared player ready at 4× CPU slowdown |
| --- | ---: | ---: | ---: |
| Golden Gate Bridge | 533 | 550 | 1,643 |
| Empire State Building | 106 | 103 | 313 |
| Statue of Liberty | 343 | 296 | 844 |

Both builds averaged 60 fps in the 2.4-second samples near the middle of each
story at normal and throttled CPU speed. There were no missing requests in
those runs. Physical phone hardware, public network timing and production
hosting remain unverified.
