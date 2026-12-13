---
name: video-tiktok
description: Crea reel/motion-graphic musicali per TikTok (@22fpcentury, edit di 22simba) in Remotion a partire da un video caricato dall'utente (audio + testo). Usala ogni volta che l'utente carica un video/canzone e chiede un nuovo edit, "fai un video", "stile X", o chiede modifiche a un edit già fatto. Pensata per lavorare in più chat in parallelo senza pestarsi i piedi.
---

# Video TikTok musicali (Remotion)

L'utente (italiano) vuole la **massima autonomia**: "io devo fare il meno possibile". Carica un video TikTok (audio + testo scritto a schermo) e tu consegni un mp4. Rispondi in italiano, breve, senza gergo tecnico. Alla fine all'utente serve solo **dove andare e come scaricare**.

## Preferenze consolidate (dalle sue correzioni)
- Testo **grande, leggibile, reattivo, deciso**, a tempo con ogni parola cantata. Mai in ritardo: meglio 0.04 s in anticipo.
- **Parole intere** che compaiono tutte insieme (non a sillabe), una alla volta nello stile "Simba".
- Niente didascalie, "fig.", timecode, bpm, etichette: sono video per TikTok. Firma discreta "22SIMBA".
- Non copiare i video precedenti quando chiede un tema nuovo; "mix" = prendere concetti da più video virali.
- Video virali di riferimento (codice in `src/`): **Ti Dirò** (`src/tidiro`, campi di colore pieni a tempo, una figura per frase, concetto vincente), **Notte** (`src/notte`, stesso concetto con notte/luci), **Simba** (`src/simba/Simba.tsx`, viola/giallo, font Lilita One, bordo ondulato, parole intere, sfondo diverso per frase), Tossico, Roccia, Dio, Arte 3D, Visione.
- Solo riprese professionali se l'edit usa clip. Togliere il jingle finale di TikTok e fare fade-out dell'audio.
- Formato 1920x1080, 60 fps (come gli ultimi).

## Altri stili già fatti (per non ripeterli)
- **Mix** (`src/mix`, parole intere + figura per frase), **Sub** (`src/sub`, solo sottotitoli bianchi su video dato, sfondo più scuro; script `scripts/sub_words.py`), **Ricamo** (`src/ricamo`, parole cucite a filo su tessuto, verticale 1080x1920, cicatrice/livido/maschera; script `scripts/ricamo_words.py`). Quando l'utente chiede "qualcosa di nuovo mai provato", scegli un concetto visivo legato al tema della canzone e diverso da tutti questi.
- Se chiede "aggiungi solo i sottotitoli e usa questo video": non rifare la grafica, usa il suo video (`public/<nome>/video.mp4` con `OffthreadVideo`), solo sottotitoli + colori che chiede.

## Lavorare in parallelo (più chat insieme)
Ogni chat deve usare nomi **unici** per non scontrarsi con le altre:
- cartella `src/<nome>/` e `public/<nome>/` propri; id composizione = `<Nome>`; file di output `out/<nome>.mp4` e pubblicato come `<nome>-vN.mp4`.
- Unico file condiviso: `src/Root.tsx` (aggiungi solo 1 import + 1 `<Composition>`). Prima di fare push: `git pull --no-rebase`, risolvi conflitti tenendo **entrambe** le righe.
- Branch di codice: `claude/pullman-tiktok-video`. Video: branch orfano `video-download` (vedi sotto). Mai riscrivere la storia, mai cancellare file di altre chat.

## Testo dai sottotitoli a schermo (quando whisper non basta)
Il testo esatto va letto dai sottotitoli del video: `ffmpeg -ss 0.45 -i F -vf "fps=1.25,crop=W:64:0:Y,scale=432:-1,drawtext=text='%{pts\:flt}'..."` e contact sheet 2 colonne (l'etichetta del tempo è ~0.45 s indietro rispetto al reale). Usa whisper solo per i tempi e allinea parola per parola al testo letto con `difflib` (finestra di 6-7 parole, ratio ≥0.62) come in `scripts/ricamo_words.py`.

## Pipeline
1. **Input**: il video è in `/root/.claude/uploads/<sessione>/*.mp4`. `ffprobe` per durata/risoluzione. Griglia di fotogrammi: `ffmpeg -i F -vf "fps=1,scale=512:-1,tile=5x6" sheet.jpg` e guardala per leggere i sottotitoli e capire il mood.
2. **Audio**: `ffmpeg -i F -ar 16000 -ac 1 a.wav`. Taglia l'audio finale prima del jingle TikTok (cerca dove l'RMS va a zero e riparte) con `afade=t=out`. Salva come `public/<nome>/audio.m4a`.
3. **Testo/tempi parola per parola**:
   - faster-whisper medium int8 con il testo come `initial_prompt`. **Carica l'audio con `librosa.load(wav, sr=16000)`** e passa l'array (il decode interno dà errore `metadata_errors`). Se la musica copre la voce e whisper non sente nulla (restituisce solo l'allucinazione del prompt), usa il metodo B.
   - **Metodo B (sottotitoli a schermo)**: rileva i cambi di frase con ffmpeg+numpy (ritaglia la fascia dei sottotitoli, maschera i pixel bianchi `>225`, conta i pixel che cambiano tra frame consecutivi a 25 fps, soglia ~600). Leggi il testo di ogni intervallo con un contact sheet a metà intervallo. Poi distribuisci le parole nell'intervallo pesandole per numero di sillabe e agganciale agli onset audio (`librosa.onset.onset_detect(backtrack=True, delta=0.04)`) entro ±0.09 s.
   - Sempre: aggancia ogni inizio parola all'onset più vicino (±0.09 s), sottrai 0.04 s di anticipo, forza gap minimo 0.06 s (vedi `scripts/simba_words.py`). Griglia beat con `librosa.beat.beat_track`.
   - Salva `src/<nome>/words.json` = `{duration, beats[], words:[{w,line,start,end,syl:[{t,s}]}]}` (una sola sillaba = parola intera).
4. **Grafica**: parti da `src/simba/Simba.tsx` (motore parole intere + temi per frase + font Lilita `public/simba/Lilita.woff2` + grana `public/simba/grain.png`). Una scena/figura diversa per ogni frase, colori pieni che cambiano a tempo (come Ti Dirò), figura legata al significato della frase (es. soldi → banconote, siga → fumo, chiamo → squillo). Dimensione parola `Math.max(210, Math.min(700, 1620/(n*0.64)))`. Pop d'ingresso 0.07 s. Firma 22SIMBA finale.
5. **Controllo**: `COMP=<Nome> node scripts/stills.mjs <dir> 1 3 5 ...` (frame `tNNN.N.jpg`) e fai un contact sheet; verifica che ogni parola stia dentro lo schermo e sia in tempo. Dichiara onestamente che hai controllato solo fotogrammi campione, se è così.
6. **Render**:
   ```
   rm -rf /tmp/remotion-webpack-bundle-*
   npx remotion render <Nome> out/<nome>.mp4 --gl=angle --concurrency=4 \
     --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
   ffmpeg -i out/<nome>.mp4 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart out/<nome>-finale.mp4
   ```
7. **Consegna** (repo pubblico): pubblica l'mp4 sul branch orfano `video-download` con un worktree (`git worktree add <dir> video-download`, copia il file, commit, push). Verifica: `curl -sIL https://github.com/iaconogiu/provavideotiktok/raw/video-download/<file>.mp4` → HTTP 200 e content-length uguale al file locale. Link da dare all'utente: `https://github.com/iaconogiu/provavideotiktok/raw/video-download/<file>.mp4`.
8. Commit del codice (`git add src public scripts .claude`), `git pull --no-rebase`, `git push -u origin claude/pullman-tiktok-video`. Trailer commit: quelli indicati dal reminder di attribuzione della sessione.

## Messaggio finale (modello)
Italiano, 3-5 righe: link di download + cosa ho fatto in parole semplici + una domanda di feedback mirata (parole in ritardo? colori?). Niente liste lunghe.

## Trappole note
- Disco: cancella `/tmp/remotion-webpack-bundle-*` prima di ogni render.
- Due parole con lo stesso start → rendi i tempi monotoni.
- Testo che sfora lo schermo (parole lunghe): usa la formula di dimensione sopra e verifica con gli still.
- Non scaricare da YouTube (bloccato dal cloud) e non aggirare i blocchi; non toccare permessi Drive.
- Email dell'utente: solo identificazione, mai in richieste a servizi esterni.
- Il pensiero di fondo: l'utente non vuole fare domande/passaggi; scegli tu stile e dettagli, mostra il risultato, poi correggi sul feedback.
