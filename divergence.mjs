// Experimental. Compare declared relationships using shared roles, never prose similarity.
import {designFingerprint} from './language.mjs';

const text = value => typeof value === 'string' && value.trim().length > 0 &&
  value.length <= 4000 && !/[\uD800-\uDFFF]/u.test(value);
const kinds = ['group','text','image','action','data'];
const byCodePoint = (a,b) => {
  const left = [...a], right = [...b];
  for (let i=0; i<Math.min(left.length,right.length); i++) {
    const d = left[i].codePointAt(0) - right[i].codePointAt(0);
    if (d) return d;
  }
  return left.length - right.length;
};

function describe(entry, roles) {
  const {design, thesis} = entry;
  const hash = designFingerprint(design);
  if (!text(thesis)) throw Error('Declare a product thesis');
  const names = new Map(design.nodes.map(n => [n.id,n.role]));
  if (new Set(names.values()).size !== names.size) throw Error('Ambiguous role mapping');
  const nodes = new Map(design.nodes.map(n => [n.role,n]));
  const missing = Object.keys(roles).filter(role => nodes.get(role)?.kind !== roles[role]).sort(byCodePoint);
  const edges = design.relations.map(({kind,from,to}) => {
    const pair = [names.get(from),names.get(to)];
    if (kind === 'groups-with') pair.sort(byCodePoint);
    return JSON.stringify([kind,...pair]);
  });
  return {id:design.id, revision:design.revision, designHash:hash, thesis, missing,
    relations:new Set(edges), tokens:new Map(design.nodes.map(n => [n.role, new Set(n.tokenRefs)]))};
}

function difference(a,b) {
  return [...a].filter(e => !b.has(e)).sort(byCodePoint);
}

function compare(a,b) {
  const ids = {from:a.id,to:b.id};
  if (a.missing.length || b.missing.length) return {...ids,status:'incomparable',reason:'required-role-missing-or-changed'};
  if (!a.relations.size || !b.relations.size) return {...ids,status:'unknown',reason:'missing-relations'};
  const removed = difference(a.relations,b.relations);
  const added = difference(b.relations,a.relations);
  const union = a.relations.size + added.length;
  const changedTokens = [...a.tokens.keys()].filter(k => b.tokens.has(k) &&
    (difference(a.tokens.get(k),b.tokens.get(k)).length || difference(b.tokens.get(k),a.tokens.get(k)).length));
  return {...ids, status:'compared', distance:(removed.length+added.length)/union, union,
    added:added.map(e=>JSON.parse(e)), removed:removed.map(e=>JSON.parse(e)), changedTokenRoles:changedTokens.sort(byCodePoint)};
}

// Entries are chronological. Compare with the entire supplied history, including ties.
export function compareDirections({roles, entries}) {
  if (!roles || typeof roles !== 'object' || Array.isArray(roles) || !Object.keys(roles).length ||
      !Object.entries(roles).every(([k,v]) => text(k) && kinds.includes(v)) ||
      !Array.isArray(entries) || entries.length < 2 || entries.length > 32)
    throw Error('Declare required roles and 2–32 directions');
  const records = entries.map(entry => describe(entry, roles));
  if (new Set(records.map(r => r.id)).size !== records.length) throw Error('Duplicate direction ID');
  const context = entries[0].design.context;
  if (!entries.every(e => Object.keys(context).every(k => e.design.context[k] === context[k])))
    throw Error('Different briefs');
  const pairs = [], memory = [];
  for (const [i,record] of records.entries()) {
    const prior = records.slice(0,i).map(other => compare(other,record));
    pairs.push(...prior);
    const nearest = prior.length && prior.every(p=>p.status==='compared')
      ? Math.min(...prior.map(p=>p.distance)) : null;
    const {id,revision,designHash,thesis,missing} = record;
    memory.push({id,revision,designHash,thesis,missing,nearest,
      neighbors:prior.filter(p=>p.distance===nearest).map(p=>p.from)});
  }
  const meanDistance = pairs.every(p=>p.status==='compared')
    ? pairs.reduce((sum,p)=>sum+p.distance,0)/pairs.length : null;
  return {schemaVersion:1, scope:'declared-role-relations', experimental:true, memory, pairs, meanDistance,
    automaticSelection:false, qualityClaim:false, releaseEligible:false};
}
