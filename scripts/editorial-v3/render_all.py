#!/usr/bin/env python3
"""
DIMINN — GitHub Profile Editorial V3 Asset Renderer

Renders six 1200x400, 20 FPS, 7.2-second (144 frames) seamless-loop 3D studio
animated GIFs using Three.js (WebGL2) inside headless Chrome (Playwright),
encoded via two-pass FFmpeg palette optimization and Gifsicle.
"""

import argparse
import functools
import http.server
import os
import shutil
import socketserver
import subprocess
import sys
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = REPO_ROOT / "assets" / "editorial-v3"
TMP_DIR = REPO_ROOT / "scripts" / "editorial-v3" / ".tmp_frames"

SCENES = [
    ("header", "diminn-header-v3.gif"),
    ("petrotwin", "petrotwin-v3.gif"),
    ("agentix", "agentix-v3.gif"),
    ("resuvo", "resuvo-v3.gif"),
    ("minh_harness", "minh-harness-v3.gif"),
    ("drone_analytics", "drone-analytics-v3.gif"),
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_static_server(root: Path):
    handler = functools.partial(QuietHandler, directory=str(root))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def encode_gif(frames_dir: Path, out_path: Path, fps: int, max_mb: float = 4.0):
    palette_path = frames_dir / "palette.png"
    raw_gif = frames_dir / "raw.gif"

    # Pass 1: Optimal global/diff 256-color palette
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(fps),
            "-i", str(frames_dir / "frame_%04d.png"),
            "-vf", "palettegen=max_colors=256:stats_mode=diff",
            str(palette_path),
        ],
        check=True,
    )

    # Pass 2: Render GIF with ordered Bayer dithering (clean gradients, low flicker)
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(fps),
            "-i", str(frames_dir / "frame_%04d.png"),
            "-i", str(palette_path),
            "-lavfi", "paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle",
            "-loop", "0",
            str(raw_gif),
        ],
        check=True,
    )

    # Pass 3: Gifsicle lossless + gentle lossy optimization
    lossy = 25
    while True:
        subprocess.run(
            ["gifsicle", "-O3", f"--lossy={lossy}", str(raw_gif), "-o", str(out_path)],
            check=True,
        )
        size_mb = out_path.stat().st_size / (1024 * 1024)
        if size_mb <= max_mb or lossy >= 80:
            break
        lossy += 15

    return out_path.stat().st_size


def render_scene(page, port: int, scene_key: str, out_name: str, num_frames: int, fps: int, qa_dir: Path | None):
    t0 = time.time()
    url = f"http://127.0.0.1:{port}/scripts/editorial-v3/scene_studio.html?scene={scene_key}"
    page.goto(url, wait_until="networkidle")
    page.wait_for_function("() => window.__sceneReady === true || window.__sceneError", timeout=15000)

    err = page.evaluate("() => window.__sceneError || null")
    if err:
        raise RuntimeError(f"Scene '{scene_key}' failed to initialize: {err}")

    scene_tmp = TMP_DIR / scene_key
    if scene_tmp.exists():
        shutil.rmtree(scene_tmp)
    scene_tmp.mkdir(parents=True, exist_ok=True)

    qa_indices = {
        int(num_frames * 0.15): "early",
        int(num_frames * 0.50): "mid",
        int(num_frames * 0.78): "late",
    }

    for i in range(num_frames):
        t = i / float(num_frames)
        page.evaluate("(t) => window.__renderFrame(t)", t)
        frame_path = scene_tmp / f"frame_{i:04d}.png"
        page.screenshot(path=str(frame_path), type="png")
        if qa_dir and i in qa_indices:
            qa_dir.mkdir(parents=True, exist_ok=True)
            shutil.copy2(frame_path, qa_dir / f"{scene_key}_{qa_indices[i]}.png")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUT_DIR / out_name
    size_bytes = encode_gif(scene_tmp, out_path, fps=fps)
    elapsed = time.time() - t0
    print(
        f"[OK] {scene_key:16s} -> {out_path.relative_to(REPO_ROOT)} "
        f"({num_frames} frames @ {fps} FPS, {size_bytes / (1024 * 1024):.2f} MB, {elapsed:.1f}s)",
        flush=True,
    )
    shutil.rmtree(scene_tmp, ignore_errors=True)
    return size_bytes


def main():
    parser = argparse.ArgumentParser(description="Render DIMINN Editorial V3 animated GIFs")
    parser.add_argument("--frames", type=int, default=144, help="Frames per GIF (default: 144 = 7.2s @ 20 FPS)")
    parser.add_argument("--fps", type=int, default=20, help="Target FPS (default: 20)")
    parser.add_argument("--only", type=str, default=None, help="Comma-separated scene keys to render")
    parser.add_argument("--qa-dir", type=str, default=None, help="Optional directory to save early/mid/late QA PNGs")
    args = parser.parse_args()

    selected = SCENES
    if args.only:
        wanted = {s.strip() for s in args.only.split(",") if s.strip()}
        selected = [item for item in SCENES if item[0] in wanted]
        if not selected:
            print(f"No matching scenes for --only={args.only}", file=sys.stderr)
            sys.exit(1)

    chrome_path = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")
    httpd, port = start_static_server(REPO_ROOT)
    qa_dir = Path(args.qa_dir) if args.qa_dir else None

    total_bytes = 0
    try:
        with sync_playwright() as p:
            launch_kwargs = {
                "args": [
                    "--use-gl=angle",
                    "--use-angle=swiftshader",
                    "--enable-webgl",
                    "--ignore-gpu-blocklist",
                ]
            }
            if chrome_path:
                launch_kwargs["executable_path"] = chrome_path

            browser = p.chromium.launch(**launch_kwargs)
            page = browser.new_page(viewport={"width": 1200, "height": 400}, device_scale_factor=1)
            page.on("console", lambda msg: print(f"  [browser:{msg.type}] {msg.text}", flush=True) if msg.type == "error" else None)

            for scene_key, out_name in selected:
                total_bytes += render_scene(page, port, scene_key, out_name, args.frames, args.fps, qa_dir)

            browser.close()
    finally:
        httpd.shutdown()
        shutil.rmtree(TMP_DIR, ignore_errors=True)

    print(f"Done. Total output size: {total_bytes / (1024 * 1024):.2f} MB")


if __name__ == "__main__":
    main()
