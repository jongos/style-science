// Experimental winner-derived instrument; a dependency match is not design eligibility.
import {reviewCandidate} from './decision.mjs';
import {verify} from './engine.mjs';
import {readFileSync} from 'node:fs';
const record=x=>x!==null && typeof x==='object' && !Array.isArray(x);
const text=x=>typeof x==='string' && x.length>0 && !/[\uD800-\uDFFF]/u.test(x);
const revisions=x=>record(x) && Object.entries(x).every(([id,revision])=>text(id)&&id.trim()&&text(revision)&&revision.trim());
export function verifyDependencyBindings(current, observed) {
  const base={scope:'dependency-revisions-only',qualityClaim:false};
  if(!revisions(current) || !Object.keys(current).length || !revisions(observed)) return {...base,status:'unknown',reason:'missing-or-invalid-dependency-bindings',checks:[]};
  const checks=Object.entries(current).map(([id,revision])=>({id,currentRevision:revision,observedRevision:Object.hasOwn(observed,id)?observed[id]:null,
    status:Object.hasOwn(observed,id)&&observed[id]===revision?'pass':'unknown'}));
  return {...base,status:checks.every(x=>x.status==='pass')?'pass':'unknown',checks};
}

export function reviewWithDependencies(plan, snapshots, contract, observations, current, observed) {
  const dependencies=verifyDependencyBindings(current, observed);
  const review=reviewCandidate(plan, snapshots, contract, observations);
  const result={...review,dependencies,releaseEligible:false,evidenceScope:'exploratory',experimental:true};
  if(dependencies.status!=='pass') return {...result,status:'blocked',choice:null,reason:'dependency-evidence-unknown'};
  return result;
}

const bases = JSON.parse(readFileSync(new URL('./knowledge/reasoning-bases.json', import.meta.url), 'utf8'));
const prose = value => text(value) && value.trim().length > 0 && [...value].length <= 4000;
const exact = (value, keys) => record(value) && Object.keys(value).length === keys.length &&
  keys.every(key => Object.hasOwn(value, key));
const list = values => Array.isArray(values) && values.length >= 1 && values.length <= 16;

// The host records its rationale. Only the plan and captured measurements determine feasibility.
export function reviewDesignDecision(plan, snapshots, current, decision) {
  const fields = ['schemaVersion','planHash','decision','intent','alternatives','reasons',
    'uncertainty','reconsiderWhen','observedDependencies'];
  if (!exact(decision, fields) || decision.schemaVersion !== 1 ||
      !/^[0-9a-f]{64}$/.test(typeof decision.planHash === 'string' ? decision.planHash : '') ||
      ![decision.decision, decision.intent, decision.uncertainty, decision.reconsiderWhen].every(prose) ||
      !list(decision.alternatives) || !Array.from(decision.alternatives).every(prose) ||
      new Set([decision.decision,...decision.alternatives].map(s => s.trim())).size !== decision.alternatives.length + 1 ||
      !list(decision.reasons)) throw Error('Invalid design decision');

  const report = verify(plan, snapshots);
  const dependencies = verifyDependencyBindings(current, decision.observedDependencies);
  const bound = decision.planHash === report.planHash && dependencies.status === 'pass' &&
    Object.keys(current).length === Object.keys(decision.observedDependencies).length;
  const reviews = Array.from(decision.reasons, reason => {
    if (!exact(reason, ['basis','claim','scope','source','requirement']) ||
        ![reason.basis,reason.claim,reason.scope,reason.source,reason.requirement].every(prose) ||
        !Object.hasOwn(bases, reason.basis)) throw Error('Invalid decision reason');
    const rule = plan.requirements.find(r => r.id === reason.requirement);
    if (!rule || (reason.basis === 'mathematical-constraint' &&
        !['text-contrast','viewport-overflow'].includes(rule.check))) throw Error('Invalid linked requirement');
    const evidence = bound ? report.results.filter(r => r.requirement === rule.id) : [];
    return {...reason, ...bases[reason.basis], evidence};
  });
  return {
    schemaVersion: 1, decision: structuredClone(decision), currentPlanHash: report.planHash,
    dependencies, bindingsMatch: bound, reviews,
    feasibility: bound ? report.status : 'unknown', checks: bound ? report.results : [],
    automaticAction: false, releaseEligible: false, qualityClaim: false
  };
}
