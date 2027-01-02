#!/bin/sh
# sheet.sh dir out.jpg cols
ffmpeg -v error -y -pattern_type glob -i "$1/*.jpg" -vf "scale=640:-1,pad=644:364:2:2:gray,tile=$3" -frames:v 1 $2
