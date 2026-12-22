# Style Science roadmap

**Establish an open, teachable discipline of design reasoning.** A stranger should be able to learn a principle, challenge it, apply it to a new problem and contribute a correction without our help.

This is the sole active product, research and release plan. The [foundational essay](FOUNDATIONS.md) explains the direction and its intellectual predecessors. The [first lesson](docs/elements/01-what-fits.md) shows the standard we want to meet. The work remains a research program. Academic recognition and human benefit are outcomes to investigate.

## Two commitments at every stage

1. **Independent scholarship and computation.** A person can study the work on paper. Anyone who wants executable checks can run the dependency-free [core](README.md#try-the-core) in JavaScript or Python without installing a skill or calling a paid service.
2. **Applied through Dazzler.** [Dazzler](https://github.com/jongos/Dazzler) is the Style Science skill. It applies findings and contributes practical questions. Maintain one skill in Dazzler. The Generative Design Canvas (GDC) is the shared computational instrument. Other hosts may adopt a reviewed subset through the independent [consumer contract](CONSUMER.md). Preserve native checks, explicit capabilities, previous pins and rollback. A research draft never silently becomes a host requirement.

Accept research that clarifies a question, exposes a limit, supports a reproducible decision or helps someone teach the method. Maintenance that protects either commitment remains necessary even when it produces no new research. For every proposed feature ask which claim, problem or user decision would be weaker without it.

## First priority — What can a finite test establish?

A phone and a desktop can both pass while a width in between fails. Under which assumptions can a finite set of observations support a claim about an entire range? This question connects a mathematical proof to a decision an agent makes every day.

| Step | Deliverable | Evidence needed to advance |
| --- | --- | --- |
| 1 · State the problem | **Draft available.** [Lesson 1](docs/elements/01-what-fits.md) gives a two-box proof, a counterexample and a restricted monotonic case. | An independent reader can identify every premise, reproduce the proof and explain where it fails. |
| 2 · Test the model | Review the exploratory work on adaptive widths. Predeclare a new comparison on unseen layout families, including flexible widths, text changes, zoom, font fallback, translated labels and unrelated faults. | Compare fixed, predicted and combined probes with explicit render budgets. Count detected faults, misses, false alarms, unknowns and cost. Record actual viewing conditions. Keep required probes even if targeted ones win. |
| 3 · Test transfer | Give a second team the specification, a booking form and a non-web example with different units. Withhold our implementation initially. | Publish disagreements, missing assumptions, independent results and corrections. Do not generalize a browser result to print without native evidence. |
| 4 · Teach and apply | Revise the lesson and optional GDC checks according to the evidence. Propose supported applications to Dazzler. | Someone outside the project solves and explains a new case. Both existing use paths still work. |

Use the [saved checkout comparison](evaluation/checkout-repair/README.md) as a worked example. It is already familiar to us and cannot serve as an unseen evaluation set.

## Six initiatives, in order of dependence

### 1. Define the field

**Working paper 0.1 available for criticism.** [When does a design decision travel?](docs/research/design-reasoning.md) develops the [essay](FOUNDATIONS.md) into a testable proposal. Next, obtain independent criticism of the closest baseline, the finite-test argument and the transfer experiment. Record objections and corrections before claiming an advantage.

**Advance when** another researcher can state the question, name the closest prior method and propose a comparison capable of showing that our approach adds nothing.

### 2. Formalize a language

**Draft 0.1 available for review.** The [mathematical language](docs/research/language.md) defines objects, operations and evidence, then maps them to the [experimental representation](evaluation/LANGUAGE.md). Next, have two independent readers encode the same task, compare results and record ambiguities before considering a runtime change.

**Advance when** two independent descriptions of the same case agree on required facts or expose a precise ambiguity. Include a counterexample for every proposed invariant. Never give a convention the status of an axiom without stating its scope.

### 3. Build a collection of problems

Use the ten problems below as the first teaching and research collection. For each, record the premises, simplest applicable method, worked instance, counterexample, remaining question and sources. Label familiar results as applications. Invite proof review before claiming novelty.

| Problem | First question | Existing evidence or next investigation |
| --- | --- | --- |
| Minimum space | What is the smallest feasible region? | [Two-box proof](docs/elements/01-what-fits.md) and an impossible case |
| Preservation | What must survive a transformation? | [Checkout regression](evaluation/checkout-repair/README.md) and proposed revision history |
| Equivalence | Which representations mean the same thing? | [Station boards](DESIGN-REASONING.md), renamed roles and redundant order declarations |
| Reconstruction | Which rules explain the same observations? | Competing layout, spacing and type hypotheses tested at fresh conditions |
| Divergence | Can we distinguish a new workflow from a restyle? | Matched tasks, order changes, neutralized styling and a missing capability |
| Sensitivity | Where does a small change matter most? | The width boundary, mode switches and [color in context](evaluation/color-context/README.md) |
| Minimal repair | Which permitted change resolves a conflict? | [Bounded repair](evaluation/constraint-repair/README.md), clean controls and infeasibility |
| Competing objectives | When must we sacrifice one benefit for another? | Density versus visibility, with required content held fixed |
| Recoverability | Can someone resume or undo a task? | State transitions, interruption and recovery with identical permissions |
| Originality | What is new relative to a specified collection? | Host-controlled histories, coupled recipe labels and independent task quality |

**Advance when** each problem has a reviewable answer or a precisely stated open question. A proof of impossibility, failed replication or abstention can be a useful result.

### 4. Establish standards for evidence and publication

Use the [claim types](FOUNDATIONS.md#what-counts-as-knowledge) from the first investigation onward. Before testing, freeze the question, alternatives, baseline, units, holdouts, cost ceiling, minimum useful effect, uncertainty analysis and stop rule. Keep variants from one design family together. Report denominators, negative outcomes, ties and unsupported cases. Preserve the observations needed for audit within privacy and licensing constraints.

For human claims, preregister the population, sampling, exclusions, randomization, measures and analysis. Obtain appropriate review and consent before collection. Separate detection, task success, preference and perceived originality. Model votes have a different evidentiary scope.

**Advance when** a reviewer can reproduce the reported comparison and another team can attempt it from the specification alone. Identify the version, authors, sources, limitations and corrections. Seek peer review in design research, HCI or formal methods according to the actual contribution.

### 5. Implement only what improves a decision

Use GDC to expose testable calculations and counterexamples. Compare each addition with a simpler baseline under equal conditions. Carry the brief, evidence, alternatives and grounds for reconsideration into a [decision record](REASONING.md). Test original, preview and final artifacts. Stop on missing evidence, a regression, an unresolved tradeoff or exhausted budget. The host controls authorized edits.

**Advance when** a change improves the target outcome without sacrificing a hard requirement, hiding an unknown or introducing unjustified cost. Meet the two maintenance checks below before promotion. Leave experimental instruments opt-in.

### 6. Teach, invite criticism and support independent adoption

Develop *The Elements of Style Science* as five open volumes. Begin with [I. Mathematical foundations](docs/elements/01-what-fits.md), then II. Analysis of existing designs, III. Dynamics and change, IV. Synthesis and V. Experimental methods. Each lesson should work without software and include a diagram or worked example, assumptions, an exercise, a counterexample, sources and an unresolved question.

**Advance when** an instructor can teach the material unaided and students can transfer it to a new problem. Track independent implementations, replication attempts, corrections and course use separately from downloads and citations. Teaching can begin before the theory is complete.

## Maintenance checks for both uses

| Path | Verification before changing it |
| --- | --- |
| Independent use | Work the lesson without software. Try an infeasible row, a valid control and a case with missing evidence. Require an explanation, a reason to keep or change the design and an explicit limit. Test the portable core in both languages without a host. |
| Downstream | Verify the [distribution manifest and archive](PACKAGING.md), source identity, notices, parity, capability negotiation, native checks and rollback. Confirm existing pins remain intact. Record local and CI evidence separately. A consumer chooses whether to upgrade. |

[Issue #18](https://github.com/jongos/style-science/issues/18) remains the downstream investigation. The [100-brief screen](evaluation/matched/screen.json) measured retrieval with zero designs generated. The [matched generation protocol](evaluation/matched/PROTOCOL.md) controls any later generation comparison. Keep Jev paused. No plan here authorizes hosted calls, human studies, deployment or changes to a downstream installation.

## Disposition of earlier work

- **Carry forward** the proofs, decision records, comparative examples, control cases, provenance and contradictions. Evaluate the unfinished work on boundary probes, trace comparisons, relationship normalization, retention and effective diversity under the problems above. Treat local prototypes as candidates until reviewed.
- **Defer** broad token support, retrieval expansion, additional renderers and autonomous refinement until a named problem exposes a gap and native evidence is available. Typography, color, hierarchy and layout are test cases within the program.
- **Retire** universal beauty scores, a fixed originality threshold, automatic aesthetic winners, endless recipe votes, serialization contests, duplicate verification systems and repairs that stop at the first passing check. Preserve historical evidence, including failed approaches.
- **Supersede** the feature-first sequence. The [release backlog](evaluation/RELEASE-ROADMAP.md), [reasoning plan](RESEARCH-PLAN.md) and [mathematical research plan](evaluation/MATHEMATICAL-RESEARCH-PLAN.md) remain historical records. Frozen protocols govern their own comparisons only.
