#!/bin/sh
# mux.sh cartella_segmenti audio.wav uscita.mp4
cd "$1" && printf "file seg0.mp4\nfile seg1.mp4\nfile seg2.mp4\nfile seg3.mp4\n" > l.txt
ffmpeg -v error -y -f concat -i l.txt -i "$2" -vf "scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 15 -preset medium -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart "$3"
