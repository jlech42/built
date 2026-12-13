# Built by Humans roadmap

## Launch checklist

- [x] Resolve or replace the items marked for review in the [rights register](docs/rights.md).
- [x] Confirm licenses, review the history and check the repository's hosting configuration.
- [x] Verify the issue forms on the default branch, run the Tests workflow and review publishing access.
- [ ] Try the [contribution guide](CONTRIBUTING.md) with a first-time contributor.

## First contributions

Pick a question and [share a source](https://github.com/jlech42/builtbyhumans/issues/new?template=submit-research.yml).
Each row describes a useful result even if the question remains open.

| Project | Question | What to bring back |
| --- | --- | --- |
| [Golden Gate](projects/golden-gate/README.md) | Do November 18, 19 and 20 refer to different steps in closing the span? | A dated account, page number and the operation it describes |
| [Empire State](projects/empire-state/README.md) | Which floor can we identify in one of Lewis Hine's photographs? | A catalog reference and a visible landmark that supports or rules out a floor |
| [Liberty](projects/statue-of-liberty/README.md) | Where was the detached head in the Paris workshop? | A second view or plan and two features shared with photograph 14922 |
| [Shared player](docs/production.md#release) | Can you open an archive item and return to playback with only the keyboard? | Browser, keystrokes and where focus landed |

## Next

Add a contribution page and visible project credits to the collection.
Choose one community proposal for a pilot based on available evidence,
a team willing to work on it and a construction step visitors can explore
in both directions. Review the pilot before inviting more project teams.

## Backlog

Ideas we have scoped but not scheduled.

### Voiceover guide

An optional Guide button that reads a short line over each phase of a scene.
It is off by default, and the spoken line appears as the caption so nothing
depends on sound.

Pilot it on the [Golden Gate lift](projects/golden-gate/lift/motion.js): one
line each for Hoist, Draw in and Lower, and none on the seat, where the
landing sound carries the moment.

- Keep the script as text beside the scene and generate the recordings from
  it, so a correction is a text edit. Commit the generated files.
- Add a voice cue to the [soundtrack](engine/audio/soundtrack.js) with its own
  switch. Lower the other layers while a line plays and stay silent above 1×.
- Cut the voice on scrub, reverse, pause or an opened record. Each line plays
  once on forward play and fits inside its phase.
- Write a line only after the shot can be followed without it, and keep the
  uncertainty in the wording.
- Say plainly in the [audio register](library/audio/README.md) that the voice
  is synthetic. Oral histories stay real recordings.

Still open: which voice tool to use. Its terms must allow us to share the
recordings under our [license](docs/rights.md). Audition one hosted service
and one local model on the three lines before choosing.
