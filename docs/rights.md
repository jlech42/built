# Built by Humans rights register

## Project terms

**Draft for maintainer review. No new license is granted by this proposal.**
The proposed split is [MIT](https://opensource.org/license/mit) for original
software and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for
original writing, illustrations, renders and standalone 3D assets.
Procedural model source is code. Captions embedded in that code are writing.
The name, arch mark and favicon are outside the proposed grants. Third-party
material keeps its own terms. A composite can contain several people's work.

## Inventory at b4ee7ef

This is a review of the tracked collection. “Recorded” means a source or
notice is on file. It does not clear every derivative for distribution.

| Material | Evidence and action |
| --- | --- |
| Three.js and TopoJSON client | Recorded. Preserve the [Three.js MIT notice](../engine/renderer/three-license.txt) and [TopoJSON notice](../website/public/topo-license.txt) with copies. Verify the origin of `website/public/land.json` separately. |
| Four font files | Recorded. Keep SIL OFL 1.1 notices for [Anton](../library/fonts/public/anton-license.txt), [DM Sans](../library/fonts/public/sans-license.txt) and [Instrument Serif](../library/fonts/public/serif-license.txt), including italic. |
| 47 MP3 files and film mixes | [Recording register](../library/audio/README.md) documents 39 CC0 sources. Retain [individual credits](../library/audio/public/sound-credits.html). Check the mixes against the register when replacing clips. |
| Liberty mesh, stills and reel | [gomeasure3d, Statue of Liberty 3D Scan, 2019](https://zenodo.org/records/10307962), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped, rotated, scaled, simplified, partitioned and shaded. Carry this attribution into exports of `copper.bin` and its renders. |
| Liberty photographs | [P1–P3](../projects/statue-of-liberty/README.md) identify Library of Congress items 14921, 14922 and 14924. Retain the individual statements. P3 is recorded as having no known publication restrictions. |
| Golden Gate landscape | [Project credits](../projects/golden-gate/research/history.js) list Poly Haven CC0 textures and USGS and NOAA data via Mapzen. Check the source and modifications for each terrain binary, including `shore.bin` and `swell.bin`. |
| Golden Gate archive | Match `archive1.jpg` through `archive8.jpg` by ID in [photos](../projects/golden-gate/research/history.js). Record item-level reuse evidence for each and for [the Strauss patent drawing](../projects/golden-gate/interface/archive.js). The [Prelinger opening reel](https://archive.org/details/GoldenGa1936) is marked public domain. Keep its credit with the silent excerpt and poster. |
| Empire State archive | [Sources A–C and H](../projects/empire-state/README.md#sources-and-rights) and [archive entries](../projects/empire-state/research/archive.js) identify magazine plates, plans and Hine studies. Check scan terms and each Preus and Met record separately. Preserve the distinction between CC0 and “no known copyright restrictions.” |
| Covers, studies and previews | [Site credits](../website/public/built.js) distinguish model renders and generated illustrations. Trace `website/public/*.jpg`, project title art, Golden Gate concept art and thumbnails to their originals. Check especially `steelworker.jpg` and `icarus.jpg` before sharing. Keep source credits with crops, reels and documentation figures. |

## Before changing visibility

- Resolve the open checks above. Record a source, rights link, creator,
  edits and credit for each unresolved item. Replace or omit files lacking
  adequate evidence. Check older versions in history too.
- The initial local review covered 18 commits across local refs, including
  earlier generated files under `dist/`. A pattern scan of 498 non-media
  blobs found no matching private keys, common token formats or assigned
  passwords. This excludes binary metadata and is not a full secret scan.
  Review commit author contact details, media metadata, the project ID in
  `.openai/hosting.json`, remote refs and private issue history before launch.
- Confirm the license split with contributors and review publishing permissions.
  Run the tests from a fresh checkout. Keep publication a separate decision.
