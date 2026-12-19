import { readFileSync } from 'node:fs';

export const reference = JSON.parse(readFileSync(new URL('./reference.json', import.meta.url)));
export const direct = {
  points: [[5.095, .80], [5.089, 2.69], [6.786, 3.20]],
  'long-lines': [[5.73, .50], [7.53, .34], [11.29, .43]],
};
const slope = {
  points: [[.0937, .0085], [.0775, .0121], [.0611, .0096]],
  'long-lines': [[.0742, .0023], [.0623, .0015], [.0425, .0009]],
};

export function compare() {
  const rows = [];
  for (const mark of Object.keys(direct)) {
    for (const [axisIndex, axis] of ['L', 'a', 'b'].entries()) {
      const table = reference[mark];
      const constant = table[axis].reduce((a, b) => a + b) / table[axis].length;
      for (const [i, size] of table.sizes.entries()) {
        const [a, b] = direct[mark][axisIndex];
        const [m, n] = slope[mark][axisIndex];
        const predictions = { constant, slope: .5 / (m - n / size), direct: a + b / size };
        const observed = table[axis][i];
        rows.push({ mark, axis, sizeDegrees: size, reference: observed, predictions,
          relativeErrors: Object.fromEntries(Object.entries(predictions).map(([k, v]) => [k, Math.abs(v - observed) / observed])) });
      }
    }
  }
  const metrics = Object.fromEntries(['constant', 'slope', 'direct'].map(k => {
    const errors = rows.map(row => row.relativeErrors[k]);
    return [k, { mean: errors.reduce((a, b) => a + b) / errors.length, maximum: Math.max(...errors) }];
  }));
  const eligible = ['direct', 'slope'].filter(k => metrics[k].mean <= .15 && metrics[k].maximum <= .35 && metrics[k].mean <= .8 * metrics.constant.mean);
  eligible.sort((a, b) => metrics[a].mean - metrics[b].mean);
  return { rows, metrics, winner: eligible[0] ?? null };
}
