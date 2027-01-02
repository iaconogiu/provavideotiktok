#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino a prima del jingle (~11.48 s) con una breve eco in coda
ffmpeg -v error -y -i "$1" -filter_complex "[0:a]aresample=48000,atrim=0:11.44,asetpts=N/SR/TB,afade=t=out:st=11.34:d=0.1,asplit=2[a][b];[b]atrim=10.66:11.2,asetpts=N/SR/TB,lowpass=f=2400,volume=.4,adelay=11226:all=1[e];[a][e]amix=inputs=2:duration=longest:normalize=0,apad=whole_dur=12,atrim=0:12,afade=t=out:st=11.6:d=0.38,volume=9.5dB,alimiter=limit=.82:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
