#!/usr/bin/env bash
# Builds the placeholder hero films (desktop 1920x1080, mobile 720x1280) from
# the illustrated frames: slow push-ins with crossfades, silent, ~20 s loop.
# Needs ffmpeg. Run after: node scripts/generate-placeholder-media.mjs --frames
# The site now ships a real film (see public/media/CREDITS.md), so this script
# refuses to overwrite it unless FORCE=1 is set.
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -f apps/web/public/media/hero.mp4 ] && [ "${FORCE:-0}" != "1" ]; then
  echo "hero.mp4 already exists (a real film); set FORCE=1 to replace it with the placeholder" >&2
  exit 1
fi
F=.media-frames
OUT=apps/web/public/media
SCENES=(simien-mountains lalibela lake-tana danakil-depression awash-national-park)
build() {
  local w=$1 h=$2 out=$3 bitrate=$4
  local inputs=() filter="" n=${#SCENES[@]} d=5 fps=25
  for i in "${!SCENES[@]}"; do
    inputs+=(-i "$F/${SCENES[$i]}.png")
    local dir=$(( i % 2 ))
    local z="zoom+0.0009"; [ $dir -eq 1 ] && z="if(eq(on,0),1.12,zoom-0.0009)"
    filter+="[$i:v]scale=$((w*3/2)):$((h*3/2)):force_original_aspect_ratio=increase,crop=$((w*3/2)):$((h*3/2)),zoompan=z='$z':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$((d*fps)):s=${w}x${h}:fps=$fps,setsar=1[v$i];"
  done
  local prev="v0" offset=0
  for ((i=1;i<n;i++)); do
    offset=$(( offset + d - 1 ))
    filter+="[$prev][v$i]xfade=transition=fade:duration=1:offset=$offset[x$i];"
    prev="x$i"
  done
  filter="${filter%;}"
  ffmpeg -y -loglevel error "${inputs[@]}" -filter_complex "$filter" -map "[$prev]" -an \
    -c:v libx264 -preset medium -profile:v high -pix_fmt yuv420p -b:v "$bitrate" -movflags +faststart "$OUT/$out"
}
build 1920 1080 hero.mp4 2500k
build 720 1280 hero-mobile.mp4 1000k
echo "hero films written"
