<a href="https://jongos.github.io/style-science/#manifesto">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/assets/readme-mobile.png">
    <img src="docs/assets/readme-desktop.png" width="960" alt="Style Science. Design Deserves Better Questions. Style is a language. Make its decisions legible. Design reasoning for AI, agents and automated systems.">
  </picture>
</a>

# Style Science

> Humanity has spent centuries developing the language of design. Style Science is an attempt to teach machines how to reason in it.

Style Science is a **design reasoning framework for AI agents**. It helps people trace UI design decisions from a brief to the alternatives, tradeoffs and evidence behind a choice. Its JavaScript and Python tools check design constraints against observations. Each check returns **pass**, **fail** or **unknown**.

[Read the manifesto](https://jongos.github.io/style-science/#manifesto) · [Explore the research](./RELATED-WORK.md) · [Meet the Hex Men tools](#in-the-hex-men-family)

[Explore four use cases, example prompts and expected results](https://jongos.github.io/style-science/#use-cases)

**Why move the pay button instead of shrinking the price?** [Try a design decision record](REASONING.md) in JavaScript or Python. Compare the alternatives, inspect the measurements and see what would make the decision worth revisiting.

**Can this gray text stay?** [Run a design self-check](REFERENCE.md#design-self-check) on a foreground and background pair before rendering. Inspect spacing, type and CSS clues separately.

From a source checkout, [plan 100 to 10,000 design revisions offline](REVISION-STUDIES.md) or [check how mark size affects color discrimination](evaluation/color-context/README.md). The color study reports reference thresholds for visualization marks. Use a separate contrast check for text.

[Download v0.3.0 preview (ZIP)](https://github.com/jongos/style-science/releases/download/v0.3.0/style-science-gdc-0.3.0-de8950bc4ea4940cb4588fda6138ea4be4560e54-b7831a7de9037c8fad7f17841a18d34be343f5b7af75fd622267976a89c67599.zip) · [Quick start](#try-the-core) · [Release notes and checksums](https://github.com/jongos/style-science/releases/tag/v0.3.0)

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

Designers and engineers spend years developing judgment. An AI agent can reproduce the look of a train timetable in seconds. Ask it why the departure time deserves more space than the destination, and you get to the question that matters. Is the reader planning a trip at home or running for a train?

The Hex Men tools help agents work from the problem in front of them. A model still carries the influence of human work. Our ambition is for an agent to find an original answer to a brief without having to imitate another designer’s solution.

Style Science gives the person directing that work a way to question it. Ask the agent to record the alternatives, the reason for its choice and the evidence that would change its mind. Design theory might suggest a stronger hierarchy. A contrast calculation can rule out a color pair that falls below a required threshold. Whether a traveler finds the right platform faster is a question for a test with travelers.

**Style is the language. Design reasoning is the capability. Originality is the ambition. Science is how we investigate whether we’re getting there.**

| Project | How It Complements This Work |
|---|---|
| [Dazzler](https://github.com/jongos/Dazzler) | Create and refine interfaces, documents and slides. |
| [Longshot](https://github.com/jongos/Longshot) | Test interface tasks and report reproducible findings. |
| [Spiral](https://github.com/jongos/Spiral) | Find gaps in workflow handoffs, ownership and recovery. |
| [Shatterstar](https://github.com/jongos/Shatterstar) | Simplify products while preserving important tasks. |
| [Mojo](https://github.com/jongos/Mojo) | Make AI outputs clear and direct. |
| [Colossus](https://github.com/jongos/Colossus) | Review workspace files and their origins before cleanup. |

[Explore Hex Men](https://github.com/jongos/Hex-Men) for tools that complement your task.

## Further Reading

[Roadmap](https://github.com/jongos/style-science/blob/main/ROADMAP.md) · [Detailed project reference](REFERENCE.md) · [License and credits](REFERENCE.md#license-and-credits)
