// Experimental reconstruction of Szafir (2018), Figures 3 and 5. See protocol.
const fits = {
  points: [[5.095, .80], [5.089, 2.69], [6.786, 3.20]],
  'long-lines': [[5.73, .50], [7.53, .34], [11.29, .43]],
};
const profile = {
  colorSpace: 'CIELAB-D65', background: 'white', distractors: 'gray-L50',
  separationDegrees: 5, opaque: true, effects: 'none',
  observerAssumption: 'study-screened', geometry: 'study-reference',
};
const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);

export function referenceColorThresholds(input) {
  const base = { evidenceKind: 'published-model-reconstruction', releaseEligible: false,
    perceptualVerdict: 'unknown', accessibilityVerdict: 'unknown', aestheticVerdict: 'unknown' };
  const unknown = reason => ({ ...base, status: 'unknown', reason });
  if (!object(input) || Object.keys(input).some(k => !['mark', 'sizeDegrees', 'context'].includes(k))) return unknown('invalid-input');
  if (typeof input.mark !== 'string' || !Object.hasOwn(fits, input.mark)) return unknown('unsupported-mark');
  const size = input.sizeDegrees;
  const [min, max] = input.mark === 'points' ? [.25, 2] : [.05, .35];
  if (!Number.isFinite(size) || size < min || size > max) return unknown('unsupported-angular-size');
  if (!object(input.context) || Object.keys(input.context).length !== Object.keys(profile).length ||
      Object.entries(profile).some(([k, v]) => input.context[k] !== v)) return unknown('unsupported-or-missing-context');
  return { ...base, status: 'computed', model: 'szafir-2018-figure-3-5-direct-50pct',
    mark: input.mark, sizeDegrees: size, thresholdUnits: 'CIELAB-axis-units',
    thresholds: Object.fromEntries(fits[input.mark].map(([a, b], i) => [['L', 'a', 'b'][i], a + b / size])),
    scope: 'reference-profile-assumed-not-measured; no-specific-color-pair-evaluated',
    uncertainty: 'not-estimated-from-rounded-reference-tables' };
}
