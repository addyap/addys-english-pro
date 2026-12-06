"""
Splits the Formations roundel into its colour layers and traces each with
potrace, for build_roundel.py.

    python3 trace.py        (needs Pillow, numpy and potrace)

Anti-aliased boundaries (red against black, say) blend into colours that are
nearest to a third layer, which would trace as long one-pixel slivers. Each
layer is "opened" (features under 3 px removed) and the freed pixels are given
to their neighbouring layer, so no seams open between layers.
"""
import os
import subprocess

import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "../../public/brand/antony-addy-formations-roundel.png")
OUT = os.path.join(HERE, "traced")
PALETTE = {
    "black": (0, 0, 0),
    "red": (181, 1, 0),
    "navybar": (1, 4, 99),
    "navytower": (37, 35, 120),
    "white": (255, 255, 255),
}

os.makedirs(OUT, exist_ok=True)
im = np.array(Image.open(SRC).convert("RGBA")).astype(int)
names = list(PALETTE)
pal = np.array([PALETTE[n] for n in names])
solid = im[..., 3] > 127
dist = ((im[..., None, :3] - pal[None, None]) ** 2).sum(-1)
label = np.where(solid, dist.argmin(-1), -1)

# Open each layer: erode then dilate with a 3x3 window.
opened = np.full(label.shape, -1)
for i in range(len(names)):
    mask = Image.fromarray(((label == i) * 255).astype("uint8"))
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    opened[(np.array(mask) > 127) & solid] = i

# Hand freed pixels to a neighbouring layer, growing one pixel at a time.
for _ in range(10):
    hole = solid & (opened < 0)
    if not hole.any():
        break
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        shifted = np.roll(opened, (dy, dx), axis=(0, 1))
        fill = hole & (opened < 0) & (shifted >= 0)
        opened[fill] = shifted[fill]

def trace(mask, name):
    pbm = os.path.join(OUT, f"{name}.pbm")
    Image.fromarray(np.where(mask, 0, 255).astype("uint8")).convert("1").save(pbm)
    subprocess.run(["potrace", "-s", "-t", "6", "-a", "1.0", "-O", "0.3", pbm, "-o", os.path.join(OUT, f"{name}.svg")], check=True)
    os.remove(pbm)

for i, n in enumerate(names):
    trace(opened == i, n)
    print(n, int((opened == i).sum()), "px")
trace(solid, "silhouette")
