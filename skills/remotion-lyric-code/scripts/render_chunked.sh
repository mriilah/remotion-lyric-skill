#!/usr/bin/env bash
set -euo pipefail

# Low-RAM / ARM64-safe chunked Remotion renderer (80 frames/chunk, concurrency=1)
# Usage: ./render_chunked.sh <composition_id> <total_frames> <audio_m4a> <out_mp4>

COMP_ID="${1:-LyricVideo}"
TOTAL_FRAMES="${2:-1200}"
AUDIO_M4A="${3:-public/audio/song.m4a}"
OUT_MP4="${4:-out/final.mp4}"

mkdir -p "$(dirname "$OUT_MP4")" out
rm -f out/_chunk_*.mp4 out/_concat.txt "$OUT_MP4"

for ((s=0; s<TOTAL_FRAMES; s+=80)); do
  e=$((s+79))
  if [ "$e" -ge "$TOTAL_FRAMES" ]; then e=$((TOTAL_FRAMES-1)); fi
  idx=$(printf "%02d" $((s/80)))
  echo "=== [$(date +%T)] Rendering chunk $idx ($s-$e) ==="
  npx remotion render src/index.ts "$COMP_ID" "out/_chunk_${idx}.mp4" --frames="${s}-${e}" --concurrency=1
  pkill -9 -f "[c]hromium" 2>/dev/null || true
  echo "file '_chunk_${idx}.mp4'" >> out/_concat.txt
done

ffmpeg -y -f concat -safe 0 -i out/_concat.txt -i "$AUDIO_M4A" \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a copy -movflags +faststart "$OUT_MP4"

rm -f out/_chunk_*.mp4 out/_concat.txt
ls -lh "$OUT_MP4"
