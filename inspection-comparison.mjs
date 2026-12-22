// Experimental comparison for a protected text label and its neighboring action.
import {inspectionFingerprint, verifyInspection} from './inspection.mjs';

const exact = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) &&
  Object.keys(x).length === keys.length && keys.every(k => Object.hasOwn(x, k));
const text = x => typeof x === 'string' && x.trim() && !/[\uD800-\uDFFF]/u.test(x);
const validHash = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const roles = ['label','action'];
const status = rows => rows.some(r => r.status === 'fail') ? 'fail'
  : rows.some(r => r.status === 'unknown') ? 'unknown' : 'pass';

// Derive every plan from the SAME host brief. Never accept candidate-supplied requirements.
export function comparisonPlans(brief, artifactSha256) {
  if (!exact(brief, ['label','action','renderer','environments']) || !validHash(artifactSha256) ||
      !roles.every(k => exact(brief[k], ['selector','text','minFontPx']) &&
        text(brief[k].selector) && text(brief[k].text) &&
        Number.isSafeInteger(brief[k].minFontPx) && brief[k].minFontPx > 0) ||
      brief.label.selector === brief.action.selector || !Array.isArray(brief.environments) ||
      !brief.environments.length || brief.environments.length > 32) throw Error('Invalid comparison brief');
  const seen = new Set();
  return brief.environments.map(environment => {
    const checks = roles.flatMap(id => [
      {id, kind:'text-clip', selector:brief[id].selector, expected:brief[id].text},
      {id:id+'-hit', kind:'center-hit-target', selector:brief[id].selector},
    ]);
    checks.push({id:'enabled', kind:'control-state', selector:brief.action.selector, expected:'enabled'});
    const plan = {schemaVersion:1, artifactSha256, renderer:brief.renderer, environment, checks};
    const hash = inspectionFingerprint(plan);
    if (environment.medium !== 'html' || seen.has(hash)) throw Error('Expected distinct HTML conditions');
    seen.add(hash);
    return structuredClone(plan);
  });
}

function box(value) {
  return exact(value, ['left','top','right','bottom']) &&
    Object.values(value).every(v => Number.isFinite(v) && Math.abs(v) <= 1e7) &&
    value.right > value.left && value.bottom > value.top;
}

function measure(plan, snapshot, brief) {
  if (snapshot && (!snapshot.observations || typeof snapshot.observations !== 'object' ||
      Array.isArray(snapshot.observations) || Object.values(snapshot.observations).some(
        x => !x || typeof x !== 'object' || Array.isArray(x)))) snapshot = undefined;
  const report = verifyInspection(plan, snapshot);
  const rows = report.results.map(({id,status}) => ({id,status}));
  const boxes = [];
  for (const id of roles) {
    const rule = brief[id];
    const observed = snapshot?.observations?.[id]?.facts;
    // A stale or unsupported capture must not contribute even a plausible number.
    const facts = rows.find(r => r.id === id).status !== 'unknown' ? observed : null;
    if (id === 'label') {
      const overflow = Number.isSafeInteger(facts?.overflowPx) && facts.overflowPx >= 0 ? facts.overflowPx : null;
      rows.push({id:'horizontal-overflow', value:overflow, maximum:0, unit:'css-px',
        status:overflow === null ? 'unknown' : overflow === 0 ? 'pass' : 'fail'});
    }
    const matches = typeof facts?.matchesText === 'boolean' ? facts.matchesText : null;
    const size = Number.isFinite(facts?.fontPx) && facts.fontPx > 0 ? facts.fontPx : null;
    rows.push({id:id+'-text', status:matches === null ? 'unknown' : matches ? 'pass' : 'fail'});
    rows.push({id:id+'-size', value:size, minimum:rule.minFontPx, unit:'css-px',
      status:size === null ? 'unknown' : size >= rule.minFontPx ? 'pass' : 'fail'});
    const rect = facts?.box;
    const valid = box(rect);
    rows.push({id:id+'-in-view', status:!valid ? 'unknown' :
      rect.left >= 0 && rect.top >= 0 && rect.right <= plan.environment.width &&
      rect.bottom <= plan.environment.height ? 'pass' : 'fail'});
    if (valid) boxes.push(rect);
  }
  let area = null;
  if (boxes.length === 2) {
    const [a,b] = boxes;
    const width = Math.max(0, Math.min(a.right,b.right) - Math.max(a.left,b.left));
    const height = Math.max(0, Math.min(a.bottom,b.bottom) - Math.max(a.top,b.top));
    area = width * height;
  }
  rows.push({id:'overlap', value:area, maximum:0, unit:'css-px²',
    status:area === null ? 'unknown' : area === 0 ? 'pass' : 'fail'});
  return {planHash:report.planHash, status:status(rows), rows};
}

function inspect(brief, run) {
  if (!exact(run, ['artifactSha256','snapshots']) || !Array.isArray(run.snapshots))
    throw Error('Invalid comparison run');
  const plans = comparisonPlans(brief, run.artifactSha256);
  const byHash = new Map();
  for (const snapshot of run.snapshots) {
    if (!validHash(snapshot?.planHash) || byHash.has(snapshot.planHash)) throw Error('Invalid or duplicate capture');
    byHash.set(snapshot.planHash, snapshot);
  }
  const states = plans.map(plan => measure(plan, byHash.get(inspectionFingerprint(plan)), brief));
  if (run.snapshots.length > plans.length) throw Error('Excess captures');
  return {artifactSha256:run.artifactSha256, status:status(states), states};
}

export function compareRepair(brief, baseline, revision) {
  const before = inspect(brief, baseline);
  const after = inspect(brief, revision);
  const changes = [];
  for (const [i, state] of before.states.entries()) {
    for (const [j, a] of state.rows.entries()) {
      const b = after.states[i].rows[j];
      const outcome = [a.status,b.status].includes('unknown') ? 'unverified'
        : a.status === b.status ? (a.status === 'pass' ? 'preserved' : 'unresolved')
        : b.status === 'pass' ? 'fixed' : 'regressed';
      changes.push({environment:brief.environments[i], check:a.id, outcome, before:a, after:b});
    }
  }
  const verdict = after.status === 'fail' ? 'reject'
    : changes.some(x => x.outcome === 'unverified') ? 'incomplete'
    : before.status === 'pass' ? 'keep-original'
    : before.artifactSha256 === after.artifactSha256 ? 'conflicting-evidence' : 'review-repair';
  const evidence = before.states.map((s,i) => ({environment:brief.environments[i],
    beforePlan:s.planHash, afterPlan:after.states[i].planHash}));
  return {schemaVersion:1, verdict, baseline:before.artifactSha256, revision:after.artifactSha256, evidence,
    rollback:before.artifactSha256, changes, automaticAction:false, releaseEligible:false, qualityClaim:false};
}

// Supply the digest computed by the host from the bytes it intends to deliver.
export function reviewDelivery(brief, baseline, preview, final, deliveredSha256) {
  const trial = compareRepair(brief, baseline, preview);
  const checked = compareRepair(brief, baseline, final);
  const captures = [...baseline.snapshots, ...preview.snapshots, ...final.snapshots].map(x => x.captureId);
  const stale = !validHash(deliveredSha256) || deliveredSha256 !== final.artifactSha256 ||
    !captures.every(text) || new Set(captures).size !== captures.length;
  const verdict = stale ? 'recapture-final' : trial.verdict !== 'review-repair' ? 'hold-preview'
    : checked.verdict !== 'review-repair' ? 'hold-final' : 'manual-review';
  return {verdict, trial, final:stale ? null : checked, automaticAction:false, releaseEligible:false, qualityClaim:false};
}
