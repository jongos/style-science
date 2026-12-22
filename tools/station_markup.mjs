import {readFile} from 'node:fs/promises';
import {compareDirections} from '../divergence.mjs';

const display = {
  departure:['Departs','17:24'], destination:['To','York'], platform:['Platform','6']
};
const captions = ['Departure first', 'Same order, new colors', 'Platform first'];
const caption = ([kind,a,b]) => kind === 'precedes' ? a+' before '+b : a+' takes priority over '+b;

export async function stationMarkup() {
  const study = JSON.parse(await readFile(new URL('../examples/station-directions.json',import.meta.url),'utf8'));
  const {pairs} = compareDirections(study);
  const boards = study.entries.map(({design},i) => {
    // Derive the visible sequence from the measured edges, never the JSON array order.
    const fields = design.nodes.filter(n => n.kind === 'data');
    const order = design.relations.filter(r => r.kind === 'precedes');
    const nodes = [fields.find(n => !order.some(r => r.to === n.id))];
    while (nodes.length < fields.length) {
      const next = order.filter(r => r.from === nodes.at(-1)?.id);
      if (next.length !== 1) throw Error('Expected a single station reading order');
      nodes.push(fields.find(n => n.id === next[0].to));
    }
    const priority = design.relations.find(r => r.kind === 'emphasizes');
    if (nodes.length !== 3 || !nodes.every(n => n && Object.hasOwn(display,n.role)) ||
        priority?.from !== nodes[0].id || priority.to !== nodes[2].id)
      throw Error('Station content or hierarchy changed. Review the worked example.');
    const style = nodes[0].tokenRefs[0].startsWith('night.') ? ' night' : '';
    const cells = nodes.map(n => {
      const [name,value] = display[n.role];
      const emphasis = n.id === priority.from ? ' priority' : '';
      return `<div class="station-cell${emphasis}"><dt>${name}</dt><dd>${value}</dd></div>`;
    }).join('');
    const pair = pairs[i-1];
    const score = pair ? (pair.added.length+pair.removed.length)+' / '+pair.union : 'Reference';
    return `<div class="station-variant"><h4>${captions[i]} <span>${score}</span></h4><dl class="station-row${style}">${cells}</dl></div>`;
  }).join('');
  const change = pairs[1];
  const list = items => items.map(item=>`<li>${caption(item)}</li>`).join('');
  return `<aside id="station-study" aria-labelledby="station-title">
    <h3 id="station-title">Same train. Different question.</h3>
    <p>Are you looking up a departure or running for a platform? Compare each board with the first. The fraction counts relationships that changed out of all the relationships in the pair.</p>
    <label><input type="checkbox" id="neutral-board"> Remove the styling</label>
    ${boards}
    <details><summary>Why six out of nine?</summary>
    <p>All three facts still belong to the same service. Those three relationships stay. We remove three others and add three in their place.</p>
    <strong>Removed</strong><ul>${list(change.removed)}</ul>
    <strong>Added</strong><ul>${list(change.added)}</ul>
    <p>The count describes the declared order and emphasis. It cannot tell us where a traveler looked or whether they caught the train.</p>
    </details>
  </aside>`;
}
