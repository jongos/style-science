// Explicit offline feature ablation; no generation or production defaults are changed.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
if(!process.argv.includes('--allow-working-tree')) throw Error('Explicit --allow-working-tree required');
const root=new URL('../../',import.meta.url),hash=x=>createHash('sha256').update(x).digest('hex');
const paths=['evaluation/host-heldout/results.json','evaluation/downstream/results.json','evaluation/native-rendered/results.json'];
const inputs=[],inputHashes={};
for(const path of paths) {
  const bytes=await readFile(new URL(path,root)),r=JSON.parse(bytes);inputHashes[path]=hash(bytes);
  for(const [p,h] of Object.entries(r.sourceHashes)) if(hash(await readFile(new URL(p,root)))!==h) throw Error('Stale source: '+p);
  inputs.push(r);
}
const [retrieval,inspection,native]=inputs;
const nativeChecks=inspection.native.map(document=>{
  const matches=native.rows.filter(row=>row.variant===document.id);
  if(matches.length!==1 || matches[0].snapshot.artifactSha256!==document.artifactSha256)
    throw Error('Missing or mismatched native evidence for '+document.id);
  return {variant:document.id,artifactSha256:document.artifactSha256,
    packageChecks:document.report.results,renderedChecks:matches[0].report.results};
});
const enabled=inspection.metrics,comparisons=inspection.comparison;
const protocolPaths=['evaluation/protocol.json','evaluation/downstream/PROTOCOL.md','evaluation/host-heldout/PROTOCOL.md'];
const protocolHashes={};
for(const path of protocolPaths) protocolHashes[path]=hash(await readFile(new URL(path,root)));
const benchmark={protocolHashes,renderers:{html:inspection.rendered.renderer,native:native.renderer},
  budgets:{generationCalls:0,revisionCalls:0,maximumSelections:3},
  renderedComparisonMs:enabled.endToEndMs,scope:'Offline synthetic comparison only'};
const report={schemaVersion:1,sourceStatus:'explicit-working-tree',inputHashes,protocols:['evaluation/protocol.json','evaluation/downstream/PROTOCOL.md','evaluation/host-heldout/PROTOCOL.md'],
  benchmark,nativeChecks,host:retrieval.host,model:null,generationPrompt:null,providerCalls:0,providerCost:0,
  features:[
    {feature:'retrieval',conditions:retrieval.metrics,decision:retrieval.decisions.ranking,criterion:'Zero incompatible or unknown selections, plus feasible recovery beyond post-filtering'},
    {feature:'verification',conditions:{disabled:{scope:'no instrument observations; not a measured host-agent baseline',detectedDefects:0,unmeasuredDefects:enabled.injectedDefects},enabled:{injectedDefects:enabled.injectedDefects,detectedDefects:enabled.detectedDefects,missedDefects:enabled.missedDefects,falseAlarms:enabled.falseAlarms,unknown:enabled.unsupportedMeasurements}},decision:enabled.missedDefects===0&&enabled.falseAlarms===0?'retain-bounded-instruments':'change',criterion:'All prespecified positive, negative and unsupported fixtures; no false passes'},
    {feature:'candidate-comparison',conditions:{disabled:{scope:'no automatic ordering'},enabled:comparisons},decision:comparisons.every(r=>r.expected===r.result.status)?'retain-bounded-effects-only':'change',rejected:'automatic overall aesthetic ranking',criterion:'Separate improved, worsened and inconclusive intervals'}
  ],
  evidence:{htmlDirectory:inspection.evidenceDirectory,htmlScreenshots:inspection.rendered.rows.map(r=>'screenshots/'+r.screenshot),nativeDirectory:native.evidenceDirectory,nativeArtifacts:native.rows.map(r=>({docx:r.docx,pdf:r.pdf}))},
  measurementClasses:{deterministic:'measured synthetic fixtures',modelJudgments:'not collected',humanVisualOrTaskAssessments:'not collected'},
  limitations:['Not the complete Dazzler agent or a matched generation trial','Null model/prompt means absent, not release-eligible inference','Runtime and retrieval timing exclude generation, rendering comparisons across hosts and human task time','Authored holdouts share corpus vocabulary; not independent population evidence','Native PDF counts do not certify content overflow or Microsoft Word'],qualityClaim:false};
await writeFile(new URL('feature-results.json',import.meta.url),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.features.map(({feature,decision})=>({feature,decision})),null,2));
