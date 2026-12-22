// The host supplies an isolated, already-rendered page and the digest of its actual input.
import {captureInspection} from './inspection-html.mjs';
import {randomUUID} from 'node:crypto';

export async function captureComparison(page, plan, options) {
  const sample = () => page.evaluate(checks => {
    const facts = {};
    for (const {id,selector,expected} of checks) {
      if (!['label','action'].includes(id)) continue;
      try {
        const targets = document.querySelectorAll(selector);
        const el = targets[0];
        if (targets.length !== 1 || !(el instanceof HTMLElement) || el.getClientRects().length !== 1 ||
            (id === 'action' && !el.matches('button,a[href]'))) continue;
        const {left,top,right,bottom} = el.getBoundingClientRect();
        const doc = document.documentElement;
        facts[id] = {
          matchesText:el.innerText.trim() === expected.trim(),
          fontPx:parseFloat(getComputedStyle(el).fontSize),
          box:{left,top,right,bottom},
          overflowPx:Math.max(0, doc.scrollWidth - doc.clientWidth),
        };
      } catch { /* Missing or invalid selectors stay unmeasured. */ }
    }
    return facts;
  }, plan.checks);
  const before = await sample();
  const snapshot = await captureInspection(page, plan, options);
  snapshot.captureId = randomUUID();
  const after = await sample();
  if (JSON.stringify(before) !== JSON.stringify(after)) snapshot.settled = false;
  for (const [id, facts] of Object.entries(after)) Object.assign(snapshot.observations[id].facts, facts);
  return snapshot;
}
