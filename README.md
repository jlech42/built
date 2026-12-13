# Built by Humans

Rewind a 3D reconstruction and pause on a day to see what the crews had built
and what still lay ahead. Each scene rests on an archive of original records
traced to their sources.

Open the [Golden Gate research register](projects/golden-gate/research/README.md)
or [browse the archive locally](http://127.0.0.1:8768/archive.html) after starting the site.

| [Golden Gate Bridge](projects/golden-gate/README.md) | [Empire State Building](projects/empire-state/README.md) | [Statue of Liberty](projects/statue-of-liberty/README.md) |
| --- | --- | --- |
| ![Golden Gate Bridge reconstruction](website/public/reel/bridge-card.webp) | ![Empire State Building reconstruction](website/public/reel/iron-card.webp) | ![Statue of Liberty reconstruction](website/public/reel/copper-card.webp) |
| What held up the first cable path? | How did a beam get from the street to the steelworkers? | What held the copper skin in place? |

## Make your first contribution

**Have a few minutes?** Look at [the gap between the bridge spans](projects/golden-gate/references/public/archive4.jpg).
The photo is dated November 12, 1936. Accounts disagree about when the two
sides met. Can you find a contemporary report that says exactly what work
was completed that day or in the following week?

[Share research](https://github.com/jlech42/built/issues/new?template=submit-research.yml) ·
[Correct a detail](https://github.com/jlech42/built/issues/new?template=historical-correction.yml) ·
[Report a bug](https://github.com/jlech42/built/issues/new?template=bug-report.yml) ·
[Suggest a structure](https://github.com/jlech42/built/issues/new?template=propose-structure.yml)

A catalog link and one sentence about what you noticed are enough.
See [how to contribute](CONTRIBUTING.md), [open work](ROADMAP.md),
[contributors](CONTRIBUTORS.md) and [how decisions are made](GOVERNANCE.md).
Please follow our [code of conduct](CODE_OF_CONDUCT.md) and check
[reuse terms and credits](docs/rights.md) before sharing material.

## Licenses

Original software is available under the [MIT License](LICENSE). Original writing,
artwork and standalone models are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
See the [rights register](docs/rights.md) for attribution, third-party material
and brand exclusions. Keep those notices with the files you reuse.

## How we build a reconstruction

Start with the [mission](docs/product-philosophy.md) and
[archival research standards](docs/archival-research.md). Assemble a useful collection
first. The [experience design](docs/experience-design.md), [system map](docs/architecture.md)
and [record model](docs/content-model.md) explain how records, stories and scenes connect.

Read the [production guide](docs/production.md) before starting a reconstruction.
Use the [visual direction guide](docs/visual-direction.md) to plan shots and their handoffs.
The [illustrated rendering guide](docs/rendering.md) follows an Empire State
lift from the clock to the finished frame. Use its [module map](docs/rendering.md#shared-modules)
to find the code and [project examples](docs/rendering.md#project-techniques)
to decide what to reuse.
The [Golden Gate field notes](projects/golden-gate/README.md) show how a dated
claim, a construction sequence and a camera fit together.

## Run locally

Use Node 22.3+ and Python 3. No package installation is needed.

```sh
node --run test
node --run start
```

Open [the collection](http://127.0.0.1:8768/), [Golden Gate](http://127.0.0.1:8768/golden-gate.html),
the [Empire State Building](http://127.0.0.1:8768/empire-state.html)
or the [Statue of Liberty](http://127.0.0.1:8768/statue-of-liberty.html).
The server builds once. After edits, run `node --run build` in a second terminal and refresh.
Set `PORT` to use another loopback port.

## Where to work

| Area | Owns |
| --- | --- |
| website/public | Collection, atlas, search, previews and navigation |
| [website/archive.mjs](website/archive.mjs) | Static archive, record pages and illustrated stories from [project research](projects/golden-gate/research/collection.mjs) |
| engine | [Shared player](engine/interface/player.js), [archive](engine/archive/gallery.js), renderer and Three.js, clock, camera interpolation, audio mixer and icons |
| library | Fonts, [sound recordings and credits](library/audio/README.md), 1930s vehicle geometry and pedestrian models |
| projects/golden-gate | Survey, evidence, model, temporary works, camera direction, archive, interface and soundscape |
| [projects/empire-state](projects/empire-state/README.md) | Tower and city, dated trades, lifts, floor guide, matched prints and offline renders |
| [projects/statue-of-liberty](projects/statue-of-liberty/README.md) | Statue, construction in France and New York, cutaway and archive |
| scripts | Static build, local preview server and project starter |
| tests | Model checks, link checks and browser walkthrough |
| docs | Production workflow, shot design, [rendering](docs/rendering.md), review notes and new project worksheet |

Keep the engine independent of any one project. For example, the clock maps time
in either direction. Golden Gate chooses the dates and how long to spend on them.
The library models cars. The project decides where and when they drive.

### Reconstruction player

The three stories share a title screen, playback controls, chapters, field
notes and archive. Edit the HTML fragments in `engine/interface/` and styles
in `engine/interface/public/` once. The build inserts the fragments and icons
at `<!-- player:header -->`, `<!-- player:actions -->`, `<!-- player:controls -->`
and `<!-- player:dialogs -->` in each project page.

Each project's `interface/app.js` gives the player its clock, chapters,
historical labels, camera options and scene. Its `interface/archive.js` supplies
the exhibits and sources. The archive can pair a print with a saved render
or the live model. See the [player checks](tests/player.html) and
[local review](docs/player-review.md) for the interactions shared by all three stories.

To refresh chapter thumbnails after a model or camera change, copy
[`tests/chapter-frames.html`](tests/chapter-frames.html) into a temporary
local build. Open it in Chrome with WebGL2 and save each set under
`projects/<slug>/public/<slug>/chapters/`. Empire State uses its own
[offline renderer](projects/empire-state/references/render.mjs) for these images.

## Start another project

In a Codex session opened in this repo, try “Let's build the Eiffel Tower next.”
[AGENTS.md](AGENTS.md) points Codex to the [Built by Humans reconstruction skill](.agents/skills/built-reconstruction/SKILL.md).
You can also ask explicitly with `$built-reconstruction`.

- “Plan the Hoover Dam reconstruction without changing files.”
- “Resume the Golden Gate project and review its archive camera matches.”
- “Review what we learned and suggest improvements to our next reconstruction.”

For a full build, expect three reviews covering the evidence and story, the first
working scene and the finished experience. Ask for a pause at each review or
a continuous build. Decisions and open questions belong in the project README.

Run `node scripts/new-project.mjs eiffel-tower` with a new lowercase slug.
This creates working notes and folders. It leaves the public collection untouched.
Map the sources, assemble the first records and write a short historical synthesis before modeling.

## Build and release

`node --run build` recreates **dist/** from scratch. Never edit it directly.
The build preserves module paths. Every folder named `public/` contributes its
contents at the web root. Duplicate output paths fail the build. Put new project
assets under `projects/<slug>/public/<slug>/` to avoid collisions. Use a unique
root page such as `<slug>.html`. Browser fetches resolve from the page, imports
from the module. Keep private material outside the repo. JavaScript and public
assets ship to browsers.

Run the [release checks](docs/production.md#release) before publishing.
Cloudflare Workers Builds watches `main` on GitHub for
[builtbyhumans.world](https://builtbyhumans.world/). The production Worker
`builtbyhumans-hello` runs `node --run test` from the repository root, then
`npx --yes cf@1.1.0 deploy dist` on success. Preview builds are disabled.
Check **Settings → Build** for the Git connection and **Deployments** for
the live version. GitHub Actions checks tests independently. ChatGPT Sites
publishing is separate.

To check the package locally without publishing, run `node --run test` and
`npx --yes cf@1.1.0 deploy dist --dry-run`. Keep the root rewrite in
`website/public/_redirects` together with the literal HTML paths configured
in `cloudflare.config.ts`.
