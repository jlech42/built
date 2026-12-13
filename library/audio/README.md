# Sound for the reconstructions

Use **M** or the speaker in the player. The three stories open muted. With sound
enabled, a pause, seek or open panel fades out the work. The new scene starts
with the right ambience when playback resumes. A strike only plays on a forward
crossing. The hammering thins out at higher speeds to leave room between blows.

| Story | Listen for | Cues |
| --- | --- | --- |
| Golden Gate | The water below the hoist, the shuttle passing across the catwalk, the air hammer cutting out as the gold breaks. Only wind and surf accompany the two accounts of deaths. | [Bridge](../../projects/golden-gate/interface/sound.js) and [lift](../../projects/golden-gate/lift/sound.js) |
| Liberty | The workshop gives way to a creaking hull. Coins hit mortar before the last granite block settles. The canvas falls away into rain and whistles. | [Statue](../../projects/statue-of-liberty/interface/audio.js) |
| Empire State | Street noise recedes with height. Listen for the difference between the basement grillage, a column splice and a beam landing on timber. | [Tower](../../projects/empire-state/interface/audio.js) |

The [mixer](../../engine/audio/soundtrack.js) uses story seconds from the project
clocks. `layer` defines a loop with gain changes, `bed` a loop with fades and
`cue` a single event. Use `close` for sounds that recede in a wider view.
`length` caps a burst in story seconds. `gap` leaves real seconds between
repeated strokes. Only enable it for sounds that can skip a stroke.

The player loads local MP3 files up to 15 story seconds ahead. A late loop joins
at the current offset. A late impact waits for a new crossing. Failed downloads
can retry the next time sound is enabled. The Golden Gate
lift film has its own stereo mix from the same cues and uses the embedded track
when WebGL is unavailable. The silent archival footage stays silent.

## Recording register

The [public credits](public/sound-credits.html) link to the 39 Freesound entries
and name their contributors. Codex checked the individual CC0 1.0 declarations
on December 12, 2026. These mixes interpret the work. They cannot establish
what was heard at a particular site or date.

The table maps the files in [public/audio](public/audio) to Freesound IDs.
We trimmed, filtered and retuned excerpts, crossfaded the ends of loops, and
layered recordings and synthesized resonances for impacts. The motor, wire and
piston loops are synthesized. The mixer generates the wind from seeded noise.
The site makes no runtime requests to Freesound.

| Clip | Source IDs |
| --- | --- |
| `applause` | 459162, 480684 |
| `bell` | 353233 |
| `breakers` | 789510 |
| `chain` | 832096 |
| `chisel` | 675978 |
| `clamp` | 424943 |
| `cloth` | 448975 |
| `copper` | 182821, 481828 |
| `crowd` | 459162 |
| `drill` | 479555 |
| `engine` | 481719 |
| `fog` | 507472 |
| `forge`, `shop` | 137836 |
| `grillage` | 675741, 424943, 182821, 668993 |
| `gulls` | 537854 |
| `harbor` | 254130 |
| `hull` | 675785 |
| `iron` | 668993, 182821 |
| `land` | 424943, 482760, 668993, 182821 |
| `line` | 500143 |
| `links` | 797655 |
| `mallets` | 650696 |
| `passing`, `traffic` | 479574 |
| `pile` | 222037 |
| `pit` | 438161 |
| `platform` | 481828, 424943, 182821, 675785 |
| `propeller` | 437863 |
| `rail` | 480826 |
| `rain` | 79866 |
| `ratchet` | 395042 |
| `riveter` | 675982 |
| `scatter` | 184372 |
| `splice` | 424943, 182821, 797655 |
| `steps` | 480669 |
| `stone` | 675741 |
| `strain` | 675486 |
| `tackle` | 438350 |
| `valve` | 675308 |
| `wash` | 457956 |
| `whistle` | 840325 |
| `wood` | 481828 |
| `yard` | 221923 |

## Local review · December 12, 2026

Codex ran `node --run test`, including [sound tests](../../tests/audio.mjs),
and the three project walkthroughs and shared player checks in Chrome with
and without WebGL. In
Chrome and WebKit, desktop and emulated portrait and landscape phones passed
mute, pause, seek, replay, archive and contact checks. Chrome checks included
delayed and failed audio responses, simulated visibility changes, keyboard shortcuts,
fullscreen, touch drags on both sliders and the recorded lift. All three
stories played through at 4×, suspended audio at the end and replayed. With
3× CPU throttling on the local desktop, scene preparation took 1.69 s, 0.60 s
and 0.20 s respectively for the bridge, Liberty and Empire State. The player
held about 60 frames per second during the playback samples. Physical phone
hardware was not tested.

At 48 kHz in Chrome, the 1× stereo renders measured −24.4 LUFS for the bridge,
−23.9 for Liberty and −24.7 for Empire State. Each ran at 0.5×, 1×, 1.5×, 2× and
4× without clipping. Mix levels, distances and timing between documented events
remain artistic estimates. This review covers a local build only.
