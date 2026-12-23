#!/usr/bin/env bash
# Renders the silk shots of the 2027 reel (silk.py) and encodes the clips that
# src/promo/SilkReel.tsx imports, into silk/. Frames already rendered are
# kept, so it can be stopped and resumed; delete silk-frames/SHOT to redo one.
#   ./make-silk.sh                 every shot
#   ./make-silk.sh drape pearls    only these
#   BLENDER=/path/to/blender ./make-silk.sh
set -euo pipefail
cd "$(dirname "$0")"
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
[ $# -gt 0 ] || set -- hook drape phrases portrait pearls wipe ivory
mkdir -p silk
for shot in "$@"; do
  # The ivory backdrop is all soft gradients: half size, scaled up below.
  scale=100; [ "$shot" = ivory ] && scale=50
  "$BLENDER" -b -P silk.py -- "$shot" --out "silk-frames/$shot" --samples 32 --scale "$scale" > "silk-$shot.log" 2>&1
  if [ "$shot" = wipe ]; then
    ffmpeg -y -loglevel error -framerate 30 -i "silk-frames/$shot/%04d.png" \
      -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuva420p" \
      -c:v libvpx-vp9 -b:v 0 -crf 20 -row-mt 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an "silk/$shot.webm"
  else
    ffmpeg -y -loglevel error -framerate 30 -i "silk-frames/$shot/%04d.png" \
      -vf "scale=1080:1920:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
      -c:v libx264 -crf 14 -preset slow -g 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
      -movflags +faststart -an "silk/$shot.mp4"
  fi
  echo "$shot done"
done
