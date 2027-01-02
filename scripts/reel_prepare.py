"""Contorni di un font in JSON + audio con coda a eco a tempo (generico per i reel in HTML).
uso: reel_prepare.py font.ttf input.wav outdir durata taglio battito inizio_ultima_parola"""
import sys, json, numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from scipy.io import wavfile
from scipy.signal import butter, lfilter
font, wav, out = sys.argv[1:4]; END, CUT, BEAT, LAST = map(float, sys.argv[4:8])
f = TTFont(font); gs = f.getGlyphSet(); cm = f.getBestCmap(); cap = gs['H'] and __import__('fontTools.pens.boundsPen',fromlist=['x']).BoundsPen(gs)
gs['H'].draw(cap); cap = cap.bounds[3]
G = {}
for ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZÀÈÉÌÒÙ&'-0123456789 ":
    n = cm[ord("’" if ch == "'" else ch)]; p = DecomposingRecordingPen(gs); gs[n].draw(p)
    cs, cur = [], []
    for op, a in p.value:
        if op == 'moveTo': cur = [a[0]]
        elif op == 'lineTo': cur.append(a[0])
        elif op in ('qCurveTo', 'curveTo'):
            pts = list(a)
            if op == 'qCurveTo':
                p0 = cur[-1] if cur else None; q = pts[:-1]; end = pts[-1]
                if end is None:  # contorno fatto solo di punti di controllo: parte a metà tra ultimo e primo
                    p0 = end = ((q[-1][0]+q[0][0])/2, (q[-1][1]+q[0][1])/2); cur = [p0]
                segs = [(q[i], end if i == len(q)-1 else ((q[i][0]+q[i+1][0])/2, (q[i][1]+q[i+1][1])/2)) for i in range(len(q))]
                for c, e in segs:
                    for k in range(1, 9):
                        u = k/8; cur.append(tuple((1-u)**2*p0[j]+2*u*(1-u)*c[j]+u*u*e[j] for j in (0, 1)))
                    p0 = e
            else:
                p0 = cur[-1]
                for k in range(1, 13):
                    u = k/12; cur.append(tuple((1-u)**3*p0[j]+3*u*(1-u)**2*pts[0][j]+3*u*u*(1-u)*pts[1][j]+u**3*pts[2][j] for j in (0, 1)))
        elif op == 'closePath': cs.append([[round(x/cap, 4), round(-y/cap, 4)] for x, y in cur])
    G[ch] = {'a': round(gs[n].width/cap, 4), 'c': cs}
json.dump(G, open(f'{out}/glyphs.json', 'w'), separators=(',', ':'))
sr, x = wavfile.read(wav); x = x.astype(np.float32)/32768
y = np.zeros((int(END*sr), 2), np.float32); n = int(CUT*sr); y[:n] = x[:n]
fd = int(.05*sr); y[n-fd:n] *= np.linspace(1, 0, fd)[:, None]**2
w = y[int(LAST*sr):n].copy(); w[:480] *= np.linspace(0, 1, 480)[:, None]   # eco dell'ultima parola, sul beat
for k, g in ((2, .4), (3, .16)):
    b, a = butter(2, [250/(sr/2), 3200/k/(sr/2)], 'band'); s = int((LAST+k*BEAT)*sr); e = min(len(w), len(y)-s)
    if e > 0: y[s:s+e] += g*lfilter(b, a, w, axis=0)[:e]
q = int(.12*sr); y[-q:] *= np.linspace(1, 0, q)[:, None]
wavfile.write(f'{out}/audio.wav', sr, (np.clip(y, -1, 1)*32767).astype(np.int16))
