import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {captureInspection} from './inspection-html.mjs';
import {verifyInspection} from './inspection.mjs';
import {resolvePython} from './tools/python.mjs';
test('host-rendered font, ancestor clipping and declared control-state evidence',async()=>{
  const {chromium}=await import(process.env.GDC_PLAYWRIGHT_MODULE||'playwright');
  assert.ok(process.env.PLAYWRIGHT_EXECUTABLE_PATH,'Existing host browser required');
  const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH});
  const out=new URL('./dist/extended-inspection/',import.meta.url);await mkdir(out,{recursive:true});
  const font=await readFile(new URL('./site/fonts/InterVariable.woff2',import.meta.url));
  const rows=[];
  try {
    for(const width of [390,1280]) for(const variant of ['normal','fallback','ancestor-clip','expanded','error','loading','state-missing','unsupported-paint']) {
      const html=`<!doctype html><style>@font-face{font-family:Fixture;src:url(data:font/woff2;base64,${font.toString('base64')})}body{margin:20px}#outer{width:${variant==='ancestor-clip'?40:300}px;overflow:hidden}#text{font:16px ${variant==='fallback'?'DefinitelyMissing,serif':'Fixture'};width:280px;${variant==='unsupported-paint'?'clip-path:circle(20px)':''}}</style><div id="outer"><div id="text">Original text for measurement</div></div><button id="target" aria-expanded="${variant==='expanded'}" aria-invalid="${variant==='error'}" aria-busy="${variant==='loading'}">Continue</button>`;
      const context=await browser.newContext({viewport:{width,height:844},colorScheme:'light'});
      try {
        await context.route('**/*',r=>r.abort());const page=await context.newPage();await page.setContent(html);
        const artifactSha256=createHash('sha256').update(html).digest('hex');
        const expectedState=['expanded','error','loading'].includes(variant)?variant:variant==='state-missing'?'expanded':'enabled';
        const plan={schemaVersion:1,artifactSha256,environment:{medium:'html',width,height:844,theme:'light',state:variant},renderer:{name:'chromium',version:browser.version()},checks:[{id:'font',kind:'font-rendered-family',selector:'#text',expected:'Inter Variable'},{id:'text',kind:'text-clip',selector:'#text'},{id:'state',kind:'control-state',selector:'#target',expected:expectedState}]};
        const snapshot=await captureInspection(page,plan,{artifactSha256,state:variant});
        const report=verifyInspection(plan,snapshot),statuses=Object.fromEntries(report.results.map(r=>[r.id,r.status]));
        assert.equal(statuses.font,variant==='fallback'?'fail':'pass',JSON.stringify(snapshot.observations.font));
        assert.equal(statuses.text,variant==='ancestor-clip'?'fail':variant==='unsupported-paint'?'unknown':'pass');
        assert.equal(statuses.state,variant==='state-missing'?'fail':'pass');
        const screenshot=`${variant}-${width}.png`;await page.screenshot({path:fileURLToPath(new URL(screenshot,out))});
        rows.push({variant,width,plan,snapshot,report,screenshot});
      } finally {await context.close();}
    }
    const run=spawnSync(resolvePython(),['-c','import json,sys; from inspection import verify_inspection; print(json.dumps([verify_inspection(x["plan"],x["snapshot"]) for x in json.load(sys.stdin)]))'],{input:JSON.stringify(rows),encoding:'utf8'});
    assert.equal(run.status,0,run.stderr);assert.deepEqual(JSON.parse(run.stdout),rows.map(r=>r.report));
    await writeFile(new URL('report.json',out),JSON.stringify({rows,qualityClaim:false},null,2)+'\n');
  } finally {await browser.close();}
});
