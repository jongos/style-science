export const context = {
  colorSpace: 'CIELAB-D65', background: 'white', distractors: 'gray-L50',
  separationDegrees: 5, opaque: true, effects: 'none',
  observerAssumption: 'study-screened', geometry: 'study-reference',
};
const valid = { mark: 'points', sizeDegrees: .5, context };
export const cases = [];
const add = (id, input, expected) => cases.push({ id, input, expected });
for (const [mark, sizes] of [['points', [.25, .5, 1, 2]], ['long-lines', [.05, .1, .2, .35]]]) {
  for (const sizeDegrees of sizes) add(`${mark}-${sizeDegrees}`, { ...valid, mark, sizeDegrees }, 'computed');
}
for (const mark of ['bars', 'surface', 'text', 'short-lines', '__proto__', null, [], {}]) add(`mark-${JSON.stringify(mark)}`, { ...valid, mark }, 'unknown');
for (const sizeDegrees of [null, 0, -1, .249, 2.001, '0.5', true]) add(`size-${JSON.stringify(sizeDegrees)}`, { ...valid, sizeDegrees }, 'unknown');
for (const sizeDegrees of [.049, .351]) add(`line-size-${sizeDegrees}`, { ...valid, mark: 'long-lines', sizeDegrees }, 'unknown');
for (const [key, value] of Object.entries(context)) {
  const missing = { ...context }; delete missing[key];
  add(`missing-${key}`, { ...valid, context: missing }, 'unknown');
  add(`wrong-${key}`, { ...valid, context: { ...context, [key]: typeof value === 'boolean' ? 1 : 'unsupported' } }, 'unknown');
}
for (const [id, input] of Object.entries({ null: null, array: [], empty: {}, extra: { ...valid, opacity: .5 },
  pixels: { ...valid, sizeDegrees: undefined, sizePx: 12 }, context: { ...valid, context: null },
  extraContext: { ...valid, context: { ...context, blur: 2 } }, oklab: { ...valid, context: { ...context, colorSpace: 'Oklab' } } })) add(id, input, 'unknown');
