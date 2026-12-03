#!/usr/bin/env bash
# Renders both cloth flags (build_flag.py) and encodes each as a transparent
# VP9 WebM loop for the promo intro.
set -euo pipefail
cd "$(dirname "$0")"
for kind in union england; do
  rm -rf "flag-$kind" && mkdir "flag-$kind"
  blender -b -P build_flag.py -- "$kind" --frames "flag-$kind" > "flag-$kind.log" 2>&1
  ffmpeg -y -loglevel error -framerate 30 -i "flag-$kind/%04d.png" \
    -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 22 -row-mt 1 -an "flag-$kind.webm"
  ls -l "flag-$kind.webm"
done
