#!/bin/zsh
# Optimize AI ad videos for the website using only built-in macOS tools.
#
#   scripts/optimize-ads.sh "<folder with original videos>"
#
# For every .mp4/.mov/.m4v in the folder it writes, into public/ai-ads/:
#   <slug>.mp4  H.264, fast-start, metadata stripped
#               vertical  → fits 1920x1080 preset (≈608×1080)
#               landscape → fits 1280x720 preset
#   <slug>.jpg  poster frame, max 900px, JPEG quality 70
# and prints a JSON entry per video to paste into data.json → "aiAds".

set -euo pipefail

if [[ $# -lt 1 || ! -d "$1" ]]; then
  echo "usage: $0 <source-folder>" >&2
  exit 1
fi

SRC="$1"
ROOT="${0:A:h:h}"
OUT="${OUT_DIR:-$ROOT/public/ai-ads}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"

setopt NULL_GLOB EXTENDED_GLOB NO_CASE_GLOB
files=("$SRC"/*.(mp4|mov|m4v))
if (( ${#files} == 0 )); then
  echo "no videos found in $SRC" >&2
  exit 1
fi

first=1
echo "["
for f in "${files[@]}"; do
  name="${f:t}"
  base="${name:r}"
  slug="$(print -r -- "$base" | iconv -f utf-8 -t ascii//TRANSLIT 2>/dev/null \
    | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')"
  [[ -z "$slug" ]] && slug="ad-$RANDOM"

  # Poster first — its size tells us the orientation.
  qlmanage -t -s 1600 -o "$TMP" "$f" >/dev/null 2>&1 || true
  png="$TMP/$name.png"
  if [[ ! -f "$png" ]]; then
    echo "  ! could not read $name, skipped" >&2
    continue
  fi
  w=$(sips -g pixelWidth "$png" | awk '/pixelWidth/ {print $2}')
  h=$(sips -g pixelHeight "$png" | awk '/pixelHeight/ {print $2}')
  if (( h > w )); then
    orientation="vertical"; preset="Preset1920x1080"
  else
    orientation="landscape"; preset="Preset1280x720"
  fi

  sips -s format jpeg -s formatOptions 70 --resampleHeightWidthMax 900 \
    "$png" --out "$OUT/$slug.jpg" >/dev/null

  avconvert -s "$f" -p "$preset" -o "$OUT/$slug.mp4" --replace >/dev/null 2>&1

  before=$(stat -f%z "$f"); after=$(stat -f%z "$OUT/$slug.mp4")
  printf '  ✓ %-40s %6.1f MB → %5.1f MB (%s)\n' "$name" \
    $(( before / 1048576.0 )) $(( after / 1048576.0 )) "$orientation" >&2

  (( first )) || echo ","
  first=0
  printf '  { "title": "%s", "video": "/ai-ads/%s.mp4", "poster": "/ai-ads/%s.jpg", "orientation": "%s" }' \
    "$base" "$slug" "$slug" "$orientation"
done
echo
echo "]"
