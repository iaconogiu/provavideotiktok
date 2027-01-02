#!/bin/bash
# montaggio.sh <cartella con pNNNN.mkv> <audio.wav> <out.mp4>
cd "$1"; ls p*.mkv | sed 's/^/file /' > l.txt
ffmpeg -v error -y -f concat -i l.txt -i "$2" -vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=limited,format=yuv420p" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:v libx264 -preset medium -crf 16 -af "volume=3.5dB,alimiter=limit=0.84:attack=2:release=60:level=0" -c:a aac -b:a 256k -ar 44100 -t 21.5 -movflags +faststart "$3"
