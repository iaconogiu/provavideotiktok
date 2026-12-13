# uso: python3 scripts/ricamo_words.py <w.json> <a.wav> -> src/ricamo/captions.json
import json,re,sys,difflib
import librosa,numpy as np
CAPS="""Amore soppresso|Da rabbia repressa,|Poi finirà|A sognare in grande|Il treno promesso|Per stare bene|Con se stessi|È soppresso ed è|Sulle sue gambe|Se era concesso|Una notte decesso|Del resto era lei|Che si fece da padre|Non ha mai dovuto|Chiedere permesso|Ci ho fatto da specchio|Sul comportamento|Alle aule|Se la vive|Come non bastasse|Come non sia|Abbastanza|Per essere felici|Non so che ha dentro|Tutte le risposte|Sotto cicatrici|Ma sono invisibili|Uno dirà di lei|Io l'ho amata|Ma aveva l'anima|Piena di lividi|Che ad ogni abbraccio|Non desse speranza|Ma solo ombre|Di passati ripetibili|Al contrario di chi|Fingeva da tutto bene|Non si fa vedere depre|Maschera da str**zo|Più che dei suoi|È figlio di un divorzio|La madre ha fatto|Lo sciacallo|Dopo essere stata|Tradita|Voleva ferir quell'uomo|E al|Pensato troppo|Lui resta in strada|A fare il gangsta|Perché se ti crei|Nuovi problemi|Col tempo|Ti escono dalla testa|Si finge una faccia di|M**da facce|Calmeranno madri|In preda alla|Tristezza|Pensa|Loro penseranno|Anche alla strada|Tu l'abbia persa|Simba""".split("|")
w=json.load(open(sys.argv[1]))
norm=lambda s:re.sub(r"[^a-zàèéìòù]","",s.lower().replace("*","u"))
W=[(norm(a),b,c) for a,b,c in w]
toks=[(li,t) for li,c in enumerate(CAPS) for t in c.split()]
ts=[None]*len(toks);ptr=0
for i,(li,t) in enumerate(toks):
    n=norm(t);best=None
    for j in range(ptr,min(ptr+6,len(W))):
        r=difflib.SequenceMatcher(None,n,W[j][0]).ratio()
        if r>=0.62 and (best is None or r>best[0]): best=(r,j)
    if best: ts[i]=W[best[1]][1];ptr=best[1]+1
miss=sum(x is None for x in ts)
idx=[i for i,x in enumerate(ts) if x is not None]
for i in range(len(ts)):
    if ts[i] is None:
        a=max([k for k in idx if k<i],default=None);b=min([k for k in idx if k>i],default=None)
        if a is None: ts[i]=max(0,ts[b]-0.25*(b-i))
        elif b is None: ts[i]=ts[a]+0.25*(i-a)
        else: ts[i]=ts[a]+(ts[b]-ts[a])*(i-a)/(b-a)
for i in range(1,len(ts)): ts[i]=max(ts[i],ts[i-1]+0.07)
# aggancio agli onset (±0.08) e leggero anticipo
y,sr=librosa.load(sys.argv[2],sr=22050)
on=librosa.onset.onset_detect(y=y,sr=sr,units='time',backtrack=True,delta=0.05,wait=3)
prev=-1;out=[]
for i,s in enumerate(ts):
    near=[o for o in on if abs(o-s)<=0.08]
    if near: s=min(near,key=lambda o:abs(o-s))
    s=max(s-0.04,prev+0.07,0);prev=s;ts[i]=s
k=0
for li,c in enumerate(CAPS):
    n=len(c.split());ws=[{"t":t.upper(),"s":round(ts[k+j],3)} for j,t in enumerate(c.split())];k+=n
    out.append({"start":ws[0]["s"],"words":ws})
for i,c in enumerate(out):
    nxt=out[i+1]["start"] if i+1<len(out) else 57.6
    c["end"]=round(min(nxt-0.02,c["words"][-1]["s"]+1.4),3)
tempo,bt=librosa.beat.beat_track(y=y,sr=sr,units='time')
json.dump({"caps":out,"beats":[round(float(b),3) for b in bt]},open('src/ricamo/captions.json','w'),ensure_ascii=False)
print(len(toks),'parole, mancanti',miss,'tempo',tempo,[ (c['words'][0]['t'],c['start']) for c in out][:15])
