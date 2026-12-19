import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {shortlist} from '../../retrieval.mjs';
import {resolvePython} from '../../tools/python.mjs';
import assert from 'node:assert/strict';

const host=process.argv[2];
const git=(...args)=>execFileSync('git',['-C',host,...args],{maxBuffer:8e6});
const hash=data=>createHash('sha256').update(data).digest('hex');
const revision=git('rev-parse','HEAD').toString().trim();
const base='skills/dazzler-frontend/';
const script=base+'scripts/recipes.py',data=base+'references/recipes';
const pinned=async path=>{
  const bytes=git('show',revision+':'+path);
  assert.equal(hash(await readFile(host+'/'+path)),hash(bytes),path+' changed');
  return bytes;
};
const helper=await pinned(script),indexBytes=await pinned(data+'/index.json');
const records=JSON.parse(indexBytes).recipes;
const entries=records.map(r=>({id:r.id,contexts:[r.context],medium:'html',intent:'unspecified',
  interactions:null,text:[r.style,r.arrangement,r.affordance,r.fontCharacter].join(' '),
  fonts:{heading:r.fonts[0],body:r.fonts[1]},palette:r.palette,arrangement:r.arrangement,
  typography:r.fonts.join(' / '),colorRelationship:r.palette.name,agreement:r.winnerVotes}));
const byId=new Map(entries.map(r=>[r.id,r]));
const subjects={
  editorial:['night trains','orchard leases','island schools','coastal erosion','public observatories'],
  commerce:['folding kayaks','woven blankets','field recorders','ceramic planters','travel chess sets'],
  culture:['shadow theatre','bronze casting','choral festivals','street photography','folk dance'],
  information:['ferry closures','tree permits','library passes','snow routes','water restrictions'],
  software:['deployment queues','invoice matching','access reviews','backup schedules','inventory alerts']
};
const tasks=[
  ['Compare two options','side-by-side facts, prices and exceptions','first-time visitors'],
  ['Find the next deadline','dated timeline and a reminder action','mobile readers'],
  ['Investigate a change','before and after values with source notes','returning reviewers'],
  ['Choose a next step','eligibility rules and three labeled actions','busy coordinators']
];
const briefs=[];
for(const [context,topics] of Object.entries(subjects)){
  const pool=entries.filter(e=>e.contexts.includes(context));
  for(const [i,topic] of topics.entries()) for(const [j,[task,content,audience]] of tasks.entries()){
    const example=pool[(i*4+j)%pool.length];
    const constraints={availableFonts:Object.values(example.fonts)};
    if(j===1) constraints.palette=example.palette;
    if(j===2) constraints.availableFonts=[];
    if(j===3) constraints.availableFonts=[...new Set(pool.flatMap(e=>Object.values(e.fonts)))];
    briefs.push({schemaVersion:1,contexts:[context],task:task+' for '+topic,content,audience,
      intent:(i+j)%2?'restrained':'expressive',medium:'html',interactions:[],constraints});
  }
}
assert.equal(new Set(briefs.map(b=>b.task)).size,100);
const sources={};
for(const path of ['screen.mjs','PROTOCOL.md','../../retrieval.mjs','../../engine.mjs'])
  sources[path]=hash(await readFile(new URL(path,import.meta.url)));
const requests=briefs.map(b=>({contexts:b.contexts,brief:b.task,content:b.content,audience:b.audience,limit:3}));
const baseline=JSON.parse(execFileSync(resolvePython(),['-B','-X','utf8','-c',`
import importlib.util,json,sys,time
spec=importlib.util.spec_from_file_location('host',sys.argv[1])
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
rows=[]
for request in json.load(sys.stdin):
    t=time.perf_counter()
    result=m.shortlist(request,sys.argv[2])
    rows.append(dict(ids=[c['id'] for c in result['candidates']],ms=(time.perf_counter()-t)*1000))
print(json.dumps(rows))
`,host+'/'+script,host+'/'+data],{input:JSON.stringify(requests),timeout:120000}));
assert.equal(baseline.length,100);
const rows=briefs.map((brief,i)=>{
  const c=brief.constraints;
  const compatible=e=>Object.values(e.fonts).every(f=>c.availableFonts.includes(f)) &&
    Object.entries(c.palette??{}).every(([key,value])=>e.palette[key]===value);
  const start=performance.now();
  const result=shortlist({schemaVersion:1,entries},brief,3);
  const ms=performance.now()-start;
  const ids=baseline[i].ids;
  const describe=list=>({ids:list,violation:list.some(id=>!compatible(byId.get(id)))});
  return {brief,feasible:entries.some(compatible),baseline:{...describe(ids),ms:baseline[i].ms},
    filtered:describe(ids.filter(id=>compatible(byId.get(id)))),
    retrieval:{...describe(result.shortlist.map(x=>x.id)),status:result.status,ms}};
});
const metrics={};
for(const key of ['baseline','filtered','retrieval']) metrics[key]={
  violations:rows.filter(r=>r[key].violation).length,
  missedFeasible:rows.filter(r=>r.feasible&&!r[key].ids.length).length,
  empty:rows.filter(r=>!r[key].ids.length).length};
const report={scope:'retrieval only',revision,helper:hash(helper),index:hash(indexBytes),sources,
  providerCalls:0,designsGenerated:0,metrics,rows};
await writeFile(new URL('screen.json',import.meta.url),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(metrics);
