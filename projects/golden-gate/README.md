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
