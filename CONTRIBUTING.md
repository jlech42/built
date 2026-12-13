# Contribute to Built by Humans

The most useful contribution can be a single sentence with a source.
[Search existing issues](https://github.com/jlech42/builtbyhumans/issues) first.
If someone is already investigating, add your evidence there.

## Without writing code

- [Share research](https://github.com/jlech42/builtbyhumans/issues/new?template=submit-research.yml) with a catalog link, creator, date and the detail you noticed.
- [Correct a historical detail](https://github.com/jlech42/builtbyhumans/issues/new?template=historical-correction.yml) by identifying the exact scene and what the record supports.
- [Report a bug](https://github.com/jlech42/builtbyhumans/issues/new?template=bug-report.yml) with steps, device and browser. For timeline problems, include the direction you were moving.
- [Propose a structure](https://github.com/jlech42/builtbyhumans/issues/new?template=propose-structure.yml) with a location and one question a visitor could answer by rewinding.

For example, [Navy photograph NH 51386](https://commons.wikimedia.org/wiki/File:US_Navy_aircraft_carriers_passing_under_the_Golden_Gate_Bridge_in_November_1936.jpg)
shows a gap in the Golden Gate roadway on November 12, 1936. That helps us
check the model on that date. The closing date still needs another source.

Link to the institution's record. Leave scans, private correspondence and
material of uncertain origin out of uploads, including issue attachments.
A source can inform a model even if we cannot redistribute the source.

## Change the project

1. Pick a [starter question](ROADMAP.md) or a small fix. For a new story or
   change to shared controls, open an issue to discuss the approach first.
2. Create a branch in your fork or an authorized checkout. With Node 22.3+
   and Python 3 installed, run the following from the repository root.

   ```sh
   node --run test
   node --run start
   ```

3. Open the [local collection](http://127.0.0.1:8768/). Follow the
   [repository map](README.md#where-to-work) to edit the source.
   Run `node --run build` in another terminal and refresh. The build replaces
   `dist/`. Keep existing public page addresses working.
4. Keep each change focused. For a reconstruction, record evidence,
   uncertainty and decisions in its README. Follow the [production guide](docs/production.md).
   Check AI suggestions against original records and disclose generated artwork.
5. Run `node --run test` after code or structure changes. For UI work,
   follow the [release checks](docs/production.md#release), including desktop,
   phone and reverse playback. For prose, check links and preview the Markdown.
6. Open a pull request against `main`. Describe the result, link the issue,
   list checks and limitations, and include your [preferred credit](CONTRIBUTORS.md).
   A maintainer reviews the change before merging.

## Permission and credit

By submitting original work for inclusion you agree to license your software
under [MIT](LICENSE) and your writing, artwork and standalone models under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). You retain your
copyright. This applies only to rights you control.

Read the [rights register](docs/rights.md) before submitting files.
Identify what you made and what came from elsewhere. For each external item
include its source URL, creator, terms, required notice and changes.
If terms are unclear, send a link as a research lead. Only submit material
you are entitled to share under the applicable terms.

See [how decisions are made](GOVERNANCE.md) and the [code of conduct](CODE_OF_CONDUCT.md).
