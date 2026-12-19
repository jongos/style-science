import {importTokens} from './tokens.mjs';
import {reviewConstraints} from './constraint-repair.mjs';

const number=x=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=1e6;
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
export function explainTokenConstraints(document,rules) {
  const imported=importTokens(document);
  if(imported.status!=='supported') return {status:'unknown',reason:'unsupported-token-document',results:[],releaseEligible:false};
  if(!Array.isArray(rules)||!rules.length||rules.length>128||rules.some(r=>!object(r)||typeof r.id!=='string'||r.id.trim()!==r.id||!/^[A-Za-z][A-Za-z0-9_-]{0,127}$/.test(r.id))||new Set(rules.map(r=>r.id)).size!==rules.length) throw Error('Invalid constraint rules');
  const tokens=new Map(imported.tokens.map(t=>[t.path.join('.'),t]));
  const results=rules.map(rule=>{
    const names=rule.tokens;
    const base={constraint:rule.id,kind:rule.kind??null,status:'unknown',tokens:[],edges:[]};
    if(!Array.isArray(names)||names.length<2||names.length>32||names.some(n=>typeof n!=='string'||!tokens.has(n))) return {...base,reason:'missing-token'};
    let selected=names.map(n=>tokens.get(n)),status='unknown',measured=null,reason='unsupported-rule-or-units';
    const values=selected.map(t=>t.type==='number'?t.value:t.type==='dimension'?t.value.value:null);
    const units=selected.map(t=>t.type==='number'?'number':t.type==='dimension'?t.value.unit:null);
    const keys=Object.keys(rule).sort().join(',');
    if(rule.kind==='contrast'&&keys==='id,kind,minimum,tokens'&&names.length===2&&number(rule.minimum)&&rule.minimum>=1&&rule.minimum<=21&&selected.every(t=>t.type==='color'&&(t.value.alpha??1)===1)) {
      const luminance=t=>t.value.components.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
      const a=luminance(selected[0]),b=luminance(selected[1]);measured=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);status=measured>=rule.minimum?'pass':'fail';
    }
    if(values.every(number)&&new Set(units).size===1) {
      if(rule.kind==='monotonic'&&keys==='id,kind,tokens') {
        const broken=values.findIndex((v,i)=>i>0&&v<values[i-1]);status=broken<0?'pass':'fail';
        if(broken>=0) selected=selected.slice(broken-1,broken+1);
        measured=selected.map(t=>t.type==='number'?t.value:t.value.value);
      }
      if(rule.kind==='cross-axis'&&keys==='coefficients,id,kind,relation,rhs,tokens'&&Array.isArray(rule.coefficients)&&rule.coefficients.length===names.length&&rule.coefficients.every(number)&&number(rule.rhs)&&['le','ge','eq'].includes(rule.relation)) {
        measured=values.reduce((sum,v,i)=>sum+v*rule.coefficients[i],0);
        status=(rule.relation==='le'?measured<=rule.rhs:rule.relation==='ge'?measured>=rule.rhs:measured===rule.rhs)?'pass':'fail';
      }
    }
    return {...base,status,reason:status==='unknown'?reason:null,measured,rule,
      tokens:selected.map(t=>({id:t.path.join('.'),type:t.type,value:t.value,dependencies:t.dependencies.map(p=>p.join('.'))})),
      edges:selected.map(t=>({from:t.path.join('.'),to:rule.id,relation:'input-to-constraint'}))};
  });
  return {status:results.some(r=>r.status==='fail')?'fail':results.every(r=>r.status==='pass')?'pass':'unknown',results,releaseEligible:false};
}

export function explainConstraintRepair(problem) {
  const result=reviewConstraints(problem);
  if(result.status==='unknown') return {...result,explanations:[],repairLinks:[]};
  const explanations=problem.requirements.filter(r=>result.failed.includes(r.id)).map(r=>({constraint:r.id,
    tokens:Object.keys(r.terms).sort().map(n=>({id:n,value:problem.variables[n].value,coefficient:r.terms[n]})),relation:r.relation,rhs:r.rhs}));
  const repairLinks=result.repair?explanations.map(e=>({constraint:e.constraint,
    changedVariables:result.repair.changes.filter(c=>e.tokens.some(t=>t.id===c.variable&&t.coefficient!==0)).map(c=>c.variable),
    status:'satisfied-by-proposed-assignment',requiresRenderedVerification:true})):[];
  return {...result,explanations,repairLinks};
}
