#!/usr/bin/env python3
"""
DIMINN — Hero Header Tet Edition Renderer

Composites subtle, flat-editorial Vietnamese Tet decorations (swaying hoa mai
branches, refined bao li xi red envelopes, antique gold accents, and gently
floating golden petals) onto the exact original 36 frames of
`assets/diminn-header.gif` (read from git `main:assets/diminn-header.gif` for
lossless reproducibility).

Output: 1200x430, 36 frames @ 10 FPS (3.60s seamless loop).
"""

import base64
import io
import shutil
import subprocess
import tempfile
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[2]
OUT_GIF = REPO_ROOT / "assets" / "diminn-header.gif"

OVERLAY_HTML = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 430px; overflow: hidden; background: transparent; }
  canvas { display: block; width: 1200px; height: 430px; }
</style>
</head>
<body>
<canvas id="c" width="1200" height="430"></canvas>
<script>
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

function drawMaiBlossom(ctx, x, y, r, rot, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;

  // Soft warm shadow behind flower
  ctx.fillStyle = 'rgba(30, 6, 12, 0.24)';
  ctx.beginPath();
  ctx.arc(1.5, 2.5, r * 0.96, 0, Math.PI * 2);
  ctx.fill();

  // 5 cupped golden-yellow petals
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
    const g = ctx.createRadialGradient(0, -r * 0.45, r * 0.08, 0, -r * 0.52, r * 0.62);
    g.addColorStop(0, '#FFE47A');
    g.addColorStop(0.6, '#F4C12C');
    g.addColorStop(1, '#DCA014');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.54, r * 0.36, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180, 112, 10, 0.28)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }

  // Warm amber center + stamens
  ctx.fillStyle = '#C96F12';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const sr = r * 0.32;
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.75)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
    ctx.stroke();
    ctx.fillStyle = '#FFE899';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * sr, Math.sin(a) * sr, Math.max(1.2, r * 0.075), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawMaiBud(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Calyx
  ctx.fillStyle = '#6E7D44';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.32, r * 0.46, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden tip
  ctx.fillStyle = '#F7C93B';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.22, r * 0.42, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBranchStroke(ctx, pts, widthStart, widthEnd) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < pts.length - 1; i++) {
    const f = i / Math.max(1, pts.length - 2);
    ctx.strokeStyle = '#331A17';
    ctx.lineWidth = widthStart + (widthEnd - widthStart) * f;
    ctx.beginPath();
    ctx.moveTo(pts[i][0], pts[i][1]);
    ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
    ctx.stroke();

    // Subtle warm wood highlight
    ctx.strokeStyle = 'rgba(138, 86, 66, 0.35)';
    ctx.lineWidth = Math.max(0.8, (widthStart + (widthEnd - widthStart) * f) * 0.35);
    ctx.beginPath();
    ctx.moveTo(pts[i][0], pts[i][1] - 0.8);
    ctx.lineTo(pts[i + 1][0], pts[i + 1][1] - 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTopRightBranch(ctx, t) {
  const sway = Math.sin(t * Math.PI * 2) * 0.022;
  ctx.save();
  ctx.translate(1204, 18);
  ctx.rotate(sway);

  // Main sweeping branch entering from upper-right edge, framing the laptop without covering screen
  const mainPts = [
    [0, 0],
    [-34, 14],
    [-72, 34],
    [-108, 62],
    [-132, 96],
  ];
  drawBranchStroke(ctx, mainPts, 5.2, 1.8);

  // Side twig reaching left along top margin
  const twig1 = [
    [-42, 18],
    [-82, 16],
    [-124, 24],
    [-162, 18],
  ];
  drawBranchStroke(ctx, twig1, 3.0, 1.3);

  // Lower right twig
  const twig2 = [
    [-72, 34],
    [-58, 76],
    [-48, 122],
    [-58, 162],
  ];
  drawBranchStroke(ctx, twig2, 2.8, 1.2);

  // Buds
  drawMaiBud(ctx, -162, 18, 5.2, -1.2);
  drawMaiBud(ctx, -132, 96, 5.0, -2.4);
  drawMaiBud(ctx, -58, 162, 4.8, 2.8);

  // Blossoms
  drawMaiBlossom(ctx, -28, 16, 13.5, 0.2);
  drawMaiBlossom(ctx, -74, 34, 15.0, -0.3);
  drawMaiBlossom(ctx, -112, 64, 12.0, 0.5);
  drawMaiBlossom(ctx, -96, 20, 12.5, 0.15);
  drawMaiBlossom(ctx, -136, 24, 10.5, -0.4);
  drawMaiBlossom(ctx, -56, 86, 13.0, 0.4);
  drawMaiBlossom(ctx, -50, 128, 11.0, -0.2);

  ctx.restore();
}

function drawTopCenterSprig(ctx, t) {
  const sway = Math.sin(t * Math.PI * 2 + 1.4) * 0.026;
  ctx.save();
  ctx.translate(545, -4);
  ctx.rotate(sway);

  // Delicate sprig curving gently down between city label and laptop top-left
  const mainPts = [
    [0, 0],
    [-18, 26],
    [-46, 54],
    [-82, 74],
    [-112, 82],
  ];
  drawBranchStroke(ctx, mainPts, 4.2, 1.4);

  const subPts = [
    [-28, 36],
    [-12, 62],
    [4, 86],
  ];
  drawBranchStroke(ctx, subPts, 2.4, 1.1);

  drawMaiBud(ctx, -112, 82, 4.6, -1.6);
  drawMaiBud(ctx, 4, 86, 4.4, 2.5);

  drawMaiBlossom(ctx, -20, 26, 11.5, 0.3);
  drawMaiBlossom(ctx, -54, 56, 13.5, -0.2);
  drawMaiBlossom(ctx, -86, 74, 10.5, 0.6);
  drawMaiBlossom(ctx, -10, 64, 10.5, -0.35);

  ctx.restore();
}

function drawBaoLiXi(ctx, x, y, w, h, angle, variant = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Soft editorial drop shadow matching books & UTH badge
  ctx.fillStyle = 'rgba(20, 4, 9, 0.38)';
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 4, -h / 2 + 5, w, h, 5);
  ctx.fill();

  // Envelope body
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, variant === 0 ? '#C42029' : '#AE1821');
  g.addColorStop(1, variant === 0 ? '#96131B' : '#841018');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 5);
  ctx.fill();

  // Outer antique gold frame
  ctx.strokeStyle = '#E8C568';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 4.5, -h / 2 + 4.5, w - 9, h - 9, 3);
  ctx.stroke();

  // Curved top flap
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 4.5, -h / 2 + h * 0.24);
  ctx.quadraticCurveTo(0, -h / 2 + h * 0.38, w / 2 - 4.5, -h / 2 + h * 0.24);
  ctx.strokeStyle = '#E8C568';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Center antique gold medallion + 5-petal hoa mai emblem
  const my = h * 0.06;
  ctx.strokeStyle = '#E8C568';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(0, my, w * 0.22, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(0, my);
    ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
    ctx.fillStyle = '#E8C568';
    ctx.beginPath();
    ctx.ellipse(0, -w * 0.075, w * 0.042, w * 0.056, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#9E141C';
  ctx.beginPath();
  ctx.arc(0, my, w * 0.028, 0, Math.PI * 2);
  ctx.fill();

  // Gold flap seal dot
  ctx.fillStyle = '#F2D57E';
  ctx.beginPath();
  ctx.arc(0, -h / 2 + h * 0.31, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawGoldCornerAccents(ctx) {
  // Subtle antique gold corner ticks along the existing 22px rounded frame
  ctx.save();
  ctx.strokeStyle = 'rgba(232, 197, 104, 0.55)';
  ctx.lineWidth = 1.5;
  const corners = [
    [22, 22, 1, 1],
    [1178, 22, -1, 1],
    [22, 408, 1, -1],
    [1178, 408, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sx, sy);
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(0, 10);
    ctx.quadraticCurveTo(0, 0, 10, 0);
    ctx.lineTo(26, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

const PETALS = [
  { x0: 520, y0: 40, dx: -75, dy: 260, offset: 0.05, r: 4.5, phase: 0.4 },
  { x0: 465, y0: 70, dx: -60, dy: 240, offset: 0.38, r: 3.8, phase: 1.7 },
  { x0: 1120, y0: 45, dx: -85, dy: 255, offset: 0.22, r: 4.8, phase: 2.3 },
  { x0: 1165, y0: 110, dx: -65, dy: 225, offset: 0.62, r: 4.0, phase: 0.9 },
  { x0: 590, y0: 25, dx: -55, dy: 210, offset: 0.78, r: 3.6, phase: 3.1 },
  { x0: 1060, y0: 25, dx: -70, dy: 195, offset: 0.88, r: 4.2, phase: 4.2 },
];

function drawFloatingPetals(ctx, t) {
  for (const p of PETALS) {
    const u = (t + p.offset) % 1;
    const env = Math.sin(u * Math.PI);
    const alpha = Math.min(1, env * 2.4) * 0.86;
    if (alpha <= 0.01) continue;

    const x = p.x0 + u * p.dx + Math.sin(u * Math.PI * 2 + p.phase) * 14;
    const y = p.y0 + u * p.dy;
    const rot = p.phase + u * Math.PI * 2;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#F7CA3E';
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 0.7, p.r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

window.__renderComposite = async (base64Png, t) => {
  const img = new Image();
  img.src = 'data:image/png;base64,' + base64Png;
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });

  ctx.clearRect(0, 0, 1200, 430);
  ctx.drawImage(img, 0, 0, 1200, 430);

  // Subtle gold corner accents on the frame
  drawGoldCornerAccents(ctx);

  // Floating petals behind/around branches
  drawFloatingPetals(ctx, t);

  // Swaying hoa mai branches
  drawTopCenterSprig(ctx, t);
  drawTopRightBranch(ctx, t);

  // Refined fanned pair of Bao Li Xi tucked neatly beside the stacked books (bottom-center-left)
  drawBaoLiXi(ctx, 476, 354, 48, 76, -0.24, 1);
  drawBaoLiXi(ctx, 504, 360, 52, 82, -0.07, 0);
};
</script>
</body>
</html>
"""


def load_original_header_frames():
    """Load the original 36 frames of assets/diminn-header.gif from git main."""
    raw = subprocess.check_output(
        ["git", "show", "main:assets/diminn-header.gif"],
        cwd=str(REPO_ROOT),
    )
    im = Image.open(io.BytesIO(raw))
    frames_b64 = []
    n_frames = getattr(im, "n_frames", 1)
    for i in range(n_frames):
        im.seek(i)
        buf = io.BytesIO()
        im.convert("RGBA").save(buf, format="PNG")
        frames_b64.append(base64.b64encode(buf.getvalue()).decode("ascii"))
    return frames_b64, im.info.get("duration", 100)


def main():
    frames_b64, dur_ms = load_original_header_frames()
    n_frames = len(frames_b64)
    fps = max(1, round(1000 / dur_ms))

    tmp_dir = Path(tempfile.mkdtemp(prefix="diminn_header_tet_"))
    chrome = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")

    try:
        html_path = tmp_dir / "overlay.html"
        html_path.write_text(OVERLAY_HTML, encoding="utf-8")

        with sync_playwright() as p:
            launch_kwargs = {}
            if chrome:
                launch_kwargs["executable_path"] = chrome
            browser = p.chromium.launch(**launch_kwargs)
            page = browser.new_page(viewport={"width": 1200, "height": 430}, device_scale_factor=1)
            page.goto(html_path.as_uri())

            for i, b64 in enumerate(frames_b64):
                t = i / float(n_frames)
                page.evaluate("([b, t]) => window.__renderComposite(b, t)", [b64, t])
                page.screenshot(path=str(tmp_dir / f"frame_{i:04d}.png"), type="png")

            browser.close()

        # Two-pass FFmpeg + Gifsicle encoding
        palette_path = tmp_dir / "palette.png"
        raw_gif = tmp_dir / "raw.gif"
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-framerate", str(fps),
                "-i", str(tmp_dir / "frame_%04d.png"),
                "-vf", "palettegen=max_colors=256:stats_mode=diff",
                str(palette_path),
            ],
            check=True,
        )
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-framerate", str(fps),
                "-i", str(tmp_dir / "frame_%04d.png"),
                "-i", str(palette_path),
                "-lavfi", "paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle",
                "-loop", "0",
                str(raw_gif),
            ],
            check=True,
        )
        subprocess.run(
            ["gifsicle", "-O3", "--lossy=25", str(raw_gif), "-o", str(OUT_GIF)],
            check=True,
        )
        size_kb = OUT_GIF.stat().st_size / 1024.0
        print(f"[OK] diminn-header -> {OUT_GIF.relative_to(REPO_ROOT)} ({n_frames} frames @ {fps} FPS, {size_kb:.1f} KB)")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
