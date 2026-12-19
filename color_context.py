"""Experimental reconstruction of Szafir (2018), Figures 3 and 5."""
import math

_FITS = {
    'points': ((5.095, .80), (5.089, 2.69), (6.786, 3.20)),
    'long-lines': ((5.73, .50), (7.53, .34), (11.29, .43)),
}
_PROFILE = {
    'colorSpace': 'CIELAB-D65', 'background': 'white', 'distractors': 'gray-L50',
    'separationDegrees': 5, 'opaque': True, 'effects': 'none',
    'observerAssumption': 'study-screened', 'geometry': 'study-reference',
}


def reference_color_thresholds(value):
    base = dict(evidenceKind='published-model-reconstruction', releaseEligible=False,
                perceptualVerdict='unknown', accessibilityVerdict='unknown', aestheticVerdict='unknown')

    def unknown(reason):
        return dict(base, status='unknown', reason=reason)

    if not isinstance(value, dict) or set(value) - {'mark', 'sizeDegrees', 'context'}:
        return unknown('invalid-input')
    mark = value.get('mark')
    if not isinstance(mark, str) or mark not in _FITS:
        return unknown('unsupported-mark')
    size = value.get('sizeDegrees')
    low, high = (.25, 2) if mark == 'points' else (.05, .35)
    if type(size) not in (int, float) or not low <= size <= high or not math.isfinite(size):
        return unknown('unsupported-angular-size')
    context = value.get('context')
    if not isinstance(context, dict) or set(context) != set(_PROFILE) or any(
        context[k] != expected or (isinstance(expected, bool) and type(context[k]) is not bool)
        for k, expected in _PROFILE.items()
    ):
        return unknown('unsupported-or-missing-context')
    return dict(base, status='computed', model='szafir-2018-figure-3-5-direct-50pct',
                mark=mark, sizeDegrees=size, thresholdUnits='CIELAB-axis-units',
                thresholds={axis: a + b / size for axis, (a, b) in zip(('L', 'a', 'b'), _FITS[mark])},
                scope='reference-profile-assumed-not-measured; no-specific-color-pair-evaluated',
                uncertainty='not-estimated-from-rounded-reference-tables')
