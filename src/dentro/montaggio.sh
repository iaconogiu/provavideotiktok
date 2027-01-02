#!/bin/bash
# montaggio.sh <cartella con pNNNN.mkv> <audio.wav> <out.mp4>
cd "$1"; ls p*.mkv | sed 's/^/file /' > l.txt
ffmpeg -v error -y -f concat -i l.txt -i "$2" -vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=limited,format=yuv420p" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:v libx264 -preset medium -crf 17 -af "volume=-1.5dB" -c:a aac -b:a 256k -ar 44100 -t 60.2 -movflags +faststart "$3"
