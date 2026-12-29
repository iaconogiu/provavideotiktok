#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino alla fine della voce, senza il jingle (che parte a 19.84 s)
ffmpeg -v error -y -i "$1" -af "aresample=48000,atrim=0:19.78,asetpts=N/SR/TB,afade=t=out:st=19.6:d=0.18,volume=-3dB,alimiter=limit=.95:level=false:attack=2:release=60,apad=whole_dur=20.4" -ar 48000 -ac 2 "$2"
