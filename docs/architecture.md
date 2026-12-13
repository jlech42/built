# How Built by Humans fits together

A record can exist without a scene. A scene can draw on several records. An essay can compare events that never appear on the same timeline. Each has its own address and an explicit path to the others.

```mermaid
flowchart LR
  A[Institutions and collections] --> R[Project records]
  R --> C[Public catalogue and record pages]
  R --> S[Editorial stories]
  C <--> S
  R --> E[Historical claims and chronology]
  E --> M[Project reconstruction]
  C <-->|Optional comparison or scene| M
  H[Homepage] --> C
  H --> M
```

## Ownership and delivery

| Owner | Responsibility |
| --- | --- |
| [Project research](../projects/golden-gate/research/) | Stable IDs, source descriptions, rights decisions, related records and authored essays. Local evidence drives geometry and timing through editorial review. |
| [Archive builder](../website/archive.mjs) | Resolve existing plate metadata, check links between records, assemble stories and reverse references, render accessible static HTML. The Golden Gate adapter supplies legacy plates and shot keys at build time. |
| [Static build](../scripts/build.mjs) | Generate archive and story pages alongside the existing URLs. Reuse shared head metadata and the wordmark. Only public assets and explicit outputs ship. |
| [Catalogue filter](../website/public/archive-filter.js) | Search titles, names, institutions, dates, text and locators. Keep query and format in the address. With scripts disabled, the full list and links remain. |
| [Homepage](../website/public/index.html) | Direct archive access alongside playable and upcoming projects. [Project availability](../website/public/built.js) currently tracks playable pages. [Home comparisons](../website/public/home.js) use light captures. |
| [Player](../engine/interface/player.js) | Own position, playback and navigation. [Exhibits](../engine/interface/exhibits.js) handle reading. The [gallery](../engine/archive/gallery.js) owns comparison, zoom and original display. |
| Projects and [shared engine](rendering.md#shared-modules) | Each project owns its clock mapping, physical state, direction, archive views, sound and fallback. Share motion, optics, audio and input machinery. |

The public pages have no runtime dependency on the renderer, a remote database or the research institutions. Originals held elsewhere still require the external link. The catalogue performs no remote fetch during a build. Verify access and rights during curation.

## What each project teaches us

| Project | Existing system | Consequence for historical records |
| --- | --- | --- |
| [Golden Gate](../projects/golden-gate/interface/app.js) | Fractional months from January 1933, caption changes and shot boundaries. The lift has internal phases. | A 1921 proposal, a 1935 engineering account and a 1937 souvenir all belong in the archive. Only the account links to the lift. |
| [Empire State](../projects/empire-state/interface/app.js) | Days from March 17, 1930. Chapter questions, photo inserts in screen seconds and recorded fallback. | A dated progress record can constrain a scene. An undated Hine print can inform gestures without inheriting the scene’s date. |
| [Liberty](../projects/statue-of-liberty/interface/app.js) | Fractional years, estimated photo positions, live cutaway and chapter stills. | An approximate Paris comparison can use a range. Preserve the original even when the live model is unavailable. |

## Growth without a rewrite

1. **Today** the archive landing page features Golden Gate. Its existing ten exhibits supply shared labels, media and player IDs. Other material is catalogued independently. The [player question experiment](examples/projects.mjs) stays outside the published site.
2. **Next project** register a second collection and give each collection a distinct landing page. Keep `archive.html` as the common index. Use the project slug and permanent record ID for addresses. Preserve published URLs. Surface archive and reconstruction availability separately in cards, search, atlas and timeline.
3. **Shared authorities** add an identity for a person, place or process when two collections need to refer to it. Keep spellings, roles, evidence and uncertain identifications on the relationship. Preserve holding identifiers and alternate versions. An institution’s URL may change.
4. **Migration** move legacy source metadata into research records as it is reviewed. Generate gallery selections and homepage credits from the catalogue, retaining camera-specific data in projects. Keep `?scene=lift`, `#t=96.8` and `#archive=14921` working on their existing pages. Test that an article correction never silently retimes a scene.

See [the contract](content-model.md), [research workflow](archival-research.md) and [release checks](production.md#release).
