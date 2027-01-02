#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino a prima del jingle (~59.97 s); l'ultima parola si spegne con un'eco breve
ffmpeg -v error -y -i "$1" -filter_complex "[0:a]aresample=48000,atrim=0:59.96,asetpts=N/SR/TB,afade=t=out:st=59.9:d=0.06,asplit=2[a][b];[b]atrim=59.5:59.96,asetpts=N/SR/TB,lowpass=f=2600,volume=.4,adelay=59923:all=1[e];[a][e]amix=inputs=2:duration=longest:normalize=0,apad=whole_dur=60.45,atrim=0:60.45,afade=t=out:st=60.1:d=0.35,volume=2dB,alimiter=limit=.82:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
