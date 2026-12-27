#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale (alzata di volume) fino a prima del jingle + coda in eco fino al loop
E=36.78; D=37.941
ffmpeg -v error -y -i "$1" -filter_complex "[0:a]aresample=48000,atrim=0:$E,asetpts=N/SR/TB,volume=13dB,afade=t=out:st=36.72:d=0.06,apad=whole_dur=$D,asplit[a][b];[b]volume='between(t,36.2,$E)':eval=frame,highpass=f=170,lowpass=f=3800,aecho=1:1:221|441|662|882:.8|.6|.42|.28,volume=1.3[e];[a][e]amix=inputs=2:normalize=0,atrim=0:$D,afade=t=out:st=37.74:d=0.2,alimiter=limit=.95:level=false:attack=2:release=60" -ar 48000 -ac 2 "$2"
