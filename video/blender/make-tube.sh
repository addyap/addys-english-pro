#!/usr/bin/env bash
# Renders the shots of the departure reel (tube.py) and encodes the clips that
# src/promo/DepartReel.tsx imports, into tube/. Resumable: finished frames are
# kept; delete tube-frames/SHOT to redo one.
#   ./make-tube.sh [station] [ride]
set -euo pipefail
cd "$(dirname "$0")"
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
[ $# -gt 0 ] || set -- station ride
mkdir -p tube
for shot in "$@"; do
  "$BLENDER" -b -P tube.py -- "$shot" --out "tube-frames/$shot" --samples 32 > "tube-$shot.log" 2>&1
  ffmpeg -y -loglevel error -framerate 30 -i "tube-frames/$shot/%04d.png" \
    -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
    -c:v libx264 -crf 14 -preset slow -g 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -movflags +faststart -an "tube/$shot.mp4"
  echo "$shot done"
done
