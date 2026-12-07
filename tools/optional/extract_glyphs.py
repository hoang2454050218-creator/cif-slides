#!/usr/bin/env python3
"""
CIF Slides Optional Authoring Tool — Optical Bézier Glyph Extractor (CAP-FUS-027)

Extracts deterministic SVG `<path d="...">` and Canvas2D Bézier path commands
from local SIL OFL-1.1 fonts (.woff2 / .ttf / .otf) for kinetic typography,
photographic/wave apertures, and high-DPI Canvas2D `source-in` masking without
Chromium Skia `<mask>` scale wrap glitches.

Optional dependency: `fontTools` (plus `brotli` for `.woff2` files).
If `fontTools` is absent, this CLI exits gracefully with status code 2 and an
actionable install note; core CIF Slides and `npm test` never depend on it.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        prog="extract_glyphs.py",
        description=(
            "Extract SVG and Canvas2D optical Bézier glyph paths from a local "
            "SIL OFL-1.1 font (.woff2, .ttf, .otf) into JSON."
        ),
    )
    parser.add_argument(
        "--font",
        required=True,
        help="Path to local font file (.woff2, .ttf, or .otf).",
    )
    parser.add_argument(
        "--text",
        required=True,
        help="Text string whose glyph Bézier outlines should be extracted.",
    )
    parser.add_argument(
        "--out",
        required=True,
        help="Destination JSON file path for extracted glyph paths.",
    )
    parser.add_argument(
        "--scale",
        type=float,
        default=1.0,
        help=(
            "Coordinate scale multiplier applied to font units (default: 1.0). "
            "For example, with unitsPerEm=1000, --scale 0.2 yields ~200px em-size."
        ),
    )
    parser.add_argument(
        "--tracking",
        type=float,
        default=0.0,
        help="Optional extra horizontal tracking in scaled output units (default: 0.0).",
    )
    return parser.parse_args(argv)


def _round_coord(val: float) -> float:
    r = round(float(val), 2)
    return 0.0 if r == -0.0 else r


def _format_num(val: float) -> str:
    r = _round_coord(val)
    if r.is_integer():
        return str(int(r))
    return f"{r:.2f}".rstrip("0").rstrip(".")


def extract_glyph_paths(
    font_path: Path,
    text: str,
    scale: float = 1.0,
    tracking: float = 0.0,
) -> dict[str, Any]:
    try:
        from fontTools.pens.basePen import BasePen
        from fontTools.pens.boundsPen import BoundsPen
        from fontTools.pens.svgPathPen import SVGPathPen
        from fontTools.pens.transformPen import TransformPen
        from fontTools.ttLib import TTFont
    except ImportError:
        sys.stderr.write(
            "[CIF extract_glyphs] Optional dependency 'fontTools' is not installed.\n"
            "This tool is an optional offline authoring utility (CAP-FUS-027) and is NOT\n"
            "required by core CIF Slides or `npm test`.\n"
            "To enable optical Bézier glyph extraction, install:\n"
            "  pip install fonttools brotli\n"
        )
        raise SystemExit(2)

    if not font_path.exists():
        sys.stderr.write(f"[CIF extract_glyphs] Font file not found: {font_path}\n")
        raise SystemExit(2)

    if scale <= 0:
        sys.stderr.write(f"[CIF extract_glyphs] --scale must be > 0 (got {scale})\n")
        raise SystemExit(2)

    try:
        font = TTFont(str(font_path))
    except ImportError as exc:
        sys.stderr.write(
            f"[CIF extract_glyphs] Optional decompression dependency missing for '{font_path.name}': {exc}\n"
            "For .woff2 fonts, install: pip install brotli\n"
        )
        raise SystemExit(2)
    except Exception as exc:
        sys.stderr.write(f"[CIF extract_glyphs] Failed to load font '{font_path}': {exc}\n")
        raise SystemExit(2)

    class CanvasCommandPen(BasePen):
        """Records Y-down Canvas2D path primitives (M, L, Q, C, Z)."""

        def __init__(self, glyph_set: Any) -> None:
            super().__init__(glyph_set)
            self.ops: list[list[Any]] = []

        def _moveTo(self, p0: tuple[float, float]) -> None:
            self.ops.append(["M", _round_coord(p0[0]), _round_coord(p0[1])])

        def _lineTo(self, p1: tuple[float, float]) -> None:
            self.ops.append(["L", _round_coord(p1[0]), _round_coord(p1[1])])

        def _qCurveToOne(self, p1: tuple[float, float], p2: tuple[float, float]) -> None:
            self.ops.append(
                [
                    "Q",
                    _round_coord(p1[0]),
                    _round_coord(p1[1]),
                    _round_coord(p2[0]),
                    _round_coord(p2[1]),
                ]
            )

        def _curveToOne(
            self,
            p1: tuple[float, float],
            p2: tuple[float, float],
            p3: tuple[float, float],
        ) -> None:
            self.ops.append(
                [
                    "C",
                    _round_coord(p1[0]),
                    _round_coord(p1[1]),
                    _round_coord(p2[0]),
                    _round_coord(p2[1]),
                    _round_coord(p3[0]),
                    _round_coord(p3[1]),
                ]
            )

        def _closePath(self) -> None:
            self.ops.append(["Z"])

        def _endPath(self) -> None:
            pass

    glyph_set = font.getGlyphSet()
    cmap = font.getBestCmap() or {}
    head = font["head"]
    hhea = font["hhea"]
    hmtx = font["hmtx"].metrics

    upm = int(head.unitsPerEm)
    ascent = int(hhea.ascent)
    descent = int(hhea.descent)
    baseline_y = _round_coord(ascent * scale)
    line_height = _round_coord((ascent - descent) * scale)

    font_family = font_path.stem
    try:
        name_table = font["name"]
        rec = name_table.getBestFamilyName()
        if rec:
            font_family = str(rec)
    except Exception:
        pass

    glyphs_out: list[dict[str, Any]] = []
    combined_svg_parts: list[str] = []
    combined_canvas_ops: list[list[Any]] = []
    cursor_x = 0.0

    min_x: float | None = None
    min_y: float | None = None
    max_x: float | None = None
    max_y: float | None = None

    for idx, ch in enumerate(text):
        cp = ord(ch)
        glyph_name = cmap.get(cp)
        if glyph_name is None or glyph_name not in glyph_set:
            if ch == " ":
                space_adv = _round_coord(upm * 0.28 * scale)
                glyphs_out.append(
                    {
                        "index": idx,
                        "char": ch,
                        "codepoint": f"U+{cp:04X}",
                        "glyph_name": None,
                        "x_offset": _round_coord(cursor_x),
                        "advance_width": space_adv,
                        "bbox": None,
                        "svg_d": "",
                        "canvas_ops": [],
                    }
                )
                cursor_x += space_adv + tracking
                continue
            sys.stderr.write(
                f"[CIF extract_glyphs] Glyph for '{ch}' (U+{cp:04X}) not found in '{font_path.name}'.\n"
            )
            raise SystemExit(2)

        adv_raw = hmtx.get(glyph_name, (int(upm * 0.5), 0))[0]
        adv_scaled = _round_coord(adv_raw * scale)

        # Affine transform: flip Y axis (font Y-up -> screen Y-down), place baseline at baseline_y, shift by cursor_x
        matrix = (scale, 0.0, 0.0, -scale, cursor_x, baseline_y)

        svg_pen = SVGPathPen(glyph_set, ntos=_format_num)
        t_svg_pen = TransformPen(svg_pen, matrix)
        glyph_set[glyph_name].draw(t_svg_pen)
        svg_d = svg_pen.getCommands()

        canvas_pen = CanvasCommandPen(glyph_set)
        t_canvas_pen = TransformPen(canvas_pen, matrix)
        glyph_set[glyph_name].draw(t_canvas_pen)

        bounds_pen = BoundsPen(glyph_set)
        t_bounds_pen = TransformPen(bounds_pen, matrix)
        glyph_set[glyph_name].draw(t_bounds_pen)
        bbox = None
        if bounds_pen.bounds is not None:
            bx0, by0, bx1, by1 = bounds_pen.bounds
            bbox = {
                "x": _round_coord(bx0),
                "y": _round_coord(by0),
                "width": _round_coord(bx1 - bx0),
                "height": _round_coord(by1 - by0),
            }
            min_x = bx0 if min_x is None else min(min_x, bx0)
            min_y = by0 if min_y is None else min(min_y, by0)
            max_x = bx1 if max_x is None else max(max_x, bx1)
            max_y = by1 if max_y is None else max(max_y, by1)

        if svg_d:
            combined_svg_parts.append(svg_d)
            combined_canvas_ops.extend(canvas_pen.ops)

        glyphs_out.append(
            {
                "index": idx,
                "char": ch,
                "codepoint": f"U+{cp:04X}",
                "glyph_name": glyph_name,
                "x_offset": _round_coord(cursor_x),
                "advance_width": adv_scaled,
                "bbox": bbox,
                "svg_d": svg_d,
                "canvas_ops": canvas_pen.ops,
            }
        )
        cursor_x += adv_scaled + (tracking if idx < len(text) - 1 else 0.0)

    font.close()

    total_advance = _round_coord(cursor_x)
    tight_bbox = (
        {
            "x": _round_coord(min_x),
            "y": _round_coord(min_y),
            "width": _round_coord(max_x - min_x),
            "height": _round_coord(max_y - min_y),
        }
        if min_x is not None and min_y is not None and max_x is not None and max_y is not None
        else {"x": 0.0, "y": 0.0, "width": total_advance, "height": line_height}
    )

    pad = _round_coord(max(4.0, tight_bbox["height"] * 0.08))
    vb_x = _round_coord(tight_bbox["x"] - pad)
    vb_y = _round_coord(tight_bbox["y"] - pad)
    vb_w = _round_coord(tight_bbox["width"] + pad * 2)
    vb_h = _round_coord(tight_bbox["height"] + pad * 2)

    return {
        "schema_version": "cif-glyph-paths/1.0.0",
        "capability_id": "CAP-FUS-027",
        "font_file": font_path.name,
        "font_family": font_family,
        "text": text,
        "scale": scale,
        "tracking": tracking,
        "coordinate_system": "Y_DOWN_SCREEN",
        "metrics": {
            "units_per_em": upm,
            "ascent": ascent,
            "descent": descent,
            "baseline_y": baseline_y,
            "line_height": line_height,
            "total_advance": total_advance,
            "tight_bbox": tight_bbox,
        },
        "viewBox": f"{_format_num(vb_x)} {_format_num(vb_y)} {_format_num(vb_w)} {_format_num(vb_h)}",
        "combined_svg_d": " ".join(combined_svg_parts),
        "combined_canvas_ops": combined_canvas_ops,
        "glyphs": glyphs_out,
    }


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    result = extract_glyph_paths(
        font_path=Path(args.font),
        text=args.text,
        scale=args.scale,
        tracking=args.tracking,
    )
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(
        f"[CIF extract_glyphs] Extracted {len(result['glyphs'])} glyph(s) for {result['text']!r} "
        f"-> {out_path} (viewBox='{result['viewBox']}')"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
