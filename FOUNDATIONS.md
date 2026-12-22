# Toward a discipline of design reasoning

*Style Science · Foundational essay · December 2026 · Working draft for criticism*

> Humanity has spent centuries developing the language of design. Style Science is an attempt to teach machines how to reason in it.

A designer moves a price above a button. Why? One answer is that it looks better. Another is that the two objects need 348 pixels in a row that offers only 312. That second answer still leaves room for creative judgment. The designer could change the row, the type, the label, or the moment at which payment becomes available. Each choice preserves something and puts something else at risk.

What would it take for a stranger to reconstruct the decision, challenge its assumptions, and apply what survives to a different problem?

**Style Science is the mathematical and empirical study of design, its relationships, transformations, decisions and observable consequences.** This is our proposed scope. The academic standing of that work depends on what others can verify, contest, teach and extend.

The **Generative Design Canvas (GDC)** is our computational instrument. **[Dazzler](https://github.com/jongos/Dazzler) is the Style Science skill.** The practice and the research developed together. Our [early knowledge collection](knowledge/README.md) drew on Dazzler. In turn, [Dazzler credits Style Science](https://github.com/jongos/Dazzler/blob/cbcb17ca57f1036ee2dc78467c5baa3fe9ace86b/README.md) for design recipes and ways to check measurable requirements. A person can study the work independently, and other tools can use the [consumer contract](CONSUMER.md).

The [position paper](docs/research/design-reasoning.md) develops a testable claim about how design decisions transfer. Its [mathematical companion](docs/research/language.md) gives the notation below a first precise interpretation. This essay preserves the historical and philosophical background.

[Read the first lesson](docs/elements/01-what-fits.md) · [Follow the research program](ROADMAP.md) · [Examine a decision](REASONING.md)

## How a method becomes teachable

The histories below are selective. Algebra, geometry, calculus and statistics developed across cultures and generations. Physics supplies an important comparison because claims about the world require observation. There was no single ceremony of academic acceptance. These are lessons we draw from particular episodes.

| Tradition | An episode in its development | A practice worth adopting |
| --- | --- | --- |
| Geometry | [Euclid’s *Elements*](https://mathshistory.st-andrews.ac.uk/Biographies/Euclid/) organized earlier knowledge into definitions, postulates and arguments. Readers could inspect the chain from assumption to conclusion. | Make every assumption discoverable. Let a critic change one and see which conclusions survive. |
| Algebra | [Al-Khwarizmi](https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/) reduced equations to standard forms and used geometric arguments to explain solution procedures for practical problems. | Classify recurring problems by the relationships that matter. Explain why a procedure works across cases. |
| Calculus | Newton and Leibniz developed methods for reasoning about change. [Bernoulli’s teaching and L’Hôpital’s 1696 textbook](https://mathshistory.st-andrews.ac.uk/Biographies/De_LHopital/) helped transmit differential calculus. [Cauchy’s later work](https://mathshistory.st-andrews.ac.uk/Extras/Cauchy_Calculus/) challenged how the foundations were justified. | Develop notation that people can use. Teach early and revise foundations when a gap appears. Credit the teacher as well as the author. |
| Graph theory | [Euler’s bridge problem](https://math.umd.edu/~jmr/HonorsSem/Konigsberg.pdf) preserved connectivity and discarded the shape of the riverbanks. He could then show why the walk was impossible. [Kőnig’s 1936 book](https://mathshistory.st-andrews.ac.uk/Biographies/Konig_Denes/) brought a much larger field together. | Find what can be discarded without changing the answer. An impossibility result can save a designer a great deal of work. |
| Statistics | [Fisher at Rothamsted](https://mathshistory.st-andrews.ac.uk/Biographies/Fisher/) developed methods for experimental design in agriculture. [UCL’s department](https://www.ucl.ac.uk/mathematical-physical-sciences/statistics/about-us/our-history) illustrates how teaching and research acquired a durable institutional home. | Specify comparisons and uncertainty before collecting results. Give others access to the methods and disclose the limits and ethical history of the work. |
| Physics | [Newton’s *Principia*](https://plato.stanford.edu/entries/newton-principia/) connected mathematical arguments to astronomical observations, opening discrepancies to further investigation. | Predict an observation before making it. Preserve the discrepancy when the world disagrees. |

The common achievement was making knowledge travel. A proof could be checked, a method taught, a prediction challenged. We should judge our progress by the independence of the people who can do those things.

## Where our contribution might lie

Design already has substantial mathematical and scientific traditions. Any claim to a contribution needs a comparison with them.

| Intellectual predecessor | What it contributes | Question for Style Science |
| --- | --- | --- |
| [Stiny and Gips, shape grammars](https://architecture.mit.edu/events/shape-computation-fifty-years-one-day-symposium) | Visual rules that generate and transform compositions | Can we say which transformations preserve an explicit requirement? |
| [Gero and Kannengiesser, situated function–behaviour–structure](https://www.johngero.com/publications/2004/04GeroKannengDesignStud.pdf) | Relationships among purpose, behavior, structure and context | Can we trace a change in context to the decisions that must be revisited? |
| [MacLean and colleagues, Questions, Options and Criteria](https://www.tandfonline.com/doi/abs/10.1080/07370024.1991.9667168) | A record of alternatives and their rationale | Can a changed measurement reopen the right decision without erasing its history? |
| [Card, Moran and Newell, Keystroke-Level Model](https://iiif.library.cmu.edu/file/Newell_box00072_fld05107_doc0001/Newell_box00072_fld05107_doc0001.pdf) | A scoped prediction of expert task time | Can a behavioral prediction retain its population and task assumptions when a design changes? |
| [Jiang and colleagues, ReverseORC](https://yuejiang-nj.github.io/Publications/2021CHI_ReverseORC/paper.pdf) | Inference of flexible layout constraints from observations at different sizes | Which competing explanations fit the same observations, and what would separate them? |
| [VizAssert](https://homes.cs.washington.edu/~mernst/pubs/verify-layout-pldi2018.pdf) | Verification and counterexamples for a formal model of web layout | Which conclusions hold throughout a modeled domain, and which require a fresh render? |

Our research hypothesis is that **connecting rationale, formal relationships, predictions and observed outcomes can help people transfer a decision between designs while detecting when its assumptions cease to hold**. Compare this approach against simpler methods at the same cost. If a checklist or a single existing technique performs as well, keep the simpler method and publish the limit.

These citations acknowledge intellectual contributions. They imply no affiliation or reuse of implementations. See [related work](RELATED-WORK.md) for further sources and attribution.

## A candidate mathematical language

For a stated task, audience, medium and environment, describe a design as

$$
D=(E,R,A,C,S).
$$

- **E** identifies elements by role. Two implementations may use different local identifiers for the same role.
- **R** records typed relationships such as order, containment, grouping and emphasis. Each type needs its own semantics.
- **A** assigns attributes with units and sources. Distinguish declared values from observed values.
- **C** records requirements and preferences, each with scope and authority. A constraint may come from a brief, an applicable standard or a technical limit.
- **S** records possible states. When behavior matters, supply a transition relation over states, actions and outcomes. A list of screens cannot establish reachability.

This is a proposal for discussion. The [experimental design language](evaluation/LANGUAGE.md) represents a subset. The tuple is neither a wire format nor a change to the released API.

| Operation | Notation | What must be stated |
| --- | --- | --- |
| Deconstruct | $X \mapsto \{D_1,\ldots,D_k\}$ | Which candidate models fit the observed artifact, what remains unidentified and what fresh observation would distinguish them. |
| Transform | $T(D,\theta)=D'$ | The permitted intervention, its preconditions and the properties it promises to preserve. |
| Compare | $\Delta(D_1,D_2)$ | The shared task, role mapping, units and evidence for each dimension. A difference need not be a distance metric. |
| Analyze change | $\partial M / \partial a_i$ | What is held fixed and where the derivative exists. Use finite differences for sampled values and explicit transitions for a mode switch. |
| Synthesize | $\min_{D\in\mathcal F}(f_1(D),\ldots,f_n(D))$ | The feasible set defined by hard constraints and the competing objectives. Report tradeoffs and infeasibility. A preference cannot waive a requirement. |

A diagram and an equation can describe the same artifact while omitting different facts. Require each representation to say what it loses. Reconstructing a plausible rule cannot establish the author's intent.

## What counts as knowledge?

Give each important claim a type, scope, source, assumptions, way to check it and a condition for revision. Keep the evidence with the claim when it travels to another tool.

| Claim | Example | What warrants it |
| --- | --- | --- |
| Definition | A row is a specified horizontal interval available to its children. | Clear meaning and consistent use. |
| Model assumption | Two boxes are rigid and share one row. | Explicit scope. Test the assumption against the artifact before applying the model. |
| Requirement | The complete amount must stay visible. | A named source of authority, such as the agreed brief. |
| Theorem | Under the lesson’s assumptions, two boxes fit exactly when their widths and required gap fit. | Deduction from the stated premises. A valid counterexample requires correction. |
| Observation | A particular render shows a 36 px overlap. | An identifiable artifact, method, environment, units and uncertainty. |
| Empirical model | A method predicts expert task time for specified tasks. | Out-of-sample prediction errors, replication and explicit limits. |
| Hypothesis | A second row reduces mistakes in reading the price. | A comparison that could yield a negative result. |
| Heuristic | Try wrapping before reducing type size. | Documented context, alternatives and exceptions. |
| Preference | A reader favors the compact version. | Evidence about that reader or a defined population. |

A successful test can confirm that an implementation handled an example. It cannot prove a general theorem. A proof can establish a property inside a model. It cannot establish that the model describes a person. Model agreement remains evidence about the models.

## Eight areas of inquiry

These areas organize questions. They make no claim to eight new branches of mathematics.

| Area | Central question | Starting mathematics or science |
| --- | --- | --- |
| Geometry | What fits, aligns, intersects or remains connected? | Geometry, topology, linear algebra |
| Algebra | Which transformations preserve a relationship? | Logic, sets, constraints, composition |
| Dynamics | What varies smoothly and what changes abruptly? | Calculus, discrete systems, sensitivity analysis |
| Information | What is repeated, lost or made accessible? | Probability and information theory, with an explicit encoding |
| Perception | Which differences can people detect under given conditions? | Psychophysics, color science, statistics |
| Behavior | Which actions, outcomes and recoveries are reachable? | Graphs, state transitions, behavioral science |
| Synthesis | Which alternatives remain feasible, and where must we choose? | Optimization, combinatorics, generative grammars |
| Experimentation | What evidence would change a decision? | Measurement theory, experimental design, inference |

## How knowledge earns a place here

Publish a citable version with authorship, prior work, assumptions, examples, counterexamples, known limits and corrections. Identify what was derived here, adapted from elsewhere or independently replicated. Label a working draft, a reviewed result and a conjecture distinctly.

For a computational result, supply the benchmark, environment, reference implementation and a route to reimplementation from the specification alone. Following the distinction illustrated by [ACM artifact evaluation](https://sigsim.acm.org/conf/pads/2024/blog/artifact-evaluation/), report separately whether another team used our artifacts or independently recreated the result. Two ports written by the same team test consistency.

For claims about people, define the population, task, outcomes, sampling and analysis before collection. Obtain appropriate review and consent, protect participants, and retain aggregate negative and inconclusive results. Publish only material we have permission to share.

### Contribute a result or a correction

Open a [research issue](https://github.com/jongos/style-science/issues) or propose a change to the relevant lesson. A small, reproducible counterexample is welcome. Use public or synthetic material and answer the questions that apply.

1. **Claim.** Which version, proposition or decision are you examining? What kind of claim is it?
2. **Scope.** Which assumptions, units, roles, population and conditions matter?
3. **Method.** What did you derive or change? What simpler alternative did you compare? Which sources informed the work?
4. **Result.** What did you predict, what happened and how could someone check it independently? Include exceptions and unknowns.
5. **Consequence.** Which conclusion, example, skill instruction or executable check should change? Which should stay the same?

A textbook exercise, an independent implementation, a failed replication and a critical paper can each move the discipline forward. The strongest evidence of progress would be a student we have never met using a principle we helped establish to solve a problem we never considered.
