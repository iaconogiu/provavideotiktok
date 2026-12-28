#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale (alzata di volume), sfumata sul loop e ben prima del jingle (21.2 s)
ffmpeg -v error -y -i "$1" -af "aresample=48000,atrim=0:20,asetpts=N/SR/TB,volume=2.5dB,afade=t=out:st=19.2:d=0.8,alimiter=limit=.95:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
