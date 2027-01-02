#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino a prima del jingle (~16.75 s); l'ultima parola si spegne con un'eco breve
ffmpeg -v error -y -i "$1" -filter_complex "[0:a]aresample=48000,atrim=0:16.72,asetpts=N/SR/TB,afade=t=out:st=16.6:d=0.12,asplit=2[a][b];[b]atrim=16.1:16.72,asetpts=N/SR/TB,lowpass=f=2600,volume=.38,adelay=16410:all=1[e];[a][e]amix=inputs=2:duration=longest:normalize=0,apad=whole_dur=17.316,atrim=0:17.316,afade=t=out:st=17.0:d=0.31,volume=5dB,alimiter=limit=.82:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
