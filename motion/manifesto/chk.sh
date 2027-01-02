#!/bin/sh
# chk.sh cartella inizio passo quanti colonne  -> cartella.jpg (foglio di controllo). La cartella deve essere nuova.
set -eu
mkdir "$1"; node shots.cjs "$1" $(python3 -c "print(*[round($2+i*$3,3) for i in range($4)])"); sh sheet.sh "$1" "$1.jpg" $5
