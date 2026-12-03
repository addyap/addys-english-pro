#!/usr/bin/env bash
# Turns the promo-intro frames (build_roundel.py --intro) into a transparent
# VP9 WebM for Remotion (<OffthreadVideo transparent>), plus its last frame as
# a PNG so the composition can hold on it after the clip ends.
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -y -loglevel error -framerate 30 -i intro-frames/%04d.png \
  -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 18 -row-mt 1 -an roundel-intro.webm
last=$(ls intro-frames | sort | tail -1)
cp "intro-frames/$last" roundel-intro-last.png
ls -l roundel-intro.webm roundel-intro-last.png
