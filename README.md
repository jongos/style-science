<a href="https://jongos.github.io/style-science/#manifesto">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/assets/readme-mobile.png">
    <img src="docs/assets/readme-desktop.png" width="960" alt="Style Science. Design Deserves Better Questions. Style is a language. Make its decisions legible. Design reasoning for AI, agents and automated systems.">
  </picture>
</a>

# Style Science

**Give Design Decisions a Reason.**

Style Science connects design requirements to measurable checks. Teams and agents can use its JavaScript and Python tools to compare alternatives, inspect results and revise decisions.

Its Generative Design Canvas (GDC) checks declared requirements against captured observations and reports **pass, fail or unknown** for design review.

[Download v0.3.0 preview (ZIP)](https://github.com/jongos/style-science/releases/download/v0.3.0/style-science-gdc-0.3.0-de8950bc4ea4940cb4588fda6138ea4be4560e54-b7831a7de9037c8fad7f17841a18d34be343f5b7af75fd622267976a89c67599.zip) · [Quick start](#try-the-core) · [Release notes and checksums](https://github.com/jongos/style-science/releases/tag/v0.3.0)

## Put It to Work

- **Make a brief actionable.** Turn “make it clearer” into requirements such as visible pricing, readable contrast and no mobile overflow.
- **Compare alternatives honestly.** Keep benefits, costs and missing evidence visible rather than hiding them in one score.
- **Check an agent’s output.** Test declared constraints before carrying a candidate forward for design review.
- **Share the reasoning.** Keep requirements and evidence understandable across a team and its tools.

## Try the Core

Extract the [portable ZIP](https://github.com/jongos/style-science/releases/download/v0.3.0/style-science-gdc-0.3.0-de8950bc4ea4940cb4588fda6138ea4be4560e54-b7831a7de9037c8fad7f17841a18d34be343f5b7af75fd622267976a89c67599.zip) and open a terminal in the `style-science` folder containing `engine.mjs` and `gdc.py`. Choose either runtime. The core needs no third-party packages.

**Node.js 22+**

```sh
node --input-type=module -e "import { contrast } from './engine.mjs'; console.log(contrast('#000000', '#ffffff'));"
```

**Python 3.10+** (use `python3` if needed)

```sh
python -c "from gdc import contrast; print(contrast('#000000', '#ffffff'))"
```

Both commands check black text on white. Expect `21` or `21.0`, a contrast ratio of **21:1**. This checks the color pair. To check a rendered page, supply observations from that page.

Next, open [the example plan](examples/plan.json) and [the consumer guide](CONSUMER.md). The ZIP includes both. For development and the test suite, use the [source checkout instructions](REFERENCE.md#try-it).

[Read the manifesto](https://jongos.github.io/style-science/) · [Explore the interactive study](https://jongos.github.io/style-science/#design-study) · [Research foundations](REFERENCE.md#contextual-decisions-and-research)

## In the Hex Men Family

| Project | How It Complements This Work |
|---|---|
| [Dazzler](https://github.com/jongos/Dazzler) | Create and refine interfaces, documents and slides. |
| [Longshot](https://github.com/jongos/Longshot) | Test interface tasks and report reproducible findings. |
| [Spiral](https://github.com/jongos/Spiral) | Find gaps in workflow handoffs, ownership and recovery. |
| [Shatterstar](https://github.com/jongos/Shatterstar) | Simplify products while preserving important tasks. |
| [Mojo](https://github.com/jongos/Mojo) | Make AI outputs clear and direct. |

[Explore Hex Men](https://github.com/jongos/Hex-Men) for tools that complement your task.

## Further Reading

[Detailed project reference](REFERENCE.md) · [License and credits](REFERENCE.md#license-and-credits)
