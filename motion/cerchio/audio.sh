#!/bin/sh
# audio.sh sorgente.mp4 uscita.wav : canzone originale fino alla fine del verso (prima del jingle) + coda in eco fino al loop
ffmpeg -v error -y -i "$1" -filter_complex "[0:a]aresample=48000,atrim=0:19.46,asetpts=N/SR/TB,afade=t=out:st=19.40:d=0.06,apad=whole_dur=20.383,asplit[a][b];[b]atrim=0:20.383,volume='between(t,18.85,19.46)':eval=frame,highpass=f=180,lowpass=f=3500,aecho=1:1:155|309|463|618|772|926:.8|.75|.6|.5|.38|.28,volume=1.3[e];[a][e]amix=inputs=2:normalize=0,atrim=0:20.383,afade=t=out:st=20.2:d=0.18,alimiter=limit=.97:level=false" -ar 48000 -ac 2 "$2"
