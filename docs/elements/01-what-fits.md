# The Elements of Style Science

**Volume I · Mathematical foundations · Lesson 1 · What fits?**

A customer is about to pay. The button covers the last zero of the total. An engineer suggests making the amount smaller. A designer suggests a second row. What can we settle before choosing?

By the end of this lesson you should be able to prove a limit, construct a counterexample and identify a question that requires evidence from people. Pencil and paper are enough.

## 1. Draw the model

The viewport is 360 CSS pixels wide. Its outer margins are 24 each. The price box is 188 wide and the button is 160 wide. Both are 48 high and share the same top edge.

```text
Available row     0                                    312
                  |--------------------------------------|
Price             |----------------------| 188
Button                         152 |---------------------|
                                   |-----|
                                  36 overlap
```

Lengths are measured from the left edge of the row. The picture is schematic. The price ends at 188 and the button starts at 312 − 160 = 152. In this placement the overlap is 36 × 48 = 1,728 square CSS pixels.

## 2. Prove a limit

**Proposition.** Two rigid horizontal intervals of positive lengths $a$ and $b$, in that order, fit entirely inside a row of length $L$ with a gap of at least $g \geq 0$ if and only if

$$
L \geq a+b+g.
$$

Assume positions are free to vary inside the row. Touching edges are permitted when the gap is zero. Include any required internal padding in the box lengths.

**Necessity.** If the first interval starts at $x \geq 0$, the second must start no earlier than $x+a+g$. Its right edge is at least $x+a+g+b$. That edge must be at most $L$, so $a+b+g \leq L$.

**Sufficiency.** Place the first interval at zero and the second at $a+g$. The second ends at $a+g+b$, which lies inside the row or touches its boundary. This exhibits a valid placement.

The row offers 312. The minimum is 348 even with no gap. No rearrangement **within this model** solves the problem. This elementary application of interval geometry is a teaching example. We claim no new mathematical result.

## 3. Change an assumption

With the same margins, the required viewport width is 396. For the placement drawn above, near that threshold the overlap area as a function of viewport width $W$ is

$$
A(W)=48\max(0,396-W).
$$

Just below 396, the slope is −48 square CSS pixels per CSS pixel. Just above, it is zero. There is no single derivative at the corner. A discrete sample at 395 gives 48 square pixels. At 396 it gives zero.

This formula assumes the same row, fixed margins, shared height and opposing anchors, with the price beginning and ending no farther right than the corresponding button edges. Changing to a second row changes the model. Measuring a few widths cannot tell us which rule an unseen layout will use.

## 4. Challenge the evidence

**Proposition.** If a domain contains an untested width and permitted layouts can behave differently at that width alone, passing every sampled width cannot certify the whole domain.

**Counterexample.** One layout stacks the button at all widths where the row cannot fit. Another behaves identically except that it puts both boxes back in one row at 395. Both pass at 360, 768 and 1,440. Only the second fails at 395. A procedure seeing only those three observations receives identical evidence for two different answers.

**When can a finite test suffice?** Suppose the row length is known to be nondecreasing throughout a closed width interval, the objects and minimum gap are fixed, and the placement rule keeps them separated whenever feasible. The smallest width then gives the least available room. If the inequality holds there, it holds throughout. Establish the premises independently. Three successful renders cannot prove monotonicity.

## 5. Make a decision

If the brief protects the full amount and the type size, try a second row. Check the new vertical space, visibility, focus order, enabled action and every previously passing condition. Keep the original when a proposed change cannot be verified. A claim about whether customers make fewer errors requires a separate task study.

[Inspect the saved checkout observations](../../evaluation/checkout-repair/README.md) or run `node evaluation/checkout-repair/replay.mjs` from the source checkout. The replay checks recorded observations. It does not create a new render.

## Exercises

1. The brief adds a 12 px gap. What is the minimum viewport width? Now add a fixed 16 px icon as a third item with no extra gap. What changes?
2. A rule stacks the button through 390 px inclusive. At which integer widths will the original two objects overlap with a zero minimum gap and opposing anchors? Pick a single additional probe.
3. A colleague says “the button is easier to find because it no longer overlaps the price.” Separate the observation from the hypothesis. What would you measure?
4. Transfer the proof to a train departure and platform label inside a printed timetable. Name one assumption that must be checked again.

<details>
<summary>Worked answers and assessment guide</summary>

1. 48 + 188 + 160 + 12 = **408 px**. If the icon consumes a further 16 px, the new minimum is **424 px**. An icon already inside the measured button would add nothing. Credit students who identify this distinction.
2. **391–395 inclusive.** At 395 the overlap is one pixel wide. At 396 the edges touch. Any probe inside the failing interval catches this constructed example.
3. The measured fact is a change in box intersection at a specified width. Easier discovery is a hypothesis. Compare time to locate the action and errors under matched tasks with intended users. State how to handle failures to find it. A preference vote alone cannot answer the question.
4. Use the same units throughout and measure the actual printed boxes. Font substitution, fixed columns or an unbreakable label may change the premises. Accept any concrete assumption with a way to check it.

</details>

**For instructors.** Ask learners to produce a layout that defeats their own test. Assess the assumptions, proof, counterexample and evidence boundary separately. A correct number with an unjustified universal claim is incomplete.

[Foundations](../../FOUNDATIONS.md) · [Research roadmap](../../ROADMAP.md)
