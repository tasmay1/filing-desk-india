#!/bin/bash
# bash setup.sh <work folder>  - copies the kit there and installs everything it needs. Safe to run again.
set -e; K="$(cd "$(dirname "$0")" && pwd)"; W="$1"; mkdir -p "$W"; cp "$K"/*.{js,html,py,ttf,jpg} "$W"/; cd "$W"
pip install --break-system-packages -q kokoro-onnx soundfile scipy numpy opencv-python-headless playwright faster-whisper 2>&1 | grep -iE "^error" || true
[ -d node_modules/three ] || { npm init -y >/dev/null; npm i --silent three@0.170 @fontsource-variable/figtree opentype.js; }
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
[ -s kokoro.onnx ] || { curl -fsSL --retry 3 -o k.tmp $B/kokoro-v1.0.onnx && mv k.tmp kokoro.onnx; }
[ -s voices.bin ] || { curl -fsSL --retry 3 -o v.tmp $B/voices-v1.0.bin && mv v.tmp voices.bin; }
command -v google-chrome chromium chromium-browser chrome >/dev/null || python3 -m playwright install chromium
command -v ffmpeg >/dev/null || { echo "ffmpeg is missing"; exit 1; }
echo "READY in $W"
