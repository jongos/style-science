import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {spawnSync,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {shortlist} from '../../retrieval.mjs';
import {resolvePython} from '../../tools/python.mjs';
const [host,approval]=process.argv.slice(2);
if(!host||approval!=='--allow-working-tree') throw Error('Usage: node evaluation/host-heldout/run.mjs <host checkout> --allow-working-tree');
const start=performance.now(),root=new URL('../../',import.meta.url),hash=x=>createHash('sha256').update(x).digest('hex');
const sourcePaths=['evaluation/host-heldout/PROTOCOL.md','evaluation/host-heldout/briefs.json','evaluation/host-heldout/run.mjs','retrieval.mjs'];
const sourceHashes={};for(const p of sourcePaths) sourceHashes[p]=hash(await readFile(new URL(p,root)));
const spec=JSON.parse(await readFile(new URL('briefs.json',import.meta.url),'utf8'));
const script=resolve(host,'skills/dazzler-frontend/scripts/recipes.py'),data=resolve(host,'skills/dazzler-frontend/references/recipes');
const helperBytes=await readFile(script),indexBytes=await readFile(join(data,'index.json')),records=JSON.parse(indexBytes).recipes;
const index={schemaVersion:1,entries:records.map(r=>({id:r.id,contexts:[r.context],medium:'html',intent:'unspecified',interactions:null,text:[r.style,r.arrangement,r.affordance,r.fontCharacter].join(' '),fonts:{heading:r.fonts[0],body:r.fonts[1]},palette:r.palette,arrangement:r.arrangement,typography:r.fonts.join(' / '),colorRelationship:r.palette.name,agreement:r.winnerVotes}))};
const byId=new Map(index.entries.map(r=>[r.id,r]));
const fixtures=spec.briefs.flatMap((b,i)=>spec.scenarios.map(s=>{
  const example=index.entries.find(e=>e.contexts.includes(b.context));
  const constraints={availableFonts:s==='absent-fonts'?[]:s==='mixed-expressive'?[...new Set(records.flatMap(r=>r.fonts))]:Object.values(example.fonts)};
  if(s==='brand-locked') {constraints.palette={...example.palette};constraints.fonts={...example.fonts};}
  return {id:`reserved-${b.context}-${s}`,scenario:s,brief:{schemaVersion:1,contexts:s==='mixed-expressive'?[b.context,spec.briefs[(i+1)%5].context]:[b.context],task:b.task,content:b.content,audience:b.audience,medium:s==='unsupported-medium'?'docx':'html',intent:s==='mixed-expressive'?'expressive':'restrained',interactions:s==='unknown-interaction'?['keyboard-navigation']:[],constraints}};
}));
const requests=fixtures.map(({brief:b})=>({contexts:b.contexts,brief:b.task,content:b.content,audience:b.audience,limit:3}));
const py=`import importlib.util,json,sys,time
spec=importlib.util.spec_from_file_location('host',sys.argv[1]);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
rows=[]
for r in json.load(sys.stdin):
 t=time.perf_counter();result=m.shortlist(r,sys.argv[2]);rows.append(dict(ids=[c['id'] for c in result['candidates']],latencyMs=(time.perf_counter()-t)*1000))
print(json.dumps(rows))`;
const run=spawnSync(resolvePython(),['-X','utf8','-c',py,script,data],{encoding:'utf8',input:JSON.stringify(requests),timeout:60000,maxBuffer:3_000_000,windowsHide:true});
if(run.status!==0) throw Error(run.stderr||String(run.error));
const bases=JSON.parse(run.stdout);
// Independent compatibility oracle for the bounded scenarios, not a call to shortlist.
const compatibility=(r,b)=>{
  const conflicts=[],unknown=[];
  if(r.medium!==b.medium) conflicts.push('medium');
  if(b.interactions.length&&r.interactions===null) unknown.push('interaction-capabilities');
  if(Object.values(r.fonts).some(f=>!b.constraints.availableFonts.includes(f))) conflicts.push('font-unavailable');
  for(const field of ['palette','fonts']) for(const [k,v] of Object.entries(b.constraints[field]??{})) if(r[field][k]!==v) conflicts.push(field+':'+k);
  return {conflicts,unknown};
};
const summarize=(ids,b,latencyMs,status=null)=>{
  const selected=ids.map(id=>{if(!byId.has(id)) throw Error('Unknown host recipe id');return byId.get(id);});
  const checks=selected.map(r=>compatibility(r,b));
  return {ids,latencyMs,status:status??(ids.length?'shortlist':'no-fit'),violations:checks.filter(x=>x.conflicts.length).length,unverifiedSelections:checks.filter(x=>x.unknown.length).length,
    diversity:Object.fromEntries(['arrangement','typography','colorRelationship'].map(k=>[k,new Set(selected.map(r=>r[k])).size]))};
};
const rows=fixtures.map((f,i)=>{
  const b=f.brief,base=bases[i],t=performance.now();
  const filtered=base.ids.filter(id=>{const c=compatibility(byId.get(id),b);return !c.conflicts.length&&!c.unknown.length;});
  const filterMs=performance.now()-t,begin=performance.now(),result=shortlist(index,b,3),ms=performance.now()-begin;
  const viable=index.entries.filter(e=>{const c=compatibility(e,b);return !c.conflicts.length&&!c.unknown.length;}).length;
  return {...f,feasibleCorpusEntries:viable,baseline:summarize(base.ids,b,base.latencyMs),filter:summarize(filtered,b,base.latencyMs+filterMs),retrieval:summarize(result.shortlist.map(x=>x.id),b,ms,result.status)};
});
const metrics=Object.fromEntries(['baseline','filter','retrieval'].map(k=>[k,{violatingBriefs:rows.filter(r=>r[k].violations).length,unverifiedBriefs:rows.filter(r=>r[k].unverifiedSelections).length,emptyBriefs:rows.filter(r=>!r[k].ids.length).length,missedFeasibleBriefs:rows.filter(r=>r.feasibleCorpusEntries&&!r[k].ids.length).length,noFit:rows.filter(r=>r[k].status==='no-fit').length,unknown:rows.filter(r=>r[k].status==='unknown').length,totalLatencyMs:rows.reduce((s,r)=>s+r[k].latencyMs,0)}]));
const report={schemaVersion:1,scope:'actual host helper; no agent generation or aesthetic assessment',sourceStatus:'explicit-working-tree',sourceHashes,host:{revision:execFileSync('git',['-C',host,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),helperSha256:hash(helperBytes),indexSha256:hash(indexBytes),modified:false},runtime:process.version,model:null,generationPrompt:null,budget:{corpusEntries:records.length,shortlist:3,generationCalls:0,revisionCalls:0},rows,metrics,providerCost:0,endToEndMs:performance.now()-start,
  decisions:{filter:metrics.filter.violatingBriefs===0&&metrics.filter.unverifiedBriefs===0?'retain':'change',ranking:metrics.retrieval.violatingBriefs===0&&metrics.retrieval.unverifiedBriefs===0&&rows.some(r=>!r.filter.ids.length&&r.retrieval.ids.length)?'retain-for-research':'defer'},qualityClaim:false};
await writeFile(new URL('results.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({metrics,decisions:report.decisions},null,2));
