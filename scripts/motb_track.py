# Traccia voce dell'utente: taglia le pause, velocizza, inserisce il riepilogo, scrive voice.json
# uso: motb_track.py traccia48k.wav parole.json uscita.wav [velocita]
import sys,json,subprocess,numpy as np,soundfile as sf,librosa
IN,WJ,OUT=sys.argv[1:4]; SP=float(sys.argv[4]) if len(sys.argv)>4 else 1.14; SR=48000; GAPS={7:0,10:0,15:0} if '--corto' in sys.argv else {7:1.45,10:1.45,15:5.45}; C='--corto' in sys.argv; TAIL=2.5 if C else 4.6  # schede e classifica: secondi prima della frase
V=json.load(open('src/motb/voice.json')); ref=[(w['w'],w['seg']) for w in V['words']]
o=[]
for w in json.load(open(WJ)):
    if w['w'].startswith("'") and o: o[-1]['w']+=w['w']; o[-1]['end']=w['end']
    else: o.append(w)
assert len(o)==len(ref),(len(o),len(ref))
x,_=sf.read(IN); iv=librosa.effects.split(x,top_db=36,frame_length=1024,hop_length=256)
P=[(a[1]/SR,b[0]/SR) for a,b in zip(iv[:-1],iv[1:]) if b[0]-a[1]>.1*SR]
for a,b in P:   # la parola dopo una pausa parte quando riparte la voce
    for w in o:
        if w['end']>b+.05:
            if a-.12<w['start']<b+.4: w['start']=b
            break
first=[min(i for i,r in enumerate(ref) if r[1]==s) for s in range(17)]
sb=[o[i]['start'] for i in first]
keep=[]; cur=max(0,iv[0][0]/SR-.02); gapat=None
for a,b in P:
    k=next((s for s in range(1,17) if abs(sb[s]-b)<.03),None); g=({2:.18,7:.18,10:.18,15:.18}.get(k,.11 if k else .08) if C else {2:.34,7:.34,10:.34,15:.30}.get(k,.20 if k else .15))
    if b-a>g: keep.append((cur,a+g*.55)); cur=b-g*.45
keep.append((cur,min(len(x)/SR,iv[-1][1]/SR+.08)))
def mp(t):
    d=0
    for a,b in keep:
        if t<a: return d
        if t<=b: return d+t-a
        d+=b-a
    return d
f=int(.004*SR); parts=[]
for a,b in keep:
    y=x[int(a*SR):int(b*SR)].copy(); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); parts.append(y)
sf.write(OUT+'.tmp.wav',np.concatenate(parts),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i',OUT+'.tmp.wav','-af',f'rubberband=tempo={SP}:formant=preserved' if '--rb' in sys.argv else f'atempo={SP},acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=3',OUT+'.t2.wav'],check=True)
y,_=sf.read(OUT+'.t2.wav'); LEAD=.08; tt=lambda t:LEAD+mp(t)/SP
cuts={s:tt(sb[s])-.10 for s in GAPS}; out=[np.zeros(int(LEAD*SR))]; last=0; G={}; acc=0
for s in sorted(GAPS):
    c=int((cuts[s]-LEAD)*SR); out+=[y[last:c],np.zeros(int(GAPS[s]*SR))]; last=c; G[s]=[round(cuts[s]+acc,3),round(cuts[s]+acc+GAPS[s],3)]; acc+=GAPS[s]
y=np.concatenate(out+[y[last:]]); sh=lambda t:t+sum(GAPS[s] for s in GAPS if t>cuts[s])
words=[dict(w=r[0],seg=r[1],start=round(sh(tt(w['start'])),3),end=round(sh(tt(w['end'])),3)) for w,r in zip(o,ref)]
y=y/np.abs(y).max()*.89; sf.write(OUT,y,SR)
json.dump(dict(dur=len(y)/SR,tail=TAIL,gap=[G[s] for s in sorted(G)],words=words),open('src/motb/voice.json','w'),ensure_ascii=False,indent=0)
print('schede',G,'totale',len(y)/SR+TAIL)
for s in range(17): print(s,' '.join(f"{w['w']}@{w['start']:.2f}" for w in words if w['seg']==s))
