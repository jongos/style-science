<a href="https://jongos.github.io/style-science/#manifesto">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/assets/readme-mobile.png">
    <img src="docs/assets/readme-desktop.png" width="960" alt="Style Science. Design Deserves Better Questions. Style is a language. Make its decisions legible. Design reasoning for AI, agents and automated systems.">
  </picture>
</a>

# Style Science

> Humanity has spent centuries developing the language of design. Style Science is an attempt to teach machines how to reason in it.

**Style Science translates design into mathematics and mathematics back into design.** It gives people, AI agents and software a shared way to describe an existing design, explain a choice and test a better one.

Our ambition is to establish an open, teachable discipline of design reasoning. A reader should be able to challenge a proof, reproduce a result and apply a principle to a problem we have never seen.

**[Dazzler](https://github.com/jongos/Dazzler) is the Style Science skill.** Use it to apply the research to a design. The [Generative Design Canvas (GDC)](#try-the-core) gives you the underlying checks in JavaScript and Python, independently of Dazzler.

[Read the foundations](https://github.com/jongos/style-science/blob/main/FOUNDATIONS.md) · [Try the first lesson](https://github.com/jongos/style-science/blob/main/docs/elements/01-what-fits.md) · [Follow the roadmap](https://github.com/jongos/style-science/blob/main/ROADMAP.md)

## Where do the missing pixels come from?

Consider a checkout where the pay button covers the last digit of the price. The page fits the phone. The two objects inside it need **188 + 160 = 348 pixels**. The row has **312**. Where should the missing 36 pixels come from?

| Design reasoning | What the Generative Design Canvas makes explicit |
| --- | --- |
| **Deconstruction** · What is there? | Measure the two boxes. They intersect by 36 × 48 = 1,728 square pixels. |
| **Reasoning** · What must stay true? | Preserve the full amount, the 24 px type and the enabled payment action. The two fixed widths rule out a single row. |
| **Experimentation** · What changes? | Move the button below the amount. At 360 px the overlap falls to zero. At 768 and 1,440 px it stays zero. |
| **Synthesis** · What else could work? | Carry the rule into a booking form. When the fare and action no longer fit together, try a second row and measure again. |

The checkout is a [rendered experiment](evaluation/checkout-repair/README.md). The booking form is a hypothesis. The measurements tell us where the boxes meet. To understand why the original designer chose that layout, we need evidence of their intent.

## When Does a Design Decision Travel?

The checkout works on a phone and a desktop. Could the button still cover the price at a width in between? Our first working paper shows when a few measurements can establish a result across a whole range and when another test is necessary.

**Working paper 01, draft 0.1** · [Read online](https://github.com/jongos/style-science/blob/main/docs/research/design-reasoning.md) · [Illustrated PDF](https://github.com/jongos/style-science/blob/main/output/pdf/style-science-working-paper-01.pdf) · [Editable Word document](https://github.com/jongos/style-science/blob/main/docs/research/design-reasoning.docx) · [Mathematical companion](https://github.com/jongos/style-science/blob/main/docs/research/language.md)

[Read the manifesto](https://jongos.github.io/style-science/#manifesto) · [Explore the research](./RELATED-WORK.md) · [Meet the Hex Men tools](#in-the-hex-men-family)

[Explore four use cases, example prompts and expected results](https://jongos.github.io/style-science/#use-cases)

## Originality Begins Before Appearance

Is a station board a timetable for planning a journey or a guide for someone running to catch a train? Keep the same departure, destination and platform. Change the question and the platform might become the first thing you show.

[Compare three station boards](DESIGN-REASONING.md) in JavaScript or Python. Remove the styling, inspect what changed and compare each idea with earlier work. The experiment measures differences in declared relationships. Whether people find their trains faster is a separate question.

**Why move the pay button instead of shrinking the price?** [Inspect the decision record](REASONING.md) and see what evidence would change the recommendation.

**Can this gray text stay?** [Run a design self-check](REFERENCE.md#design-self-check) on a foreground and background pair before rendering. Inspect spacing, type and CSS clues separately.

From a source checkout, [plan 100 to 10,000 design revisions offline](REVISION-STUDIES.md) or [check how mark size affects color discrimination](evaluation/color-context/README.md). The color study reports reference thresholds for visualization marks. Use a separate contrast check for text.

[Download v0.3.0 preview (ZIP)](https://github.com/jongos/style-science/releases/download/v0.3.0/style-science-gdc-0.3.0-de8950bc4ea4940cb4588fda6138ea4be4560e54-b7831a7de9037c8fad7f17841a18d34be343f5b7af75fd622267976a89c67599.zip) · [Quick start](#try-the-core) · [Release notes and checksums](https://github.com/jongos/style-science/releases/tag/v0.3.0)

## Apply Style Science With Dazzler

[Dazzler](https://github.com/jongos/Dazzler) grew out of the design practice behind Style Science. It puts that reasoning to work in interfaces, slides and documents. Style Science continues to inform Dazzler’s recipes and checks. Problems that arise in Dazzler give the discipline new questions to investigate.

With Dazzler installed, try this prompt.

> Use `$dazzler-frontend` to explain whether a 188 px price and a 160 px button fit in a 312 px row. Keep the type size. Show what you can prove, suggest the smallest change worth testing and tell me what still needs a render.

Expect a 36 px shortfall at zero gap and a proposal to test wrapping. A prediction alone leaves the rendered result unknown.

**Building your own tool?** Other skills and applications can integrate [GDC](CONSUMER.md) directly. Each host chooses its version and retains control over edits, native checks and delivery.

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

Designers and engineers spend years developing judgment. A model can reproduce the look of their work in seconds. The Hex Men tools aim to help agents question inherited assumptions, credit influences and find an original response to the brief. Style Science gives the person directing the work a record of the alternatives, the evidence and the reasons to reconsider.

**Style is the language. Mathematics is the grammar. Design reasoning is the capability. Originality is the ambition. Science is how we investigate whether we’re getting there.**

| Project | How It Complements This Work |
|---|---|
| [Dazzler](https://github.com/jongos/Dazzler) | Apply Style Science while creating and refining interfaces, documents and slides. |
| [Longshot](https://github.com/jongos/Longshot) | Test interface tasks and report reproducible findings. |
| [Spiral](https://github.com/jongos/Spiral) | Find gaps in workflow handoffs, ownership and recovery. |
| [Shatterstar](https://github.com/jongos/Shatterstar) | Simplify products while preserving important tasks. |
| [Mojo](https://github.com/jongos/Mojo) | Make AI outputs clear and direct. |
| [Colossus](https://github.com/jongos/Colossus) | Review workspace files and their origins before cleanup. |

[Explore Hex Men](https://github.com/jongos/Hex-Men) for tools that complement your task.

## Further Reading

[Roadmap](https://github.com/jongos/style-science/blob/main/ROADMAP.md) · [Detailed project reference](REFERENCE.md) · [License and credits](REFERENCE.md#license-and-credits)
