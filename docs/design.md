# From reconstruction to evidence

Visitors come to watch construction unfold in 3D. They can pause to check a detail against the archive or explore the records and essays independently. A scene may draw on several records. A record needs no scene.

## Ownership

| Owner | Responsibility |
| --- | --- |
| [Research catalogue](../projects/golden-gate/research/collection.mjs) | Export `collection` from `projects/<slug>/research/collection.mjs` with `id` equal to the slug. Maintain permanent IDs, descriptions, rights decisions, relationships and essays. Each essay has a slug, introduction, cover record and ordered sections pairing a record ID with a heading and interpretation. |
| [Archive builder](../website/archive.mjs) | Resolve `plate` against local `interface/archive.js` items and `scene` against optional `cinematography/moments.js` keys, validate IDs and relationships, generate accessible HTML and link records back to essays. Build from local data without fetching originals. |
| [Static build](../scripts/build.mjs) | Discover collections, expand `<!-- built:records -->` per player and publish one catalogue with record and story pages alongside existing project pages with shared metadata and branding. The full catalogue works without JavaScript or WebGL. The [filter](../website/public/archive-filter.js) keeps search and format in the URL. |
| [Player](../engine/interface/player.js) | Own position, playback and navigation. [Exhibits](../engine/interface/exhibits.js) handle reading. The [gallery](../engine/archive/gallery.js) handles originals, zoom and comparison. |
| Projects | Map the [shared clock](rendering.md#shared-modules) to local dates and define physical state, direction, archive views, sound and fallback. Golden Gate uses fractional months from January 1933, Empire State days from March 17, 1930 and Liberty fractional years. |

## Published record fields

Address a record by project slug and local ID. Keep its URL through title changes and preserve redirects after consolidation.

| Field | Meaning |
| --- | --- |
| `id` | Permanent local slug, never recycled. |
| `title`, `type`, `text`, `note` | Editorial title, format, original description and limitations, including conflicting dates. |
| `date`, `precision` | Display label and supported granularity. Specify whether it dates the subject, exposure, proposal, publication or recollection. |
| `creator`, `holder`, `locator`, `url`, `context` | Authorship, custodian, catalogue title or identifier and page, original link and optional corroborating account. Name a separate host in the locator. |
| `reviewed`, `rights`, `image`, `video` | Edition review date, reproduction basis and approved public copies. Omit media for link-only records. Keep acquisition history in the [source register](production.md#source-register). |
| `related` | Selected local record IDs. Distinguish similar exposures and editions. |
| `plate`, `scene` | Optional player exhibit ID and shot key. A matched view can have a different date. |

## Evidence

Classify each claim separately. A floor count and a staged lift in the same frame can have different support.

- **Documented** — Cite the page, plate or frame establishing the fact.
- **Inferred** — Cite observations, give the interval and explain the reasoning.
- **Illustrative** — Identify staged details such as gestures, weather or motion.
- **Unknown** — State the gap when it matters. Omit unsupported dates and identities.

## Returning to a scene

A paused scene should offer one specific question and answer it with a source. For example, “How did the derricks climb with the tower?” The first shipped step is the “The record behind this scene” link in Field notes.

Reading or comparing pauses playback. Closing a record never seeks. Only an explicit action such as **View in story** jumps to an exhibit’s date. Keep `?scene=lift`, `#t=96.8` and `#archive=14921` working on their existing pages. Correcting an article must never silently retime a scene.

Distinguish context from a matched view. Hiller’s 1934 Marin tower photograph gives context for the spring 1935 lift. It cannot date that lift. Explain what aligns in a comparison and preserve the original if the match fails.
