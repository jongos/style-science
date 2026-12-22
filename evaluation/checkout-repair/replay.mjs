// Replay only local measurements. No browser, host edits or model required.
import {readFileSync} from 'node:fs';
import {reviewDelivery} from '../../inspection-comparison.mjs';

const {brief, original, wrapped, final, regression} = JSON.parse(
  readFileSync(new URL('./example.json', import.meta.url), 'utf8'));
for (const [name, run] of Object.entries({final, regression})) {
  const result = reviewDelivery(brief, original, wrapped, run, run.artifactSha256);
  console.log(name, result.verdict);
  console.table(result.final.changes.filter(row => row.check === 'overlap').map(row => ({
    width:row.environment.width, before:row.before.value, after:row.after.value,
    unit:row.after.unit, outcome:row.outcome,
  })));
}
