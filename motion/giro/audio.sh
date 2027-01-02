#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale; l'originale si interrompe a 60 s, la coda è una breve eco dell'ultima parola
ffmpeg -v error -y -i "$1" -af "aresample=48000,atrim=0:60.0,asetpts=N/SR/TB,afade=t=out:st=59.97:d=0.03,apad=whole_dur=60.522,asplit[a][b];[b]atrim=59.78,asetpts=N/SR/TB,adelay=60001:all=1,volume=0.35,afade=t=out:st=60.05:d=0.25[e];[a][e]amix=inputs=2:normalize=0:duration=first,afade=t=out:st=60.3:d=0.2,volume=0.5dB,alimiter=limit=.9:level=false:attack=2:release=60" -ar 48000 -ac 2 -t 60.522 "$2"
