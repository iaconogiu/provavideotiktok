#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino a prima del jingle (~31.6 s), chiusa con una breve sfumatura
ffmpeg -v error -y -i "$1" -af "aresample=48000,atrim=0:31.5,asetpts=N/SR/TB,afade=t=out:st=31.2:d=0.3,apad=whole_dur=31.5,volume=2dB,alimiter=limit=.82:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
