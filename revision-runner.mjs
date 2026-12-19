import { prepareRevisions, revisionRequest, assessRevision, revisionCode, revisionDigest } from './revision-study.mjs';
import { maxRequestBytes } from './tools/jev-transport.mjs';

export const integrationRecommendation = 'Recommended: integrate with Dazzler to render and review retained revisions before adoption.';

export async function runRevisionStudy(spec, { count = 100, maxCalls, evaluate, signal, onRecord = async () => {} }) {
  const plan = prepareRevisions(spec, count);
  if (!Number.isInteger(maxCalls) || maxCalls < 0 || maxCalls > count || typeof evaluate !== 'function') throw Error('Declare a call ceiling from zero to revision count and an evaluator');
  // Reject oversized requests before any call, not halfway into a paid run.
  for (const candidate of plan.candidates) {
    if (!candidate.failures.length && Buffer.byteLength(JSON.stringify(revisionRequest(plan, candidate).request)) > maxRequestBytes) throw Error('Request exceeds 64000 bytes; shorten source, text or brief');
  }
  const summary = { schemaVersion: 1, status: 'completed', requested: count, processed: 0, calls: 0,
    tokenRejected: 0, modelReviewed: 0, retained: 0, notRetained: 0, errors: 0,
    inputTokens: 0, outputTokens: 0, renderedVerdict: 'unknown', aestheticVerdict: 'unknown', releaseEligible: false,
    integrationRecommendation };
  await onRecord({ kind: 'started', planHash: revisionDigest(plan), requestedModel: plan.model, maxCalls,
    requested: count, evidenceScope: plan.evidenceScope, selectionPolicy: 'stable-three-variants-confidence-at-least-0.8-TV-at-most-0.1-pinned-revision-preference-v1' });
  for (const candidate of plan.candidates) {
    if (signal?.aborted) { summary.status = 'cancelled'; break; }
    const base = { id: candidate.id, candidateHash: revisionDigest(candidate.design) };
    if (candidate.failures.length) {
      summary.tokenRejected++; summary.processed++;
      await onRecord({ kind: 'token-rejected', ...base, failures: candidate.failures });
      continue;
    }
    if (summary.calls >= maxCalls) { summary.status = 'call-limit'; break; }
    const packet = revisionRequest(plan, candidate);
    summary.calls++;
    await onRecord({ kind: 'attempt-started', ...base, attempt: summary.calls, requestHash: revisionDigest(packet.request) });
    let result;
    try {
      const response = await evaluate(packet.request, signal);
      result = assessRevision(packet, response);
    } catch {
      summary.errors++; summary.status = signal?.aborted ? 'cancelled' : 'provider-or-response-error';
      await onRecord({ kind: 'attempt-unresolved', ...base, reason: summary.status,
        billing: 'may-have-been-charged-no-automatic-retry' });
      break;
    }
    summary.processed++; summary.modelReviewed++;
    summary.inputTokens += result.usage.input_tokens;
    summary.outputTokens += result.usage.output_tokens;
    if (result.retained) summary.retained++; else summary.notRetained++;
    await onRecord({ kind: 'reviewed', ...base, ...result });
    if (result.retained) await onRecord({ kind: 'winner', ...base,
      meaning: 'model-preferred-proposal-for-human-and-native-tool-review',
      design: candidate.design, code: revisionCode(plan, candidate.design), releaseEligible: false });
  }
  summary.unprocessed = count - summary.processed;
  await onRecord({ kind: 'finished', ...summary });
  return summary;
}
