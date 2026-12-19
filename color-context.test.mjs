import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { resolvePython } from './tools/python.mjs';
import { referenceColorThresholds } from './color-context.mjs';
import { context, cases } from './evaluation/color-context/fixtures.mjs';
import { compare } from './evaluation/color-context/compare.mjs';

test('color context: predeclared reference reconstruction retains direct fit', () => {
  const result = compare();
  assert.equal(result.rows.length, 36);
  assert.equal(result.winner, 'direct');
  assert.ok(result.metrics.direct.mean < .04);
  assert.ok(result.metrics.direct.maximum < .14);
  for (const row of result.rows) {
    const output = referenceColorThresholds({ mark: row.mark, sizeDegrees: row.sizeDegrees, context });
    assert.equal(output.thresholds[row.axis], row.predictions.direct);
  }
  // Independently hand-calculated anchors, not imported evaluation coefficients.
  assert.equal(referenceColorThresholds({ mark: 'points', sizeDegrees: .25, context }).thresholds.a, 15.849);
  assert.equal(referenceColorThresholds({ mark: 'long-lines', sizeDegrees: .1, context }).thresholds.L, 10.73);
});

test('color context: geometry changes thresholds without granting perceptual passes', () => {
  for (const mark of ['points', 'long-lines']) {
    const sizes = mark === 'points' ? [.25, .5, 1, 2] : [.05, .1, .2, .35];
    let previous;
    for (const sizeDegrees of sizes) {
      const result = referenceColorThresholds({ mark, sizeDegrees, context });
      for (const axis of ['L', 'a', 'b']) {
        assert.ok(result.thresholds[axis] > 0);
        if (previous) assert.ok(result.thresholds[axis] < previous[axis]);
      }
      previous = result.thresholds;
      assert.equal(result.perceptualVerdict, 'unknown');
      assert.equal(result.accessibilityVerdict, 'unknown');
      assert.equal(result.aestheticVerdict, 'unknown');
      assert.equal(result.releaseEligible, false);
    }
  }
});

test('color context: unsupported and malformed contexts abstain', () => {
  for (const c of cases) {
    const result = referenceColorThresholds(c.input);
    assert.equal(result.status, c.expected, c.id);
    if (c.expected === 'unknown') assert.equal(Object.hasOwn(result, 'thresholds'), false, c.id);
  }
  for (const sizeDegrees of [NaN, Infinity, -Infinity]) {
    assert.equal(referenceColorThresholds({ mark: 'points', sizeDegrees, context }).status, 'unknown');
  }
});

test('color context: JSON-contract JS and Python parity', () => {
  const inputs = cases.map(c => c.input);
  const result = spawnSync(resolvePython(), ['-X', 'utf8', '-c',
    'import json,sys; from color_context import reference_color_thresholds; print(json.dumps([reference_color_thresholds(v) for v in json.load(sys.stdin)]))'],
  { encoding: 'utf8', input: JSON.stringify(inputs), timeout: 30000, windowsHide: true });
  assert.equal(result.status, 0, result.stderr);
  const actual = JSON.parse(result.stdout);
  const expected = inputs.map(referenceColorThresholds);
  for (const [i, value] of actual.entries()) {
    if (value.thresholds) {
      for (const axis of ['L', 'a', 'b']) assert.ok(Math.abs(value.thresholds[axis] - expected[i].thresholds[axis]) < 1e-12);
      value.thresholds = expected[i].thresholds;
    }
    assert.deepEqual(value, expected[i], cases[i].id);
  }
  assert.equal(actual.length, expected.length);
});

test('color context: saved comparison and source hashes reproduce', () => {
  const saved = JSON.parse(readFileSync(new URL('./evaluation/color-context/report.json', import.meta.url)));
  const result = compare();
  assert.deepEqual(saved.rows, result.rows);
  assert.deepEqual(saved.metrics, result.metrics);
  assert.equal(saved.winner, result.winner);
  assert.equal(saved.releaseEligible, false);
  const contexts = cases.map(c => ({ ...c, result: referenceColorThresholds(c.input), alwaysPredictStatus: 'computed' }));
  assert.deepEqual(saved.contexts, JSON.parse(JSON.stringify(contexts)));
  assert.equal(saved.contextSummary.guardedCorrect, cases.length);
  for (const [name, expected] of Object.entries(saved.sources)) {
    assert.equal(createHash('sha256').update(readFileSync(new URL(name, import.meta.url))).digest('hex'), expected, name);
  }
});
