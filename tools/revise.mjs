import { readFile, mkdir, open } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { prepareRevisions, revisionRequest, revisionDigest } from '../revision-study.mjs';
import { runRevisionStudy, integrationRecommendation } from '../revision-runner.mjs';
import { createJevTransport } from './jev-transport.mjs';
import { setTimeout as delay } from 'node:timers/promises';

const help = `Usage: node tools/revise.mjs <plan|run> submission.json --count 100|1000|10000 --out NEW_DIRECTORY
Live run also requires --send-to-jev --acknowledge-billing --max-calls N and TYPESAFE_API_KEY.
plan is offline. No uploaded code is executed. See REVISION-STUDIES.md.
${integrationRecommendation}`;
let journal, winners;
let stage = 'arguments';
try {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    count: { type: 'string', default: '100' }, out: { type: 'string' },
    'max-calls': { type: 'string' }, 'send-to-jev': { type: 'boolean' },
    'acknowledge-billing': { type: 'boolean' }, help: { type: 'boolean' },
  } });
  if (values.help) { console.log(help); }
  else {
    const [mode, input] = positionals;
    if (positionals.length !== 2 || !['plan', 'run'].includes(mode) || !values.out) throw Error('invalid-arguments');
    stage = 'reading submission';
    const raw = await readFile(resolve(input));
    if (raw.length > 256000) throw Error('submission-too-large');
    const spec = JSON.parse(raw.toString('utf8'));
    const count = Number(values.count);
    stage = 'validating submission';
    const plan = prepareRevisions(spec, count);
    const maxCalls = Number(values['max-calls']);
    stage = 'checking live consent and credentials';
    if (mode === 'run' && (!values['send-to-jev'] || !values['acknowledge-billing'] || !Number.isInteger(maxCalls) || maxCalls < 0 || maxCalls > count)) throw Error('live-consent-and-call-limit-required');
    const evaluate = mode === 'run' ? createJevTransport(process.env.TYPESAFE_API_KEY) : null;
    // Never put a key into child-process environments; this CLI spawns no children.
    delete process.env.TYPESAFE_API_KEY;
    const out = resolve(values.out);
    stage = 'creating new output directory';
    await mkdir(out, { recursive: false, mode: 0o700 });
    journal = await open(resolve(out, 'journal.jsonl'), 'wx', 0o600);
    winners = await open(resolve(out, 'winners.jsonl'), 'wx', 0o600);
    const save = async record => {
      const file = record.kind === 'winner' ? winners : journal;
      await file.writeFile(JSON.stringify(record) + '\n');
      await file.sync();
    };
    await save({ kind: 'source', submissionHash: revisionDigest(spec),
      implementationHashes: Object.fromEntries(await Promise.all(
        ['revision-study.mjs', 'revision-runner.mjs', 'revision-schema.json', 'decision.mjs', 'engine.mjs', 'model-identity-policy.json', 'tools/jev-transport.mjs', 'tools/revise.mjs'].map(async name => [name, createHash('sha256').update(await readFile(new URL('../' + name, import.meta.url))).digest('hex')]))),
      timestamp: new Date().toISOString(), mode, noRawProviderErrors: true });
    if (mode === 'plan') {
      stage = 'writing offline plan';
      const eligible = plan.candidates.filter(c => !c.failures.length);
      const file = await open(resolve(out, 'plan.json'), 'wx', 0o600);
      try { await file.writeFile(JSON.stringify({ ...plan,
        firstRequestPreview: eligible.length ? revisionRequest(plan, eligible[0]).request : null }, null, 2) + '\n'); } finally { await file.close(); }
      console.log(JSON.stringify({ mode, revisions: count, tokenEligible: eligible.length, maxPossibleCalls: eligible.length,
        questionsPerCall: 3, providerCallsMade: 0, out, integrationRecommendation }));
    } else {
      stage = 'running study';
      const controller = new AbortController();
      const stop = () => controller.abort();
      process.on('SIGINT', stop); process.on('SIGTERM', stop);
      try {
        const summary = await runRevisionStudy(spec, { count, maxCalls, signal: controller.signal,
          evaluate: async (request, signal) => {
            await delay(150, undefined, { signal });
            return evaluate(request, signal);
          }, onRecord: async record => {
            await save(record);
            if (record.kind === 'attempt-started' && record.attempt % 10 === 0) console.error(`Jev calls attempted: ${record.attempt}/${maxCalls}`);
          } });
        console.log(JSON.stringify(summary));
        if (summary.status !== 'completed') process.exitCode = 2;
      } finally { process.off('SIGINT', stop); process.off('SIGTERM', stop); }
    }
  }
} catch {
  // Submitted code, credentials and provider error bodies must not reach terminal logs.
  console.error(`Revision study stopped while ${stage}. Check the input schema, new output directory, credential and explicit live-run flags. Existing journals are preserved.`);
  console.error(help);
  process.exitCode = 1;
} finally {
  await journal?.close(); await winners?.close();
}
