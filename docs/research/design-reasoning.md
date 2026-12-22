# When does a design decision travel?

*Style Science and the limits of evidence in design reasoning*

**Style Science Research Project** · Working paper 01 · Version 0.1 · 22 December 2026 · Draft for criticism

[Edit in Word](design-reasoning.docx) · [Read the illustrated PDF](../../output/pdf/style-science-working-paper-01.pdf) · [Mathematical companion](language.md) · [Foundations and intellectual history](../../FOUNDATIONS.md)

## Abstract

A designer moves a payment button below a price. A second designer reuses the solution on a booking form. What, exactly, did the second designer inherit? The decision, the reason for it and the evidence that it worked have different lives. A relationship between widths may still hold after the words, typeface and renderer change. A measurement of the original page belongs to that particular page.

We propose **design reasoning** as the study of which conclusions survive a change in a design, its purpose or its conditions of use. We describe a record connecting a protected requirement to a model, an intervention and observations that could overturn the decision. We derive a conditional test for a continuous range of widths using a classical bound on variation. We show why an equally plausible layout can defeat a test at a handful of widths and specify a comparison against simpler records.

The mathematical argument establishes a limit under stated assumptions. A replay of a synthetic checkout illustrates a separate failure during delivery. Whether the proposed record improves decisions in unfamiliar work remains an open empirical question.

## 1. The unit of inquiry

Imagine two tickets with the same printed price. On one, the price shares a line with a departure time. On the other, it sits beside a payment action. Aesthetically they may be twins. When space runs out, the first may allow the time to move. The second may require that a person see the total immediately before paying.

We take the **decision under stated conditions** as the unit of inquiry. Its description must let a later reader ask what had to remain true, what else could have been done and which new fact would change the answer.

Our first question is deliberately small. When do observations at selected widths justify a conclusion over every width in a range? The answer gives an agent a reason to investigate, a reason to stop and, sometimes, a reason to say it cannot tell.

## 2. Where earlier work leaves us

A claim of novelty here faces a serious obstacle. Design researchers already have languages for explaining decisions, inferring rules and verifying properties. The burden is to show that joining those activities improves a particular decision.

**Rationale.** MacLean and colleagues [1] organized design space around questions, options and criteria, explicitly addressing redesign and reuse. Lee and Lai [2] examined the expressive power of representations for decisions and their justification. Someone using either approach could record an assumption about a price label. Merely adding a field named “reason” would duplicate work these traditions already support.

**Inference and verification.** ReverseORC [3] reconstructs flexible layout constraints from examples at different sizes. ReDeCheck [4] investigates responsive layout faults across widths. VizAssert [5] expresses layout requirements formally and can return a counterexample within its supported rendering model. A specialized verifier may answer a geometry question more directly than our record can.

**Argument and evidence.** Assurance cases [6] connect claims to arguments, context and evidence. That tradition offers a strong comparison for any proposal to carry the justification for a decision between teams.

**Our proposed contribution.** Give the person receiving a design an explicit way to distinguish a reusable deduction, a measurement tied to an artifact and an unresolved judgment. Ask whether this distinction helps them reopen precisely the claims affected by a change. The contribution would be the demonstrated value of this practice in design work. The record alone does not establish it.

The closest baseline for our first study is a rationale record with access to the same measurements and verifier. It must be allowed to win. If ordinary rationale plus verification already preserves the right judgments at equal or lower cost, the case for an additional formalism weakens.

## 3. What should survive a revision?

The [mathematical companion](language.md) describes a design using elements, relationships, attributes, constraints and states. A decision sits outside that description. It relates an earlier design to a proposed transformation under a brief.

Consider a price box 188 CSS pixels wide and a payment button 160 wide. The row has 312 pixels. The full amount and minimum type size are protected. The single row is a preference. We can now write four different statements about the same decision.

**Requirement.** The payable amount must remain visible in the confirmation state. The brief is the authority. A new brief can alter that obligation.

**Deduction.** Two rigid intervals with disjoint interiors require at least their combined width. The row is short by 36 pixels before any gap. Moving the boxes horizontally cannot solve the problem. The deduction survives a change of currency if we substitute the new widths and check that the premises still apply.

**Intervention.** Allow the action to move to a second row. This changes the layout model. It also creates a new question about vertical space. Shrinking the amount is inadmissible if it breaks the minimum type size.

**Observation.** A renderer measured zero intersection on the revised checkout at 360 pixels. That fact stays in the history. It cannot by itself establish the result for a translated label, a different artifact or an unseen width. A statement about fewer payment errors would require a separate study with people.

This distinction matters even when a visible design stays the same. A font substitution may preserve the border boxes and change the ink inside them. A legal change to the required label may invalidate a text check without moving a single pixel. Reconsider the claims that depended on the changed fact. Keep the earlier evidence available for inspection.

## 4. A limit and a conditional guarantee

Let m(w) be signed horizontal clearance at width w. Subtract the required gap from the distance between the first box’s right edge and the second box’s left edge. Nonnegative values meet this one requirement. Hold the artifact, state, environment and measurement rule fixed apart from width.

**Impossibility without restrictions.** Suppose two allowed layouts can agree at every tested width while one fails only at an untested width. A procedure receiving those observations gets identical input in the two cases. It cannot correctly certify the whole range for one and reject the other. An extra layout rule activated only at 395 pixels supplies just such a counterexample to tests at 360, 768 and 1,440.

**A restricted model.** On a closed interval [a, b] with a < b, suppose we have independent grounds for a constant K ≥ 0 such that the magnitude of any change in clearance is at most K times the absolute change in width. This is a Lipschitz bound. Let p and q be exact clearances at a and b. They must satisfy |p − q| ≤ K(b − a).

**Proposition.** Among all real-valued functions consistent with those endpoints and that bound, every function is nonnegative throughout the interval exactly when

> p + q ≥ K(b − a).

**Proof.** At any interior width w, the two endpoint bounds give

> m(w) ≥ max { p − K(w − a), q − K(b − w) }.

For K positive, compatibility puts the intersection of these two lines inside the closed interval. Their maximum reaches its minimum there, at (p + q − K(b − a)) / 2. The maximum itself has variation bounded by K and matches both endpoints. It therefore witnesses the worst case. For K zero, compatibility forces a constant function and the same test applies.

This is an application of classical Lipschitz extension theory [7]. A negative lower bound permits a failing function in this model class. It does not establish an observed defect or guarantee that a particular renderer can realize that function.

## 5. Which measurement buys information?

Take a hypothetical row between 400 and 420 CSS pixels. Both endpoints have 8 pixels of clearance. Suppose an independently verified layout rule bounds the change in clearance by one pixel per pixel of width.

**Two observations.** The worst compatible clearance is (8 + 8 − 20) / 2 = −2 pixels. A constant clearance of 8 and a V-shaped clearance falling to −2 at 410 both fit the evidence. The range remains unknown.

**One more observation.** At 410 the adversarial alternative reaches its minimum. Suppose we measure 4 pixels there. The two shorter intervals now each have a lower bound of (8 + 4 − 10) / 2 = 1 pixel. Under the stated premises the requirement holds throughout. If the measured value were −2, that observation would instead establish a failure.

A media query, line wrap or font substitution can break the assumed bound. Estimating K from the same three observations cannot exclude a steeper change elsewhere. Without independent grounds for K, the three measurements are still useful at those widths. The generalization must be withdrawn.

**A separate observation from the repository.** The [checkout replay](../../evaluation/checkout-repair/README.md) [8] uses saved browser measurements. At 360, 768 and 1,440 pixels, the original overlap areas were 1,728, 0 and 0 square CSS pixels. The wrapped final measured zero at all three. A deliberately broken final still measured zero on mobile and 2,784 on desktop. A successful preview could have concealed that regression.

Those are intersection areas from a constructed fixture. They supply neither signed clearance at the hypothetical endpoints nor a verified variation bound. The distinction is practical. A tool that reports zero overlap has discarded how much space remains before a collision.

## 6. How the proposal could fail

Our empirical hypothesis is that making dependencies explicit improves decisions when an existing design changes. The following is a proposed comparison. No participants have been recruited and no performance advantage is claimed.

**Cases.** Freeze independent design families before evaluation. Include flexible rows, longer translations, fallback fonts, narrow mode switches, a booking form, a printed ticket with native units and unchanged controls. Hold out entire families. Keep the checkout and the examples in this paper for instruction only.

**Conditions.** Give each reviewer the same brief, alternatives, artifact history, measurements, verifier and budget. Compare a checklist, a questions-options-criteria record with verification, and the same record with explicit links from premises to claims. Include a control with the same facts and length but no dependency links. Charge preparation and review time to each method. If human reviewers are involved, preregister and obtain appropriate review before collection.

**Decisions.** For each target claim, require one of three answers. Carry it forward under a justified argument, reject it with a counterexample, or request evidence and identify what is missing. Freeze answers for synthetic cases by construction or exhaustive evaluation of a finite domain. Have independent reviewers adjudicate ambiguity before revealing the method. Keep genuinely unresolved cases visible.

**Analysis.** Count false assurances per invalid or unresolved claim, correct transfers per valid claim, needless rechecks, missed regressions, abstentions and cost. Pair methods within families and estimate uncertainty at the family level. An always-abstain method must receive zero credit for correct transfers. Predeclare sample size, acceptable loss in transfer rate, minimum useful reduction in false assurance and stopping rules before the first held-out case.

**Decision rule.** Retain the extra structure only if it reduces false assurance beyond the predeclared margin, preserves transfer within tolerance and stays within budget. If removing the links changes nothing, credit the underlying facts. A tie or inadequate precision leaves the claimed benefit unestablished.

## 7. What would count as progress?

A transferable argument must tell the next designer where it ends. The two-box proof can travel to a printed timetable. Browser measurements stay with the checkout. The judgment that a second row is more readable remains open until readers have been studied.

Style Science is the research program. The Generative Design Canvas is its computational instrument. Dazzler is its applied skill [9]. A designer can use the argument without any of them. Independent criticism should begin with the strongest alternative explanation, a counterexample to the premises or a simpler way to reach the same decision.

**Status and materials.** This position paper has not undergone peer review. The checkout is a replay of authored fixtures. The clearance example is a mathematical construction. The proposed comparison awaits a separate protocol and independent evaluation.

## References

1. A. MacLean, R. M. Young, V. M. E. Bellotti and T. P. Moran (1991). [Questions, Options, and Criteria: Elements of Design Space Analysis](https://www.tandfonline.com/doi/abs/10.1080/07370024.1991.9667168). Human–Computer Interaction 6, 201–250.
2. J. Lee and K.-Y. Lai (1991). [What’s in Design Rationale?](https://users.cs.northwestern.edu/~paritosh/papers/sketch-to-models/LeeWhatsInDesignRational1991.pdf). Human–Computer Interaction 6. DOI 10.1080/07370024.1991.9667169.
3. Y. Jiang, W. Stuerzlinger and C. Lutteroth (2021). [ReverseORC: Reverse Engineering of Resizable User Interface Layouts with OR-Constraints](https://yuejiang-nj.github.io/Publications/2021CHI_ReverseORC/paper.pdf). CHI.
4. T. A. Walsh, G. M. Kapfhammer and P. McMinn (2017). [ReDeCheck: An Automatic Layout Failure Checking Tool for Responsively Designed Web Pages](https://philmcminn.com/publications/walsh2017a.pdf). ISSTA.
5. P. Panchekha, A. T. Geller, M. D. Ernst, Z. Tatlock and S. Kamil (2018). [Verifying That Web Pages Have Accessible Layout](https://homes.cs.washington.edu/~mernst/pubs/verify-layout-pldi2018.pdf). PLDI.
6. C. M. Holloway. [Understanding Assurance Cases, Module 1: Foundation](https://shemesh.larc.nasa.gov/arg/uac-module1-foundation.pdf). NASA Langley Research Center.
7. [Lipschitz Extension Problem](https://mathworld.wolfram.com/LipschitzExtensionProblem.html). Wolfram MathWorld. Apply the McShane upper extension to the negated measurements to obtain the lower bound.
8. Style Science. [The missing digit](https://github.com/jongos/style-science/tree/33af27ab71fa4733294c5356e2f416d01bc338ad/evaluation/checkout-repair). Synthetic fixture, replay and measurement limits.
9. Dazzler. [Project description and credits](https://github.com/jongos/Dazzler/blob/cbcb17ca57f1036ee2dc78467c5baa3fe9ace86b/README.md). See also the [Style Science provenance record](../../knowledge/README.md).

**Suggested citation.** Style Science Research Project (2026). *When does a design decision travel? Style Science and the limits of evidence in design reasoning.* Working paper 01, version 0.1. Cite the repository revision consulted.
