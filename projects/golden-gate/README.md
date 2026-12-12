# Golden Gate Bridge

The timeline spans January 1933 through May 1937. The local origin is the
San Francisco pier. Positive X runs south, positive Z toward the Pacific.
The model uses metres. Keep the conversion from survey feet in
[the survey](research/survey.js).

## Follow one decision

The [historical notes](research/history.js) record conflicting November 18,
19 and 20 dates for the 1936 midspan connection. The experience uses November
18 and discloses the disagreement. Keep that uncertainty if editing the
caption. The [timeline](construction/timeline.js) uses fractional months from
January 1933. The [span model](construction/span.js) closes the gap at 46.57.
The [regression test](../../tests/golden-gate.mjs) checks that the arms
are still separate at 46.3667 and meet at 46.57.

Use the November 12 photograph (archive ID 4) to inspect the earlier gap.
Compare its [estimated camera](cinematography/cameras.js) with the original
[print](references/public/archive4.jpg). The photograph constrains the
geometry before closure. It cannot settle the exact date of closure.

## Editing map

- **Research** holds the chapter text, source links, historic photos' metadata and survey measurements. The original media lives under references/public.
- **Models** assembles parts and renders the bay, including a software fallback. Terrain data and textures live under materials/public.
- **Construction** owns the sequence, including staging, derricks, roads and opening traffic. Specific loads and lift speeds are illustrative.
- **Cinematography** separates matched photographic views from directed timeline shots.
- **Interface** connects the clock, chapters, archive, measurements and sound. The page and styles live under public.

## The lift · spring 1935

**How do you set a 45-foot steel section on another one high above the strait?**
This companion to *Raising the towers* follows one pick at the San Francisco
tower. Open Chapters in the original player, or use these links after
`node --run start`.

- [Play the study](http://127.0.0.1:8768/lift.html) · [Concept frames](http://127.0.0.1:8768/lift.html#concepts) · [Field notes](http://127.0.0.1:8768/lift.html#notes)
- Pause at [the mast](http://127.0.0.1:8768/lift.html?at=17&view=6),
  [the receiving crew](http://127.0.0.1:8768/lift.html?at=20&view=1)
  or [the joint](http://127.0.0.1:8768/lift.html?at=34&view=4).
  Scroll or drag in either direction. The directed camera visits six positions.
  Picking any of them holds that view throughout the sequence.

### Evidence and interpretation

Reviewed on December 12, 2026. The five illustrations in
[the gallery](lift/gallery.js) are AI-generated studies. Only the gallery uses
them. The film, opening stills and the interactive view all use the same 3D
geometry. The study reuses the bridge project’s survey, landscape data, textures
and ferry. Its audio is synthesized.

| Source | How it constrained the work |
| --- | --- |
| [Bridge District chronology](https://www.goldengate.org/bridge/history-research/moments-events/key-dates/) | The San Francisco pier was ready January 8, 1935. The tower was complete June 24. No crossing cable appears in this spring scene. |
| [Western Construction News, July 1935, pp. 181–183](https://www.usmodernist.org/WCN/WCN-1935-07.pdf#page=42) | The section drawing and erection photographs inform the open cells, steps in the tower, temporary platform and landing. The drawing describes 3½-foot cells. A large shop unit used two by three cells and 126-inch plates. |
| [Erection account and photograph, p. 184](https://www.usmodernist.org/WCN/WCN-1935-07.pdf#page=44) | The 28 × 79 × 33-foot traveler carried two 85-ton derricks with 90-foot booms. A typical climb was 35 feet. The text also gives an 8 × 12-foot handling size. For the walls we use the explicit six-cell arrangement, 7 × 10½ feet before projecting steelwork. The section length is 45 feet. |
| [Signals and riveting, p. 185](https://www.usmodernist.org/WCN/WCN-1935-07.pdf#page=45) | Each mast carried a signalman. Electric lights relayed instructions to the operator below. The ironworker on the timber staging belongs to the receiving crew. The arrangement of the controls and the gestures are inferred. |
| [Archive records](research/history.js) 1, 3 and 4 | Fort Point, the May 1936 aerial and the November gap inform the other three concepts. See each illustration’s source link for the specific holding. The early trestle date is approximate. |

The engineering scan was consulted for research and is linked only. No new
reproduction rights for the scan are assumed. The column-top photograph on
p. 183 depicts a saddle casting. It cannot establish a camera position for
this column lift. The exterior on p. 184 supports a comparison of the traveler
and paired derricks. It does not locate this particular load or worker. A
registered photo overlay here would imply a match the sources cannot support.

The worker-level concept shortened the piece to fit its hook and foot in the
same view. Restoring the reported length made the whole section too tall for
that framing. The view from below shows its size against the crew. The cut
to the joint then shows twelve holes coming into register. The model stops
before bolting, releasing the slings or riveting. The seat elevation of 134.5 m,
partial courses, plates, mast details, rigging, ship motion, light and weather
are illustrative. This is one representative lift with compressed timing.
The published heavy hoisting rate was about 30 feet per minute.

### Editing and verification

[Motion](lift/motion.js) uses metres with local +X east, +Y up and +Z south.
The origin is the landing, which differs from the main timeline origin.
The [steelwork](lift/steel.js), [crew](lift/crew.js), [bay](lift/bay.js)
and [cameras](lift/motion.js) evaluate the same time. A fixed-length boom
brings the load in as the hoist lines change length. Sway settles before the
descent. The clock covers 12 seconds of hoisting, 14 drawing in, 10 lowering
and a 2-second hold. Keep camera cuts and section timings separate.

Run `node --run test` and the [browser walkthrough](../../tests/browser.html).
[The lift regression tests](../../tests/golden-gate-lift.mjs) check the boom,
clearance over the standing steel, hole alignment, shoe support, handrail
contact, camera framing and reversibility of the scene transforms. The first
blocking pass clipped an installed course. Raising the traveler by a typical
step cleared it. Extending the boards brought both boots onto the staging.
Solving the shoulder and elbow from a fixed wrist stopped the glove from
moving through the rail.

To regenerate the two posters and the 720p fallback, serve a fresh build and
run the optional [exporter](lift/export.mjs) from the repo root in another
terminal. It uses Chrome, the Playwright Node package and an FFmpeg build with
H.264 and AAC. Those tools are only for exporting. Set `PORT` for an alternate
local server or `FFMPEG` for a specific executable. An optional output path
also creates a 1080p review copy outside the site.

```sh
node projects/golden-gate/lift/export.mjs /tmp/The-Lift-1935.mp4
node --run test
```

### Review status · December 12, 2026

The study passed local checks alongside the original bridge timeline and in an
isolated build of the Golden Gate changes. Specialist review and creative sign-off
remain open. GitHub and ChatGPT Sites have separate release histories.

- Chrome 159 on an Apple M4 Pro at 1440 × 900 completed the 38-second run at
  about 59 fps. A short sample of the existing tower chapter averaged 60 fps.
  Local loads of the study took roughly 0.4–0.5 s in successful clean runs.
  A transient local connection reset cleared on retry. The study made no
  missing asset requests. The original timeline still requests a default favicon.
- A forward and reverse render produced identical pixels at 21 and 36 seconds.
  Checked all camera modes, wheel, keyboard, touch emulation, replay, fullscreen,
  sound, source navigation, gallery, deep links and return to the bridge.
  Inspected 390 × 844, 320 × 568 and rotated layouts. Physical phones and
  Safari remain unverified.
- Tested 4× CPU throttling and loss of WebGL during playback. The recorded
  view restored the same time and accepted a backward seek. Without WebGL the
  film has a single directed view. It loads as a blob so preview servers
  without byte-range support still allow scrubbing. The 3D player skips the
  film download on supported devices.

## Retrospective

- Seven views have estimated camera matches. Archive ID 1 remains a standalone
  image because its date and viewpoint are less certain. Keep this option for
  future projects when the evidence cannot support a convincing match.
- The split between pedestrian geometry and the opening-day parade let us
  reuse the models while keeping route and timing specific to this crossing.
  See [people.js](../../library/workers/people.js) and [crowd.js](construction/crowd.js).
- [Model checks](../../tests/golden-gate.mjs) replay each sampled motion in
  reverse. Reuse that check for lifting and temporary supports on the next site.
- The collection still treats its first card as the only live project. When
  the second reconstruction is ready, drive availability from project URLs and
  test each entry point. The skill flags this at the final review.
