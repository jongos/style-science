import { writeFile, readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { compare } from './compare.mjs';
import { cases } from './fixtures.mjs';
import { referenceColorThresholds } from '../../color-context.mjs';

const started = performance.now();
const comparison = compare();
const contexts = cases.map(c => ({ ...c, result: referenceColorThresholds(c.input),
  // Evaluation-only anti-pattern: an unconditional prediction regardless of context.
  alwaysPredictStatus: 'computed' }));
const contextSummary = {
  total: contexts.length,
  guardedCorrect: contexts.filter(c => c.result.status === c.expected).length,
  alwaysPredictCorrect: contexts.filter(c => c.alwaysPredictStatus === c.expected).length,
};
const elapsedMs = performance.now() - started;
const root = new URL('../../', import.meta.url);
const sources = {};
for (const name of ['color-context.mjs', 'color_context.py', 'color-context.test.mjs',
  ...['PROTOCOL.md', 'reference.json', 'compare.mjs', 'fixtures.mjs', 'run.mjs'].map(n => `evaluation/color-context/${n}`)]) {
  sources[name] = createHash('sha256').update(await readFile(new URL(name, root))).digest('hex');
}
const git = (...args) => execFileSync('git', args, { cwd: fileURLToPath(root), encoding: 'utf8' }).trim();
const report = { experiment: 'color-context-2', evidenceKind: 'reference-reconstruction-and-synthetic-boundaries',
  releaseEligible: false, sourceRevision: git('rev-parse', 'HEAD'), sourceScope: 'working-tree-files-not-immutable-commit-evidence',
  workingTree: git('status', '--short'), sources, node: process.version, elapsedMs,
  timingScope: 'one local JS calculation pass, excluding process startup and provenance IO',
  ...comparison, contextSummary, contexts };
await writeFile(new URL('./report.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ winner: comparison.winner, metrics: comparison.metrics, contextSummary, elapsedMs }, null, 2));
if (comparison.winner !== 'direct' || contextSummary.guardedCorrect !== contextSummary.total) process.exitCode = 1;
