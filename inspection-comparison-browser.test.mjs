import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {resolvePython} from './tools/python.mjs';
import {captureComparison} from './inspection-comparison-html.mjs';
import {verifyInspection} from './inspection.mjs';
import {comparisonPlans, compareRepair, reviewDelivery} from './inspection-comparison.mjs';

const variants = {
  original:'',
  wrapped:'@media(max-width:480px){button{position:static;display:block;margin-top:12px}}',
  shrink:'@media(max-width:480px){strong{font-size:14px;width:150px}}',
  regression:'button{position:static;display:block;margin-top:12px}@media(min-width:1000px){button{position:absolute;left:130px;top:0;margin:0}}',
  asymmetric:'button{position:static;display:block;margin:12px 0 0 28px}',
  disabled:'button{position:static;display:block;margin-top:12px}',
  omitted:'button{position:static;display:block;margin-top:12px}strong{display:none}',
  unsupported:'button{position:static;display:block;margin-top:12px}strong{clip-path:inset(0)}',
  altered:'button{position:static;display:block;margin-top:12px}',
};

function checkout(name) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Checkout</title>
  <style>
  body{margin:24px;background:#faf8f4;color:#26231f;font:16px Arial,sans-serif}
  main{max-width:640px;margin:40px auto;border-top:1px solid #a29280;padding-top:16px}
  section{position:relative;margin-top:8px}
  strong{display:inline-block;width:188px;font:700 24px/48px Arial,sans-serif;white-space:nowrap}
  button{position:absolute;right:0;top:0;width:160px;height:48px;background:#214f45;color:white;
    font:700 16px Arial,sans-serif;border:none;border-radius:6px}
  ${variants[name]}</style>
  <main>Order total<section><strong>${name==='altered'?'USD 12.49':'USD 12,490.00'}</strong>
  <button ${name==='disabled'?'disabled':''}>Pay now</button></section></main></html>`;
}

test('a narrow checkout repair preserves wide layouts, text, type size and the enabled action',async()=>{
  const {chromium}=await import(process.env.GDC_PLAYWRIGHT_MODULE || 'playwright');
  assert.ok(process.env.PLAYWRIGHT_EXECUTABLE_PATH,'Existing host browser required');
  const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH});
  const out=process.env.GDC_COMPARISON_OUTPUT;
  try {
    if (out) await mkdir(out,{recursive:false});
    const brief={
      label:{selector:'strong',text:'USD 12,490.00',minFontPx:24},
      action:{selector:'button',text:'Pay now',minFontPx:16},
      renderer:{name:browser.browserType().name(),version:browser.version()},
      environments:[360,768,1440].map(width=>({medium:'html',width,height:800,theme:'light',state:'checkout'})),
    };
    const runs={};
    for(const name of [...Object.keys(variants),'final']) {
      const html=checkout(name==='final'?'wrapped':name);
      const artifactSha256=createHash('sha256').update(html).digest('hex');
      const snapshots=[];
      for(const plan of comparisonPlans(brief,artifactSha256)) {
        const {width,height,state}=plan.environment;
        const context=await browser.newContext({viewport:{width,height},colorScheme:'light'});
        try {
          await context.route('**/*',route=>route.abort());
          const page=await context.newPage();
          await page.setContent(html);
          snapshots.push(await captureComparison(page,plan,{artifactSha256,state}));
          if(out) {
            await page.screenshot({path:join(out,name+'-'+width+'.png')});
            if(width===360 && ['original','wrapped'].includes(name))
              await page.screenshot({path:join(out,name+'.png'),clip:{x:0,y:0,width:360,height:216}});
          }
        } finally {await context.close();}
      }
      runs[name]={artifactSha256,snapshots};
    }
    // Isolate the added information using exactly the same captures for both methods.
    for(const name of ['original','shrink','regression','altered']) {
      const run=runs[name];
      const prior=comparisonPlans(brief,run.artifactSha256).map((p,i)=>verifyInspection(p,run.snapshots[i]).status);
      assert.deepEqual(prior,['pass','pass','pass'],name);
    }
    const cases=Object.keys(variants).slice(1).map(name=>({brief,baseline:runs.original,revision:runs[name]}));
    cases.push({brief,baseline:runs.asymmetric,revision:runs.wrapped});
    const reports=cases.map(x=>compareRepair(x.brief,x.baseline,x.revision));
    assert.equal(reviewDelivery(brief,runs.original,runs.wrapped,runs.final,runs.final.artifactSha256).verdict,'manual-review');
    assert.equal(reviewDelivery(brief,runs.original,runs.wrapped,runs.regression,runs.regression.artifactSha256).verdict,'hold-final');
    if(out) await writeFile(join(out,'captures.json'),JSON.stringify({brief,runs},null,2)+'\n');
    const summary=reports.map(r=>[r.verdict,...r.changes.filter(c=>c.outcome!=='preserved').map(c=>[c.environment.width,c.check,c.outcome])]);
    assert.deepEqual(reports.map(r=>r.verdict),['review-repair','reject','reject','review-repair',
      'reject','incomplete','incomplete','reject','keep-original'],JSON.stringify(summary));
    const overlap=reports[0].changes.find(c=>c.check==='overlap');
    assert.equal(overlap.before.value,36*48);
    assert.equal(overlap.after.value,0);
    assert.ok(reports[0].changes.filter(c=>c.environment.width>360).every(c=>c.outcome==='preserved'));
    assert.ok(reports[1].changes.some(c=>c.check==='label-size'&&c.outcome==='regressed'));
    assert.ok(reports[2].changes.some(c=>c.environment.width===1440&&c.check==='overlap'&&c.outcome==='regressed'));
    assert.ok(reports[4].changes.some(c=>c.check==='enabled'&&c.outcome==='regressed'));
    assert.ok(reports[7].changes.some(c=>c.check==='label-text'&&c.outcome==='regressed'));
    const py=spawnSync(resolvePython(),['-X','utf8','-c',
      'import json,sys; from inspection_comparison import compare_repair; print(json.dumps([compare_repair(**c) for c in json.load(sys.stdin)]))'],
      {encoding:'utf8',input:JSON.stringify(cases)});
    assert.equal(py.status,0,py.stderr);
    assert.deepEqual(JSON.parse(py.stdout),reports);
  } finally {await browser.close();}
});
