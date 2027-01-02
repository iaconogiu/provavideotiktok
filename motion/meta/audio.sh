#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino a prima del jingle (~47.6 s), chiusa con una breve sfumatura
ffmpeg -v error -y -i "$1" -af "aresample=48000,atrim=0:47.57,asetpts=N/SR/TB,afade=t=out:st=47.4:d=0.17,apad=whole_dur=47.571,volume=1.5dB,alimiter=limit=.82:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
