#!/usr/bin/env bash
# Renders the 3D wordmark sting (build_logo.py) and turns the frames into a
# transparent VP9 WebM for Remotion (<OffthreadVideo transparent>), plus its
# last frame as a PNG so the composition can hold on it after the clip ends.
#   BLENDER=/path/to/blender ./make-logo-video.sh
set -euo pipefail
cd "$(dirname "$0")"
BLENDER=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
rm -rf logo-frames
"$BLENDER" -b -P build_logo.py -- --frames logo-frames/ | grep -E "logo:|Error" || true
ffmpeg -y -loglevel error -framerate 30 -i logo-frames/%04d.png \
  -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 20 -row-mt 1 -an logo-sting.webm
last=$(ls logo-frames | sort | tail -1)
cp "logo-frames/$last" logo-sting-last.png
rm -rf logo-frames
ls -l logo-sting.webm logo-sting-last.png
