# BUILT

Interactive histories of how people built the world's great structures.

Read the [production guide](docs/production.md) before starting a reconstruction.
The [Golden Gate field notes](projects/golden-gate/README.md) show how a dated
claim, a construction sequence and a camera fit together.

## Run locally

Use Node 22.3+ and Python 3. No package installation is needed.

```sh
node --run test
node --run start
```

Open [the collection](http://127.0.0.1:8768/) or [Golden Gate](http://127.0.0.1:8768/golden-gate.html).
The server builds once. After edits, run `node --run build` in a second terminal and refresh.

## Where to work

| Area | Owns |
| --- | --- |
| website/public | Collection, atlas, search, previews and navigation |
| engine | Renderer and Three.js, clock, camera interpolation, comparison divider, audio mixer and icons |
| library | Fonts, 1930s vehicle geometry and pedestrian models |
| projects/golden-gate | Survey, evidence, model, temporary works, camera direction, archive, interface and soundscape |
| scripts | Static build and project starter |
| tests | Model checks, link checks and browser walkthrough |

Keep the engine independent of any one project. For example, the clock maps time
in either direction. Golden Gate chooses the dates and how long to spend on them.
The library models cars. The project decides where and when they drive.

## Start another project

In a Codex session opened in this repo, try “Let's build the Eiffel Tower next.”
[AGENTS.md](AGENTS.md) points Codex to the [BUILT reconstruction skill](.agents/skills/built-reconstruction/SKILL.md).
You can also ask explicitly with `$built-reconstruction`.

- “Plan the Hoover Dam reconstruction without changing files.”
- “Resume the Golden Gate project and review its archive camera matches.”
- “Review what we learned and suggest improvements to our next reconstruction.”

For a full build, expect three reviews covering the evidence and story, the first
working scene and the finished experience. Ask for a pause at each review or
a continuous build. Decisions and open questions belong in the project README.

Run `node scripts/new-project.mjs eiffel-tower` with a new lowercase slug.
This creates working notes and folders. It leaves the public collection untouched.
Write the brief and identify the first reference photograph before modeling.

## Build and release

`node --run build` recreates **dist/** from scratch. Never edit it directly.
The build preserves module paths. Every folder named `public/` contributes its
contents at the web root. Duplicate output paths fail the build. Put new project
assets under `projects/<slug>/public/<slug>/` to avoid collisions. Use a unique
root page such as `<slug>.html`. Browser fetches resolve from the page, imports
from the module. Keep private material outside the repo. JavaScript and public
assets ship to browsers.

Run the [release checks](docs/production.md#release) before publishing.
The existing hosting configuration serves `dist/`. Build in the publishing
checkout before packaging it, including on a fresh clone. A Git commit alone
does not generate or deploy the site.
