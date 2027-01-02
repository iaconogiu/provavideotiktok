#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino a prima del jingle (~35.95 s), chiusa con una breve sfumatura
ffmpeg -v error -y -i "$1" -af "aresample=48000,atrim=0:35.9,asetpts=N/SR/TB,afade=t=out:st=35.72:d=0.18,apad=whole_dur=35.929,volume=-2.5dB,alimiter=limit=.9:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
