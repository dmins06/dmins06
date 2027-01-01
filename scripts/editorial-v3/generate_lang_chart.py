#!/usr/bin/env python3
"""
Generate an editorial DIMINN-styled SVG donut chart of GitHub programming
languages across dmins06's non-fork public repositories via `gh api`.
"""

import json
import math
import subprocess
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
OUT_SVG = REPO_ROOT / "assets" / "editorial-v3" / "github-languages.svg"
USERNAME = "dmins06"

# Harmonized DIMINN Editorial palette for chart slices
SLICE_COLORS = [
    "#DAA493",  # Muted Rose (Top 1)
    "#821F2D",  # Wine Red (Top 2)
    "#F7EFE8",  # Ivory (Top 3)
    "#B86B64",  # Terracotta Rose
    "#9C4552",  # Dusty Wine
    "#E3C2B4",  # Warm Sand
    "#6B3641",  # Deep Plum (Other)
]


def fetch_language_stats(username: str):
    repos_raw = subprocess.check_output(
        ["gh", "api", "--paginate", f"users/{username}/repos?per_page=100&type=owner"],
        text=True,
    )
    repos = json.loads(repos_raw)
    totals: dict[str, int] = {}
    repo_count = 0
    for r in repos:
        if r.get("fork"):
            continue
        repo_count += 1
        name = r["name"]
        langs_raw = subprocess.check_output(
            ["gh", "api", f"repos/{username}/{name}/languages"],
            text=True,
        )
        langs = json.loads(langs_raw)
        for lang, nbytes in langs.items():
            totals[lang] = totals.get(lang, 0) + int(nbytes)
    return totals, repo_count


def polar(cx: float, cy: float, r: float, angle_deg: float):
    rad = math.radians(angle_deg - 90.0)
    return cx + r * math.cos(rad), cy + r * math.sin(rad)


def donut_arc_path(cx: float, cy: float, r_outer: float, r_inner: float, start_deg: float, end_deg: float) -> str:
    # Small visual gap between slices for crisp editorial separation
    span = end_deg - start_deg
    if span >= 359.9:
        end_deg = start_deg + 359.9
    large = 1 if (end_deg - start_deg) > 180 else 0
    x1, y1 = polar(cx, cy, r_outer, start_deg)
    x2, y2 = polar(cx, cy, r_outer, end_deg)
    x3, y3 = polar(cx, cy, r_inner, end_deg)
    x4, y4 = polar(cx, cy, r_inner, start_deg)
    return (
        f"M {x1:.2f} {y1:.2f} "
        f"A {r_outer:.2f} {r_outer:.2f} 0 {large} 1 {x2:.2f} {y2:.2f} "
        f"L {x3:.2f} {y3:.2f} "
        f"A {r_inner:.2f} {r_inner:.2f} 0 {large} 0 {x4:.2f} {y4:.2f} Z"
    )


def build_svg(totals: dict[str, int], repo_count: int) -> str:
    sorted_items = sorted(totals.items(), key=lambda x: -x[1])
    grand = sum(v for _, v in sorted_items) or 1

    # Top 6 languages + Other
    top = sorted_items[:6]
    other_bytes = sum(v for _, v in sorted_items[6:])
    if other_bytes > 0:
        top.append(("Other", other_bytes))

    slices = []
    for idx, (lang, nbytes) in enumerate(top):
        pct = (nbytes / grand) * 100.0
        slices.append((lang, pct, SLICE_COLORS[idx % len(SLICE_COLORS)]))

    # Geometry
    w, h = 960, 320
    cx, cy = 195, 168
    r_outer, r_inner = 104, 62

    arc_elements = []
    angle = 0.0
    for lang, pct, color in slices:
        sweep = (pct / 100.0) * 360.0
        gap = 1.2 if sweep > 3.5 else 0.3
        s_deg = angle + gap / 2.0
        e_deg = angle + max(sweep - gap / 2.0, 0.8)
        d = donut_arc_path(cx, cy, r_outer, r_inner, s_deg, e_deg)
        arc_elements.append(
            f'    <path d="{d}" fill="{color}" stroke="#240810" stroke-width="0.6">'
            f"<title>{lang}: {pct:.2f}%</title></path>"
        )
        angle += sweep

    # Right-side legend rows
    legend_elements = []
    start_x = 375
    start_y = 92
    row_h = 30
    bar_max_w = 240

    for idx, (lang, pct, color) in enumerate(slices):
        y = start_y + idx * row_h
        bar_w = max(4.0, (pct / 100.0) * bar_max_w)
        legend_elements.append(
            f'''    <g transform="translate({start_x}, {y})">
      <circle cx="6" cy="-4" r="5" fill="{color}"/>
      <text x="22" y="0" fill="#F7EFE8" font-family="Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" font-weight="600">{lang}</text>
      <rect x="175" y="-10" width="{bar_max_w}" height="8" rx="4" fill="rgba(247,239,232,0.09)"/>
      <rect x="175" y="-10" width="{bar_w:.1f}" height="8" rx="4" fill="{color}"/>
      <text x="{175 + bar_max_w + 18}" y="0" fill="#DAA493" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="12.5" font-weight="600" text-anchor="start">{pct:.1f}%</text>
    </g>'''
        )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="GitHub programming language distribution for {USERNAME}">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4A0D18"/>
      <stop offset="65%" stop-color="#2D0912"/>
      <stop offset="100%" stop-color="#180B10"/>
    </linearGradient>
    <radialGradient id="glow" cx="22%" cy="52%" r="36%">
      <stop offset="0%" stop-color="#821F2D" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#180B10" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Studio Card Base -->
  <rect x="0" y="0" width="{w}" height="{h}" rx="14" fill="url(#bgGrad)"/>
  <rect x="0" y="0" width="{w}" height="{h}" rx="14" fill="url(#glow)"/>
  <rect x="12" y="12" width="{w - 24}" height="{h - 24}" rx="9" fill="none" stroke="#DAA493" stroke-opacity="0.22" stroke-width="1"/>

  <!-- Eyebrow Header -->
  <circle cx="38" cy="38" r="3" fill="#DAA493"/>
  <text x="50" y="42" fill="#DAA493" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="11" letter-spacing="2.2">GITHUB LANGUAGE DISTRIBUTION  ·  {USERNAME.upper()}</text>
  <text x="{w - 38}" y="42" fill="#DAA493" fill-opacity="0.7" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" letter-spacing="1.4" text-anchor="end">{repo_count} PUBLIC REPOS (NON-FORK)</text>
  <line x1="34" y1="56" x2="{w - 34}" y2="56" stroke="#DAA493" stroke-opacity="0.16" stroke-width="1"/>

  <!-- Donut Chart -->
  <g>
    <circle cx="{cx}" cy="{cy}" r="{r_outer + 8}" fill="none" stroke="#DAA493" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="3 4"/>
{chr(10).join(arc_elements)}
    <circle cx="{cx}" cy="{cy}" r="{r_inner - 5}" fill="#1C0910" stroke="#DAA493" stroke-opacity="0.2" stroke-width="1"/>
    <text x="{cx}" y="{cy - 4}" fill="#F7EFE8" font-family="Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="24" font-weight="700" text-anchor="middle">{slices[0][1]:.1f}%</text>
    <text x="{cx}" y="{cy + 16}" fill="#DAA493" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" font-size="10.5" letter-spacing="1.4" text-anchor="middle">{slices[0][0].upper()}</text>
  </g>

  <!-- Vertical Divider -->
  <line x1="336" y1="74" x2="336" y2="{h - 32}" stroke="#DAA493" stroke-opacity="0.16" stroke-width="1"/>

  <!-- Legend Breakdown -->
  <g>
{chr(10).join(legend_elements)}
  </g>
</svg>
'''


def main():
    totals, repo_count = fetch_language_stats(USERNAME)
    OUT_SVG.parent.mkdir(parents=True, exist_ok=True)
    svg = build_svg(totals, repo_count)
    OUT_SVG.write_text(svg, encoding="utf-8")
    print(f"[OK] Wrote {OUT_SVG.relative_to(REPO_ROOT)} ({OUT_SVG.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
