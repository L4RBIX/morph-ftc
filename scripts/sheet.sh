#!/bin/sh
# Contact sheet from a folder of jpgs: scripts/sheet.sh <dir> <cols>x<rows> [tile width]
cd "$1" && rm -f sheet.jpg && ffmpeg -v error -y -pattern_type glob -i '*.jpg' -vf "scale=${3:-480}:-2,pad=iw+6:ih+6:3:3:gray,tile=$2" -frames:v 1 -q:v 3 sheet.png && ls | grep -v sheet
