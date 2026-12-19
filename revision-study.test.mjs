import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { prepareRevisions, revisionRequest, assessRevision, revisionCode } from './revision-study.mjs';
import { runRevisionStudy } from './revision-runner.mjs';
import { createJevTransport, jevEndpoint } from './tools/jev-transport.mjs';
import { resolvePython } from './tools/python.mjs';

const example = JSON.parse(readFileSync(new URL('./examples/revision-study.json', import.meta.url)));
const clone = x => structuredClone(x);
function response(request, model = 'jev-1.13.0') {
  return { model, usage: { input_tokens: 100, output_tokens: 20 },
    answers: Object.fromEntries(Object.entries(request.questions).map(([variant, q]) => {
      const choice = Object.keys(q.criteria).find(k => q.criteria[k].startsWith('The proposed revision'));
      return [variant, { type: 'choice', choice, probabilities: Object.fromEntries(Object.keys(q.criteria).map(k => [k, k === choice ? .98 : .01])), confidence: .95 }];
    })) };
}

test('revision study generates all three exact distinct bounded counts deterministically', () => {
  for (const count of [100, 1000, 10000]) {
    const plan = prepareRevisions(example, count);
    assert.equal(plan.candidates.length, count);
    assert.equal(new Set(plan.candidates.map(c => JSON.stringify(c.design))).size, count);
    assert.deepEqual(plan, prepareRevisions(example, count));
    assert.ok(plan.candidates.every(c => JSON.stringify(c.design) !== JSON.stringify(plan.baseline)));
  }
});

test('source is language-agnostic text; unvaried values and code remain untouched', () => {
  const spec = clone(example);
  spec.code['server.js'] = 'process.exit(99); /* {{gdc.text}} */';
  spec.code['app.py'] = 'raise RuntimeError("Never executed") # {{gdc.text}}';
  spec.code['theme.rs'] = '// {{gdc.text}}';
  delete spec.vary.accent;
  const before = clone(spec);
  const plan = prepareRevisions(spec);
  assert.deepEqual(spec, before);
  for (const c of plan.candidates) assert.equal(c.design.accent, spec.baseline.accent);
  assert.equal(revisionCode(plan, plan.baseline)['app.py'], 'raise RuntimeError("Never executed") # Project status');
  spec.code['app.py'] = 'changed';
  assert.ok(plan.code['app.py'].startsWith('raise'));
});

test('bad submissions cannot silently shrink, duplicate or expand the experiment', () => {
  for (const mutate of [s => s.vary = { text: ['only one'] }, s => s.seed = true,
    s => s.vary.foreground = ['#ffffff', '#FFFFFF'], s => s.baseline.fontSizePx = true,
    s => s.vary.inject = ['x'], s => s.requirements.minContrast = NaN,
    s => s.code['../secret.py'] = 'text', s => s.code['theme.css'] = 'no placeholders',
    s => s.code.extra = '{{gdc.secret}}', s => s.apiKey = 'not-allowed']) {
    const spec = clone(example); mutate(spec); assert.throws(() => prepareRevisions(spec));
  }
  for (const count of [0, 99, 10001, '100']) assert.throws(() => prepareRevisions(example, count));
});

test('Python reproduces the 10000-revision generator and literal code substitution', () => {
  const run = spawnSync(resolvePython(), ['-X', 'utf8', '-c',
    'import json,sys; from revision_study import prepare_revisions,revision_code; p=prepare_revisions(json.load(sys.stdin),10000); print(json.dumps(dict(plan=p,code=revision_code(p,p["baseline"]))))'],
  { input: JSON.stringify(example), encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, timeout: 30000 });
  assert.equal(run.status, 0, run.stderr);
  const actual = JSON.parse(run.stdout);
  const expected = prepareRevisions(example, 10000);
  for (const [i, c] of actual.plan.candidates.entries()) {
    assert.ok(Math.abs(c.tokenChecks.contrast - expected.candidates[i].tokenChecks.contrast) < 1e-12);
    c.tokenChecks.contrast = expected.candidates[i].tokenChecks.contrast;
  }
  assert.deepEqual(actual.plan, expected);
  assert.deepEqual(actual.code, revisionCode(expected, expected.baseline));
});

test('JS/Python reject the same malformed submissions', () => {
  const inputs = [clone(example)];
  for (const mutate of [s => s.schemaVersion = true, s => s.seed = true,
    s => s.code = null, s => s.code['/absolute.py'] = 'x', s => s.code = { 'x.py': '{{gdc.unknown}}' },
    s => s.requirements.minContrast = null, s => s.requirements.minFontSizePx = true,
    s => s.baseline.text = '', s => s.baseline.foreground = '#fff',
    s => s.vary.fontFamily = ['A', 'A'], s => s.vary.fontFamily = [],
    s => s.vary = { text: ['single'] }, s => s.model = 'other-provider']) {
    const spec = clone(example); mutate(spec); inputs.push(spec);
  }
  const run = spawnSync(resolvePython(), ['-X', 'utf8', '-c',
    'import json,sys\nfrom revision_study import prepare_revisions\ndef valid(s):\n try: prepare_revisions(s); return True\n except (ValueError,TypeError): return False\nprint(json.dumps([valid(s) for s in json.load(sys.stdin)]))'],
  { input: JSON.stringify(inputs), encoding: 'utf8', timeout: 30000 });
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(run.stdout), inputs.map(s => { try { prepareRevisions(s); return true; } catch { return false; } }));
});

test('model preferences need pinned identities, sensitivity and confidence; never release eligibility', () => {
  const plan = prepareRevisions(example);
  const packet = revisionRequest(plan, plan.candidates[0]);
  const good = response(packet.request);
  assert.equal(assessRevision(packet, good).retained, true);
  assert.equal(assessRevision(packet, good).assessment.releaseEligible, false);
  assert.equal(assessRevision(packet, response(packet.request, 'jev-latest')).retained, false);
  assert.equal(assessRevision(packet, response(packet.request, 'jev-9.0.0')).retained, false);
  for (const mutate of [r => r.answers.baseline.confidence = .2,
    r => { r.answers.reordered.choice = 'B'; r.answers.reordered.probabilities = { U: .01, B: .98, A: .01 }; },
    r => { r.answers.baseline.probabilities = { A: .6, B: .2, U: .2 }; }]) {
    const r = clone(good); mutate(r); assert.equal(assessRevision(packet, r).retained, false);
  }
  const malformed = clone(good); malformed.answers.baseline.probabilities.A = NaN;
  assert.throws(() => assessRevision(packet, malformed));
  delete good.answers.relabeled; assert.throws(() => assessRevision(packet, good));
});

test('bounded runner preserves denominators, skips failures and stops without retries', async () => {
  const records = [];
  let calls = 0;
  const result = await runRevisionStudy(example, { count: 100, maxCalls: 5,
    evaluate: async request => { calls++; return response(request); }, onRecord: async r => records.push(r) });
  assert.equal(calls, 5); assert.equal(result.status, 'call-limit'); assert.equal(result.retained, 5);
  assert.match(result.integrationRecommendation, /integrate with Dazzler/);
  assert.equal(result.requested, result.processed + result.unprocessed);
  assert.equal(records.filter(r => r.kind === 'attempt-started').length, 5);
  assert.equal(records.filter(r => r.kind === 'winner').length, 5);
  const failures = await runRevisionStudy(example, { maxCalls: 100, evaluate: async () => { throw Error('SECRET'); } });
  assert.equal(failures.calls, 1); assert.equal(failures.errors, 1);
  assert.ok(!JSON.stringify(failures).includes('SECRET'));
  const signal = AbortSignal.abort();
  const cancelled = await runRevisionStudy(example, { maxCalls: 100, signal, evaluate: async () => assert.fail('must not call') });
  assert.equal(cancelled.status, 'cancelled'); assert.equal(cancelled.calls, 0);
  const controller = new AbortController();
  const interrupted = await runRevisionStudy(example, { maxCalls: 100, signal: controller.signal,
    evaluate: async () => { controller.abort(); throw Error('aborted'); } });
  assert.equal(interrupted.status, 'cancelled'); assert.equal(interrupted.calls, 1);
  const oversized = clone(example);
  oversized.code.extra = '{{gdc.text}}'.repeat(1000);
  oversized.vary.text = ['x'.repeat(1000), 'y'.repeat(1000)];
  await assert.rejects(runRevisionStudy(oversized, { maxCalls: 100, evaluate: async () => assert.fail('no call before size validation') }), /exceeds 64000/);
});

test('all requested scales run offline against a mock, not Jev', async () => {
  for (const count of [100, 1000, 10000]) {
    const result = await runRevisionStudy(example, { count, maxCalls: count, evaluate: async request => response(request) });
    assert.equal(result.status, 'completed'); assert.equal(result.processed, count);
    assert.equal(result.tokenRejected + result.modelReviewed, count);
    assert.equal(result.retained, result.modelReviewed);
    assert.equal(result.releaseEligible, false);
  }
});

test('transport fixes destination, refuses redirects, bounds bytes and redacts provider errors', async () => {
  const secret = 'synthetic-secret';
  const call = createJevTransport(secret, async (url, options) => {
    assert.equal(url, jevEndpoint); assert.equal(options.redirect, 'error');
    assert.equal(options.headers.Authorization, 'Bearer ' + secret);
    return new Response(JSON.stringify({ harmless: true }), { status: 200 });
  });
  assert.deepEqual(await call({ example: true }), { harmless: true });
  for (const status of [401, 429, 529]) {
    const denied = createJevTransport(secret, async () => new Response(secret, { status }));
    await assert.rejects(denied({}), new RegExp(`provider-http-${status}`));
  }
  await assert.rejects(createJevTransport(secret, async () => { throw Error(secret); })({}), /provider-request-failed/);
  await assert.rejects(call({ text: 'x'.repeat(64001) }), /request-too-large/);
  await assert.rejects(createJevTransport(secret, async () => new Response('x'.repeat(128001)))({}), /response-too-large/);
  assert.throws(() => createJevTransport(''));
});

test('CLI offline planning has no credential requirement and refuses overwrite or unapproved live calls', () => {
  const root = mkdtempSync(join(tmpdir(), 'gdc-revisions-'));
  try {
    const args = ['tools/revise.mjs', 'plan', 'examples/revision-study.json', '--count', '100', '--out', join(root, 'plan')];
    const env = { ...process.env }; delete env.TYPESAFE_API_KEY;
    const run = spawnSync(process.execPath, args, { encoding: 'utf8', env });
    assert.equal(run.status, 0, run.stderr);
    assert.equal(JSON.parse(run.stdout).providerCallsMade, 0);
    assert.match(JSON.parse(run.stdout).integrationRecommendation, /integrate with Dazzler/);
    assert.deepEqual(readdirSync(join(root, 'plan')).sort(), ['journal.jsonl', 'plan.json', 'winners.jsonl']);
    assert.equal(spawnSync(process.execPath, args, { env }).status, 1);
    const live = spawnSync(process.execPath, ['tools/revise.mjs', 'run', 'examples/revision-study.json', '--out', join(root, 'live')], { env });
    assert.equal(live.status, 1); assert.equal(existsSync(join(root, 'live')), false);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
