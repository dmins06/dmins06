# DIMINN Editorial V3 — Reproducible Asset Pipeline

Generates the six 1200 × 400 px (3:1), 20 FPS, 7.2-second seamless-loop 3D studio animated GIFs under `assets/editorial-v3/`.

## Dependencies

- **Node.js 20+** (`three` installed locally in `scripts/editorial-v3/`)
- **Python 3.10+** with `playwright` (`pip install playwright`)
- **Google Chrome** or **Chromium** (WebGL2 via ANGLE/SwiftShader)
- **FFmpeg** (`sudo apt-get install ffmpeg`)
- **Gifsicle** (`sudo apt-get install gifsicle`)

## Reproduce All Assets

```bash
# 1. Install Three.js locally
cd scripts/editorial-v3 && npm install && cd ../..

# 2. Render all 6 editorial V3 GIFs (144 frames @ 20 FPS = 7.2s)
python3 scripts/editorial-v3/render_all.py
```

## Render Specific Scenes

```bash
python3 scripts/editorial-v3/render_all.py --only header,petrotwin
```

## Scene Modules

| Output File | Scene Script | Physical Metaphor |
| :--- | :--- | :--- |
| `assets/editorial-v3/diminn-header-v3.gif` | `scenes/header.js` | Engineering Studio Desk (laptop, books, studio card) |
| `assets/editorial-v3/petrotwin-v3.gif` | `scenes/petrotwin.js` | The Forecasting Laptop + Research Report |
| `assets/editorial-v3/agentix-v3.gif` | `scenes/agentix.js` | The Engineer's Hardcover Notebook |
| `assets/editorial-v3/resuvo-v3.gif` | `scenes/resuvo.js` | The Resume Desk & Scanning Stack |
| `assets/editorial-v3/minh-harness-v3.gif` | `scenes/minh_harness.js` | The Agent Machine (Acrylic Modular Computing Station) |
| `assets/editorial-v3/drone-analytics-v3.gif` | `scenes/drone_analytics.js` | The Research Lab (Civilian Quadcopter & Topographic Map) |
