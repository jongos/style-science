// Host provides an already-rendered page, exact artifact hash and interaction state.
import {inspectionFingerprint} from './inspection.mjs';

export async function captureInspection(page, plan, {artifactSha256,state,timeoutMs=1500}={}) {
  plan=structuredClone(plan);
  const planHash=inspectionFingerprint(plan);
  if(!Number.isInteger(timeoutMs) || timeoutMs<50 || timeoutMs>10000) throw Error('Invalid bounded settle timeout');
  const payload=await page.evaluate(async({checks,timeoutMs})=>{
    let timer;
    const ready=await Promise.race([document.fonts.ready.then(()=>true),new Promise(resolve=>{timer=setTimeout(()=>resolve(false),timeoutMs);})]);
    clearTimeout(timer);
    const signature=()=>JSON.stringify(checks.map(c=>{try{const el=document.querySelector(c.selector);const r=el?.getBoundingClientRect();return r?[r.x,r.y,r.width,r.height,el.scrollWidth,el.scrollHeight]:null;}catch{return null;}}));
    const first=signature(); await new Promise(resolve=>setTimeout(resolve,50));
    const second=signature(); await new Promise(resolve=>setTimeout(resolve,50));
    const settled=ready && first===second && second===signature() && !document.getAnimations().some(a=>a.playState==='running');
    const observations={};
    for(const c of checks) {
      let facts={unknown:'unsupported-instrument'};
      try {
        const nodes=document.querySelectorAll(c.selector);
        if(nodes.length!==1) throw Error('Selector must identify one element');
        const el=nodes[0],s=getComputedStyle(el),r=el.getBoundingClientRect();
        if(!(el instanceof HTMLElement) || !r.width || !r.height || s.visibility!=='visible') throw Error('Nonvisible or unsupported target');
        for(let p=el;p;p=p.parentElement) {
          const ps=getComputedStyle(p);
          if(ps.transform!=='none' || (ps.zoom!=='normal' && Number(ps.zoom)!==1) || Number(ps.opacity)!==1) throw Error('Unsupported paint or transform');
        }
        if(c.kind==='scroll-containment') facts={scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight};
        if(c.kind==='font-rendered-family') facts={pending:true};
        if(c.kind==='control-state') {
          const states={expanded:el.getAttribute('aria-expanded')==='true',error:el.getAttribute('aria-invalid')==='true',loading:el.getAttribute('aria-busy')==='true',disabled:el.matches(':disabled')||el.getAttribute('aria-disabled')==='true',enabled:!el.matches(':disabled')&&el.getAttribute('aria-disabled')!=='true'};
          facts=Object.hasOwn(states,c.expected)?{matchesExpected:states[c.expected]}:{unknown:'Unsupported declared control state'};
        }
        if(c.kind==='text-clip') {
          if(el.children.length) throw Error('Text clipping instrument requires a text-only element');
          const range=document.createRange();range.selectNodeContents(el);
          const rects=[...range.getClientRects()].filter(r=>r.width&&r.height);
          let left=0,top=0,right=innerWidth,bottom=innerHeight;
          for(let p=el;p;p=p.parentElement) {
            const ps=getComputedStyle(p),pr=p.getBoundingClientRect();
            if(ps.clipPath!=='none'||ps.maskImage!=='none'||ps.writingMode!=='horizontal-tb'||ps.clip!=='auto') throw Error('Unsupported text clipping paint');
            if(ps.overflowX!=='visible') {left=Math.max(left,pr.left+p.clientLeft);right=Math.min(right,pr.left+p.clientLeft+p.clientWidth);}
            if(ps.overflowY!=='visible') {top=Math.max(top,pr.top+p.clientTop);bottom=Math.min(bottom,pr.top+p.clientTop+p.clientHeight);}
          }
          facts={hasText:Boolean(el.textContent.trim()&&rects.length),contained:rects.every(r=>r.left>=left-.5&&r.right<=right+.5&&r.top>=top-.5&&r.bottom<=bottom+.5),lineRectCount:rects.length};
        }
        if(c.kind==='font-face-loaded') {
          const family=String(c.expected??'').replaceAll('"','').replaceAll("'",'');
          const faces=[...document.fonts].filter(f=>f.family.replaceAll('"','').replaceAll("'",'')===family);
          facts=faces.length?{declared:s.fontFamily.split(',')[0].trim().replaceAll('"','').replaceAll("'",'')===family,loaded:faces.every(f=>f.status==='loaded')}:{unknown:'No inspectable FontFace declaration; system fallback is not certified'};
        }
        if(c.kind==='focus-target') facts={focused:document.activeElement===el,enabled:!el.matches(':disabled') && el.getAttribute('aria-disabled')!=='true'};
        if(c.kind==='focus-outline') facts=s.boxShadow!=='none'?{unknown:'Shadow-based indicator needs paint review'}:{focused:document.activeElement===el,outlinePresent:parseFloat(s.outlineWidth)>0 && !['none','hidden'].includes(s.outlineStyle) && s.outlineColor!=='transparent' && !/rgba\([^)]*,\s*0\)/.test(s.outlineColor)};
        if(c.kind==='center-hit-target') {const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);facts={centerHitsTarget:Boolean(hit && (hit===el || el.contains(hit)))};}
      } catch(error) {facts={unknown:error.message};}
      observations[c.id]={source:'rendered',facts};
    }
    return {settled,observations,width:innerWidth,height:innerHeight,theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'};
  },{checks:plan.checks,timeoutMs});
  const browser=page.context().browser();
  // Chrome exposes actual glyph-bearing font families separately from CSS declarations.
  for(const c of plan.checks.filter(c=>c.kind==='font-rendered-family')) {
    if(!payload.observations[c.id]?.facts?.pending) continue;
    let session;
    try {
      if(!payload.settled) throw Error('Unsettled layout');
      session=await page.context().newCDPSession(page);
      await session.send('DOM.enable');await session.send('CSS.enable');
      const {root}=await session.send('DOM.getDocument');
      const {nodeIds}=await session.send('DOM.querySelectorAll',{nodeId:root.nodeId,selector:c.selector});
      if(nodeIds.length!==1||!c.expected) throw Error('Expected one target and explicit font family');
      const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId:nodeIds[0]});
      const used=fonts.filter(f=>f.glyphCount>0);
      payload.observations[c.id]={source:'rendered',facts:{hasGlyphs:used.length>0,expectedFamilyOnly:used.length>0&&used.every(f=>f.familyName===c.expected),fonts:used}};
    } catch(error) {payload.observations[c.id]={source:'rendered',facts:{unknown:error.message}};}
    finally {if(session) await session.detach();}
  }
  return {planHash,artifactSha256,environment:{medium:'html',width:payload.width,height:payload.height,theme:payload.theme,state},
    renderer:{name:browser?.browserType().name()??'unknown',version:browser?.version()??'unknown'},settled:payload.settled,observations:payload.observations};
}
