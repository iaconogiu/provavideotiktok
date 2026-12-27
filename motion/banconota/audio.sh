#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino alla fine del verso (prima del jingle) + coda in eco fino al loop
E=18.10; D=18.857
ffmpeg -v error -y -i "$1" -filter_complex "[0:a]aresample=48000,atrim=0:$E,asetpts=N/SR/TB,afade=t=out:st=18.08:d=0.02,apad=whole_dur=$D,asplit[a][b];[b]volume='between(t,17.67,$E)':eval=frame,highpass=f=170,lowpass=f=3800,aecho=1:1:214|429|643|857:.8|.6|.42|.28,volume=1.2[e];[a][e]amix=inputs=2:normalize=0,atrim=0:$D,afade=t=out:st=18.68:d=0.17,alimiter=limit=.97:level=false" -ar 48000 -ac 2 "$2"
