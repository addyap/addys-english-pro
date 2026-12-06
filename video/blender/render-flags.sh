#!/usr/bin/env bash
# Renders both cloth flags (build_flag.py) and encodes each as a transparent
# VP9 WebM loop for the promo intro.  ./render-flags.sh --encode-only re-encodes
# existing frames.
set -euo pipefail
cd "$(dirname "$0")"

# Cycles here has no built-in denoiser, so frames are denoised on encode:
# non-local means on the colour only (alpha split off and merged back, since
# the filters drop it), which keeps the folds and removes the sampling speckle.
encode() {
  ffmpeg -y -loglevel error -framerate 30 -i "flag-$1/%04d.png" -filter_complex \
    "[0]format=rgba,split[a][b];[a]alphaextract[al];[b]format=yuv444p,nlmeans=s=5:p=7:r=13[c];[c][al]alphamerge,format=yuva420p" \
    -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 24 -row-mt 1 -an "flag-$1.webm"
}
if [ "${1:-}" = "--encode-only" ]; then
  for kind in union england; do encode "$kind"; ls -l "flag-$kind.webm"; done
  exit 0
fi
for kind in union england; do
  rm -rf "flag-$kind" && mkdir "flag-$kind"
  blender -b -P build_flag.py -- "$kind" --frames "flag-$kind" > "flag-$kind.log" 2>&1
  encode "$kind"
  ls -l "flag-$kind.webm"
done
