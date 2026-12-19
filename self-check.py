"""Declared token/CSS design self-check without rendered observations. Standard library only."""

import json
import math
import re
import sys
from pathlib import Path

from gdc import contrast
from tokens import import_tokens

DEFAULT_POLICY = {
    "spacingGridPx": 4,
    "minDistinctFontSizes": 3,
    "contrastBody": 4.5,
    "contrastLarge": 3,
    "largeTextPx": 24,
}


def _scalar(value):
    return isinstance(value, str) and value and not any(0xD800 <= ord(c) <= 0xDFFF for c in value)


def _hex6(value):
    return isinstance(value, str) and re.fullmatch(r"#[0-9a-fA-F]{6}", value)


def _positive(value):
    return type(value) in (int, float) and 0 < value <= sys.float_info.max


def _valid_ratio(value):
    return _positive(value) and 1 <= value <= 21


def _off_grid(value, grid):
    remainder = abs(math.fmod(value, grid))
    return min(remainder, grid - remainder) > 0.001


def _validate(payload):
    policy = payload.get("policy", {})
    if not isinstance(policy, dict):
        raise ValueError("Invalid policy")
    for key, value in policy.items():
        if (key not in DEFAULT_POLICY or not _positive(value)
                or (key.startswith("contrast") and not _valid_ratio(value))
                or (key == "minDistinctFontSizes" and (value > 2**53 - 1 or value % 1))):
            raise ValueError("Invalid policy " + key)
    pairs = payload.get("contrastPairs", [])
    if not isinstance(pairs, list):
        raise ValueError("Invalid contrastPairs")
    for pair in pairs:
        if (not isinstance(pair, dict)
                or ("minRatio" in pair and not _valid_ratio(pair["minRatio"]))
                or ("largeText" in pair and not isinstance(pair["largeText"], bool))
                or ("fontSizePx" in pair and not _positive(pair["fontSizePx"]))):
            raise ValueError("Invalid contrast pair")
    return {**DEFAULT_POLICY, **policy}


def _source(css):
    if not isinstance(css, str):
        return ""
    return re.sub(r"""/\*[\s\S]*?(?:\*/|$)|"(?:\\.|[^"\\])*(?:"|$)|'(?:\\.|[^'\\])*(?:'|$)""", " ", css)


def collect_font_sizes_px(css, root_px=16.0):
    out = set()
    sizes = r"(?:^|[;{])\s*font-size\s*:\s*(\d*\.?\d+)(px|rem)\s*(?:!important\s*)?(?=[;}]|$)"
    for match in re.finditer(sizes, _source(css), re.I | re.ASCII):
        px = float(match[1]) * (root_px if match[2].lower() == "rem" else 1)
        if _positive(px):
            out.add(px)
    return sorted(out)


def collect_spacing_px(css):
    out = []
    props = (r"(?:^|[;{])\s*(?:(?:margin|padding)(?:-(?:top|bottom|left|right|inline|block))?"
             r"|(?:row-|column-)?gap)\s*:\s*([^;}{]+)")
    for match in re.finditer(props, _source(css), re.I | re.ASCII):
        for part in re.sub(r"!important\s*$", "", match[1], flags=re.I).split():
            px = re.fullmatch(r"(-?\d*\.?\d+)px", part, re.I | re.ASCII)
            if px and math.isfinite(float(px[1])):
                out.append(float(px[1]))
    return out


def _status_from(results):
    if any(r.get("status") == "fail" for r in results):
        return "fail"
    if any(r.get("status") == "unknown" for r in results):
        return "unknown"
    if results:
        return "pass"
    return "unknown"


def run_design_self_check(input_payload):
    if not isinstance(input_payload, dict):
        raise ValueError("Input must be an object")
    policy = _validate(input_payload)
    results = []
    candidates = []

    if "tokens" in input_payload:
        report = import_tokens(input_payload["tokens"])
        status = (
            "pass"
            if report["status"] == "supported"
            else "fail"
            if report["status"] == "invalid"
            else "unknown"
        )
        results.append(
            {
                "id": "tokens-import",
                "kind": "declared",
                "status": status,
                "detail": report["status"],
                "diagnostics": len(report["diagnostics"]),
            }
        )
        px_vals = [
            t["value"]["value"]
            for t in report["tokens"]
            if t["type"] == "dimension"
            and isinstance(t.get("value"), dict)
            and t["value"].get("unit") == "px"
        ]
        rem_vals = [
            t["value"]["value"]
            for t in report["tokens"]
            if t["type"] == "dimension"
            and isinstance(t.get("value"), dict)
            and t["value"].get("unit") == "rem"
        ]
        grid = policy["spacingGridPx"]
        off = [v for v in px_vals if _off_grid(v, grid)]
        if px_vals:
            candidates.append(
                {
                    "id": "token-spacing-grid",
                    "kind": "candidate",
                    "status": "fail" if off else "pass",
                    "measured": {
                        "onGrid": len(px_vals) - len(off),
                        "offGrid": len(off),
                        "gridPx": grid,
                        "examples": off[:5],
                    },
                    "scope": "Declared px dimensions only; not a complete spacing audit",
                }
            )
        elif rem_vals:
            candidates.append(
                {
                    "id": "token-spacing-grid",
                    "kind": "candidate",
                    "status": "unknown",
                    "detail": "Only rem dimensions present; no px grid test",
                }
            )

    pairs = input_payload.get("contrastPairs") or []
    if not pairs:
        results.append(
            {
                "id": "contrast-pairs",
                "kind": "declared",
                "status": "unknown",
                "detail": "No contrastPairs supplied",
            }
        )
    else:
        for index, pair in enumerate(pairs):
            pair_id = pair.get("id") if _scalar(pair.get("id")) else f"pair-{index + 1}"
            if not _hex6(pair.get("foreground")) or not _hex6(pair.get("background")):
                results.append(
                    {
                        "id": pair_id,
                        "kind": "declared",
                        "check": "contrast",
                        "status": "unknown",
                        "detail": "Opaque #rrggbb required",
                    }
                )
                continue
            ratio = contrast(pair["foreground"], pair["background"])
            large = pair.get("largeText") is True or (
                isinstance(pair.get("fontSizePx"), (int, float))
                and pair["fontSizePx"] >= policy["largeTextPx"]
            )
            minimum = (
                pair["minRatio"]
                if isinstance(pair.get("minRatio"), (int, float))
                else policy["contrastLarge"]
                if large
                else policy["contrastBody"]
            )
            results.append(
                {
                    "id": pair_id,
                    "kind": "declared",
                    "check": "contrast",
                    "status": "pass" if ratio >= minimum else "fail",
                    "ratio": math.floor(ratio * 100 + 0.5) / 100,
                    "required": minimum,
                    "foreground": pair["foreground"].lower(),
                    "background": pair["background"].lower(),
                }
            )

    css = input_payload.get("css")
    if isinstance(css, str) and css.strip():
        css = _source(css)
        focus = bool(re.search(r":focus(?:-visible)?(?![\w-])[^{}]*\{", css, re.I | re.ASCII))
        reduced = bool(re.search(r"@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{", css, re.I))
        candidates.extend([
            {"id": "css-focus", "kind": "candidate", "status": "unknown",
             "measured": {"selectorFound": focus}, "scope": "Inspect keyboard focus in a renderer"},
            {"id": "css-reduced-motion", "kind": "candidate", "status": "unknown",
             "measured": {"queryFound": reduced}, "scope": "Inspect motion with the preference enabled"},
        ])
        sizes = collect_font_sizes_px(css)
        min_steps = policy["minDistinctFontSizes"]
        if sizes:
            candidates.append(
                {
                    "id": "css-type-scale",
                    "kind": "candidate",
                    "status": "pass" if len(sizes) >= min_steps else "fail",
                    "measured": {"distinctSizes": len(sizes), "sizes": sizes},
                    "scope": "font-size declarations in supplied CSS only",
                }
            )
        else:
            candidates.append(
                {
                    "id": "css-type-scale",
                    "kind": "candidate",
                    "status": "unknown",
                    "detail": "No font-size values found",
                }
            )
        spacing = collect_spacing_px(css)
        grid = policy["spacingGridPx"]
        off = [v for v in spacing if _off_grid(v, grid)]
        if spacing:
            candidates.append(
                {
                    "id": "css-spacing-grid",
                    "kind": "candidate",
                    "status": "fail" if off else "pass",
                    "measured": {
                        "values": len(spacing),
                        "offGrid": len(off),
                        "gridPx": grid,
                        "examples": off[:5],
                    },
                    "scope": "margin/padding/gap px values in supplied CSS only",
                }
            )
        var_colors = bool(re.search(r"var\(\s*--[^)]+\)", css, re.I))
        blocks = re.finditer(r"(?:^|[{}])([^{}]*)\{([^{}]*)(?=\})", css)
        hex_outside = any(
            block[1].strip().lower() != ":root" and re.search(r"#[0-9a-fA-F]{3,8}\b", block[2], re.ASCII)
            for block in blocks
        )
        candidates.append(
            {
                "id": "css-token-indirection",
                "kind": "candidate",
                "status": "pass" if var_colors and not hex_outside else "unknown",
                "measured": {"usesCustomProperties": var_colors, "hexOutsideRoot": hex_outside},
                "scope": "Heuristic only; inline styles and preprocessors may bypass this",
            }
        )
    elif "css" in input_payload:
        results.append(
            {
                "id": "css-source",
                "kind": "declared",
                "status": "unknown",
                "detail": "Empty or non-string css",
            }
        )

    declared = [r for r in results if r.get("kind") == "declared"]
    return {
        "schemaVersion": 1,
        "status": _status_from(declared),
        "results": results,
        "candidates": candidates,
        "qualityClaim": False,
        "scope": "Status covers token import and declared contrast only. CSS hints require review.",
    }


if __name__ == "__main__":
    try:
        payload = (
            json.load(sys.stdin)
            if not sys.argv[1:]
            else json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
        )
        print(json.dumps(run_design_self_check(payload), indent=2))
    except Exception as exc:
        print(str(exc), file=sys.stderr)
        raise SystemExit(1) from exc