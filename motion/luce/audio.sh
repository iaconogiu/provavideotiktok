#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale senza jingle (copre l'ultimo "buttare" da 41.42 s):
# l'ultimo "buttare" è quello di un battito prima, ripetuto a tempo, più una breve eco
ffmpeg -v error -y -i "$1" -filter_complex "[0:a]aresample=48000,asplit=3[a][b][d];[a]atrim=0:41.28,asetpts=N/SR/TB,afade=t=out:st=41.265:d=0.015,apad=whole_dur=42.2[m];[b]atrim=40.8364:41.28,asetpts=N/SR/TB,afade=t=in:d=0.015,afade=t=out:st=0.4:d=0.04,adelay=41265:all=1[e1];[d]atrim=40.8364:41.28,asetpts=N/SR/TB,afade=t=in:d=0.02,afade=t=out:st=0.12:d=0.3,volume=.35,adelay=41694:all=1[e2];[m][e1][e2]amix=3:duration=first:normalize=0,volume=6.5dB,alimiter=limit=.9:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
