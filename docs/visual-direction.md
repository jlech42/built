# Directing a reconstruction

**What becomes possible when this piece is in place?** Write a one-sentence
answer, then choose views that let visitors discover it. For the Golden Gate
floor, the viewer needs to see a beam's weight leave the hoist and reach the
cables. The bridge's silhouette tells only part of that story.

## Compose around the work

1. **Find the obstacle.** Start far enough back to see what cannot yet be
   crossed, occupied or supported. Keep a landmark that will survive the cut.
2. **Show the temporary structure.** Follow the route a crew, tool or load
   actually takes. Show what supports it while the permanent structure is open.
3. **Come close at the handoff.** Keep the old and new supports in frame.
   At a useful pause, a visitor should be able to point to the contact surface.
   Use a figure, recognizable tool or dimension to make the scale clear.
4. **Reveal the consequence.** Return to a wider view with the new load in
   place. Let the visitor compare it with the earlier view by scrubbing.

A single moving view may do several of these jobs. A cut earns its place when
it reveals something a wider shot cannot. Leave room for text and the time
control. Recompose for portrait by checking the actual sight line on the phone.
Backing the camera away can move it through a wall or behind another beam.

## Connect detail to evidence

- Pin a dated image to fixed landmarks first. Compare originals beside the
  render and with a moving divider. Vary the camera before changing measured
  geometry. Record which edges remain uncertain. Keep a photograph on its own
  if a defensible match is out of reach.
- Model the things that cast the important shadows. Let light change across
  a corner, a tool and the hands holding it. Use surface wear at the scale of
  the material. Test how the foreground reads against haze, water or the city.
- Choose period silhouettes, work clothes and ways of moving from photographs
  or footage. Document illustrative actions, exact positions and any compressed
  processes. Keep concept art and archival records clearly distinguished.

## Check physical contact

Pause while the load is still moving. Name what should touch and what should
stay clear. For the [July column](rendering.md), palms slide on the steel
while thumbs clear the rivets. A dark shadow can hide either a gap or an
intersection. Check the silhouette from the side as well as the story camera.

1. Define the contact surface in the moving part's coordinates. Include the
   thickness of gloves, boot soles and tools when placing joints.
2. Separate reaching, holding and releasing. Allow sliding along the surface
   where the work calls for it. Check that elbows bend and feet stay planted.
3. Sample the transformed geometry through the whole interval. Check for
   penetration throughout and for a small enough gap during the hold. Repeat
   after a backward seek. Save the three review frames and the regression test.

The [Empire State field note](../projects/empire-state/README.md#guiding-the-july-column)
shows how the flange dimensions set the targets. For a fixed rail, see the
[Golden Gate lift tests](../tests/golden-gate-lift.mjs).

## Keep one playhead

Give the handoff a date interval. Extend its screen time with the
[shared clock](../engine/timeline/clock.js). Evaluate both geometry and camera
from that interval, including when moving backward. Keep captions, dimensions,
audio and shot links on the same clock. Preserve frame-by-frame position when
switching between a close-up and a fixed overview.

The [Golden Gate example](../projects/golden-gate/README.md) uses
[lookFrom](../engine/cameras/dolly.js) for camera placement and
[optics](../engine/renderer/optics.js) for an optional film treatment. A
[local scene](../engine/renderer/insert.js) can borrow the main canvas for fine
work at a different scale. Most shots can use the original world directly.

## Check the cut in both directions

Capture before, during and after. Approach the same date from both directions,
switch views, open and close a comparison, then repeat at a narrow width. Check
pixel equality on a single device when the scene is deterministic. Time the first
visit to a demanding shot separately from steady playback. Drag near both ends of
each control with a real mouse or emulated touch events. Changing the input value
in a script skips native thumb handling. Record hardware and outstanding device
checks with the [release results](production.md#release).
