# DIMINN Editorial Motion V2

An original editorial visual kit using the burgundy, rose and paper palette from the portfolio.

## Fast installation

Copy README.md and the five GIFs in assets/ into the root and assets/ directory of your GitHub profile repository (dmins06/dmins06). Replace the V1 GIFs with these files; their filenames are identical. The fonts and generator are optional and need not be committed.

## Generate assets locally (Linux Mint)

From the extracted folder:
```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install Pillow
python generate_assets.py
```

The included fonts and their licenses are in fonts/. You can adjust the layout, palette and project text in generate_assets.py, then re-run the generator. To write directly to a repository, run:
```bash
python generate_assets.py --output /path/to/dmins06/assets
```
The generator creates or replaces the five identically named GIFs.

The laptop displays are schematic illustrations, not real product screenshots, and the moving chart is illustrative (not measured historical series). 6/6 refers to starter-kit local validation only. The Agentix Toolkit is presented separately from the competition submission. The GitHub surrounding README background is controlled by GitHub.
