#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino a prima del jingle (~40.2 s), chiusa con una breve sfumatura
ffmpeg -v error -y -i "$1" -af "aresample=48000,atrim=0:40.19,asetpts=N/SR/TB,afade=t=out:st=40.03:d=0.16,apad=whole_dur=40.219,volume=4dB,alimiter=limit=.9:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
