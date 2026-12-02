#!/usr/bin/env bash
# Turns the rendered frames into the web loop and its poster.
#
#   ./make-video.sh            (after: blender -b -P build_roundel.py -- --frames frames)
#
# The loop plays on the site's ink closing band, so frames are composited onto
# that ink and encoded as plain H.264: plays everywhere, Safari included
# (transparent web video does not). H.264 decodes the ink a few levels darker,
# so frames sit on #131936, which decodes to the band's #111631; CtaBand also
# feathers the edges, so no rectangle shows.
set -euo pipefail
cd "$(dirname "$0")"
OUT=../../public/video
mkdir -p "$OUT"

ffmpeg -y -loglevel error -framerate 30 -i frames/%04d.png -filter_complex \
  "color=c=0x131936:s=560x640:r=30[bg];[bg][0:v]overlay=shortest=1,scale=392:448:flags=lanczos:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -preset veryslow -crf 24 -tune animation -an \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
  -movflags +faststart "$OUT/roundel-3d.mp4"

# Poster: the first frame (front view), as WebP.
ffmpeg -y -loglevel error -f lavfi -i "color=c=0x111631:s=560x640" -i frames/0000.png \
  -filter_complex "[0][1]overlay,scale=392:448:flags=lanczos" -frames:v 1 -quality 82 "$OUT/roundel-3d.webp"

ls -l "$OUT"/roundel-3d.*
