# The historical record

The durable identity of an item is its project slug and local ID. A record
can support several stories, appear in a player gallery or stand alone.
The [Golden Gate catalogue](../projects/golden-gate/research/collection.mjs)
is the first working collection. Run `node --run test` to rebuild and check it.

## Published record contract

| Field | Meaning |
| --- | --- |
| `id` | Permanent slug. A title change leaves `golden-gate-hiller.html` intact. |
| `title`, `type`, `text`, `note` | Editorial title, format, original description by our editors and limitations. Preserve the catalog title or identifier in the locator. |
| `date`, `precision` | A display label and the supported granularity. Explain whether it dates a capture, publication, proposal, subject or later remembrance. Retain conflicting dates in the note. |
| `creator`, `holder`, `locator`, `url`, `context` | Authorship, source, catalogue or page reference, original link and optional corroborating account. Name a separate host in the locator. |
| `reviewed`, `rights`, `image`, `video` | Edition review date, reproduction basis and approved public copies. Link-only records omit local media. Acquisition history belongs in the [research register](../projects/golden-gate/research/README.md). |
| `related` | Editorially selected local record IDs. Preserve specificity even when two images share a date or subject. |
| `plate`, `scene` | Optional player exhibit ID or shot key. A record with neither can still be featured. A camera match supports comparing views. The dates can differ. |

Each essay has a stable slug, introduction, cover record and ordered sections.
A section pairs a record ID with a heading and the author’s interpretation.
The [builder](../website/archive.mjs) resolves the existing exhibits, validates IDs
and relationships and creates links back from records to the essays using them.
Future collections can use the same fields with no player metadata. Keep the
collection landing page and individual record addresses independent of availability.

## Research beyond the current schema

When collections share people or records, promote those identities to referenced
entities. Preserve local descriptions, provenance, uncertainty, dated roles and
alternate names. For precise date filters record separate dated events such as
exposure, publication and interview. Today search uses the display label. Never
convert a copyright year into an exact exposure date.

## Optional player experiment

This is a working design sample for contributors. Run `node tests/story.mjs` from the repository root. The [examples](examples/projects.mjs) read existing project data. The [resolver](examples/story.mjs) is independent of the browser. Neither ships to visitors.

### How a question connects to a frame

A **project** contains **chapters**. A chapter can have zero or more **events**. An event is a span in which a particular explanation makes sense. It links to **subjects**, makes **claims** with citations and may point to **archive items**. The same item or subject can serve many events.

| Record | Stores | Example |
| --- | --- | --- |
| Project | Stable slug, chapter spans, events, subjects, citations and existing archive items | `golden-gate` |
| Chapter | Local ID, existing display name and bounds | `towers` reads Raising the towers |
| Event | Local ID, chapter ID, start, end, date label and precision, question, subject IDs, claims and related items | `tower-lift` uses the shot keyed `lift` |
| Subject | ID, kind and name. Use `people` for a role or group and `engineering` for a process or component. | `signals` and `traveler` |
| Claim | One statement, its evidence status and source IDs | A typical climb was 35 feet. |
| Source | Citation ID, title, locator and URL. Keep access, credit and reuse decisions in the [source register](worksheet.md#source-register). | `wcn-184` links to the engineering account, printed p. 184, PDF leaf 44 |
| Related item | Existing item ID, use and a sentence explaining the connection | `patent` shows the cells. Its publication date belongs to the drawing. |

IDs are unique per type within a project. Refer to both project and item when linking across the collection. The example maps existing chapters by name to avoid editing published records. Give chapters stable IDs at the source when migrating so a title edit cannot break a link.

## Three independent decisions

**When does the explanation apply?** Take boundaries from the existing clock or shot. Convert once to normalized player positions. The interval includes its start and excludes its end, except that the final frame at 1 belongs to an event ending at 1. Adjacent events meet without overlap. Gaps return `null`. The pilot allows one featured question per position. Simultaneous work can be described by several claims and subjects in that answer.

**What do we know?** The displayed date has its own precision, currently day, season or range. Use the narrowest supported label for the subject of the explanation. A documented floor count can share a date with an illustrative action. Record uncertainty per statement.

| Status | Editorial obligation |
| --- | --- |
| Documented | Cite the page, plate or frame establishing the statement. |
| Inferred | Cite the observations and explain the reasoning. |
| Illustrative | Say which details we staged. Sources may constrain their appearance. |
| Unknown | State the missing fact when it matters. Avoid filling the gap with a precise date or identity. |

**What can we show?** A source may be link-only. An archive item has its own date, credit, rights, optional destination and optional camera fit or saved render. A `context` link is for related material. A `comparison` link offers a specific matched view at the item’s own anchor within this event. It requires an explicit editorial choice, a match and a note explaining alignment. Even then, preserve the original if the comparison cannot load. A match elsewhere in the story remains available there. A fit never proves the historical date.

## Inspect the prototype

From the repository root, try a frame inside the lift.

```sh
node --input-type=module <<'JS'
import {bridge} from './docs/examples/projects.mjs'
import {duration} from './projects/golden-gate/construction/timeline.js'
const event = bridge.at(120 / duration)
console.log(event.when.label, event.question)
for (const claim of event.claims) {
  console.log(claim.status, claim.text, claim.sources.map(s => s.locator))
}
console.table(event.related.map(({item, use}) => [item.name, item.date, use]))
JS
```

Try `bridge.byId('tower-lift')` for a direct lookup. The returned objects include the resolved chapter, subjects, claims with citations and related catalogue items. Treat the objects as read-only. A lookup never moves the player or loads a picture.

## What the tests can tell us

[Tests](../tests/story.mjs) exercise forward and reverse boundaries, a terminal frame, a shared subject, gaps, invalid links, missing citations and a comparison outside its event. They check the real lift phase, the splice before the Hine insert and the Liberty photo’s chapter. They cannot verify that a citation supports the text, that reproduction is permitted or that a camera match is convincing. Use the [production reviews](production.md) and [rights guide](rights.md) for those decisions.

After the collection review, pick a single handoff for the player. Write the question and answer, then identify what would disprove it. Add a dated source, a limitation and an optional original. A scene with a strong explanation and no comparable photograph is a complete case.
