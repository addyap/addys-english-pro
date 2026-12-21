#!/usr/bin/env bash
# Turns the logo sting (logo-sting.webm, from make-logo-video.sh) into the
# About page's play-once animated WebP and its still, in ../../public/brand/.
#
# The frames are cropped to the wordmark, scaled to 800×420, taken at 15 fps,
# and laid on white (the About page's "Mon parcours" section is tone-white)
# with a soft shadow baked in: transparency would more than double the file.
# Needs ffmpeg, python3 with Pillow, img2webp and cwebp (brew install webp).
set -euo pipefail
cd "$(dirname "$0")"
OUT=../../public/brand
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir "$TMP/raw" "$TMP/web"
ffmpeg -loglevel error -c:v libvpx-vp9 -i logo-sting.webm "$TMP/raw/%04d.png"
python3 - "$TMP" <<'EOF'
import glob, sys
from PIL import Image, ImageFilter
tmp = sys.argv[1]
box, W, H = (312, 200, 1606, 880), 800, 420
fs = sorted(glob.glob(f"{tmp}/raw/*.png"))
for i, f in enumerate(fs[::2] + [fs[-1]]):  # 15 fps, ending on the last pose
    im = Image.open(f).convert("RGBA").crop(box).resize((W, H), Image.LANCZOS)
    a = im.getchannel("A")
    shadow = Image.new("L", (W, H), 0)
    shadow.paste(a.point(lambda v: int(v * 0.16)), (0, 10))
    shadow = shadow.filter(ImageFilter.GaussianBlur(12))
    bg = Image.new("RGB", (W, H), (255, 255, 255))
    bg.paste(Image.new("RGB", (W, H), (17, 22, 49)), (0, 0), shadow)
    bg.paste(im, (0, 0), a)
    bg.save(f"{tmp}/web/{i:03d}.png")
EOF
args=()
for f in "$TMP"/web/*.png; do args+=(-d 67 "$f"); done
# -min_size tries each frame's encoding options and keeps the smallest. At
# -q 50 it is a third smaller than the previous -q 72 -m 4 and closer to the
# source frames (mean PSNR 42.5 vs 40.4 dB, SSIM 0.979 vs 0.968). Slow: about
# a minute.
img2webp -loop 1 -lossy -q 50 -m 6 -min_size "${args[@]}" -o "$OUT/antony-addy-logo-3d.webp" >/dev/null
cwebp -q 85 -quiet "$(ls "$TMP"/web/*.png | tail -1)" -o "$OUT/antony-addy-logo-3d-still.webp"
ls -l "$OUT"/antony-addy-logo-3d*.webp
