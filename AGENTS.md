# Working in BUILT

When the user asks to plan, build, revise or review an interactive historical
construction project, use [$built-reconstruction](.agents/skills/built-reconstruction/SKILL.md).
“Let's build the Eiffel Tower next” starts that workflow without a special command.
If skill discovery is unavailable, read the linked file directly. For ordinary
collection styling, repository maintenance or naming questions, work directly.

- Read the [repository map](README.md) before changing the build or moving files.
  Edit source files. The build replaces `dist/`.
- For new projects start with the [mission](docs/product-philosophy.md) and
  [archival research standards](docs/archival-research.md). Deliver records
  and a historical synthesis first. Use the [system map](docs/architecture.md)
  and [content model](docs/content-model.md) for story and player design.
- Follow the requested scope. A plan or critique alone should leave files unchanged.
  Resume an existing project from its notes and actual code.
- Keep interactive dates reversible and preserve existing public page URLs.
  Run `node --run test` for changes to code or project structure. Use the browser
  checks in [the production guide](docs/production.md#release) for UI changes.
- Record what was tested and distinguish local work from pushed or published work.
