# uso: python3 scripts/lyr_words.py <testo.txt> <w.json> <a.wav> <out.json> [durata]
# allinea il testo (una riga per verso) alle parole di whisper e aggancia agli onset audio
import json,re,sys,difflib
import librosa,numpy as np
lines=[l.strip() for l in open(sys.argv[1],encoding='utf8') if l.strip()]
w=json.load(open(sys.argv[2]))
norm=lambda s:re.sub(r"[^a-zàèéìòù]","",s.lower().replace("*","u"))
W=[(norm(a),b,c) for a,b,c in w]
toks=[(li,t) for li,l in enumerate(lines) for t in l.split()]
li_of=lambda i:toks[i][0]
def nsyl(t): return max(1,len(re.findall(r"[aeiouàèéìòùAEIOU]+",t)))
wt=[nsyl(t)+0.3 for _,t in toks]
ts=[None]*len(toks);ptr=0
for i,(li,t) in enumerate(toks):
    n=norm(t);best=None
    for j in range(ptr,min(ptr+8,len(W))):
        r=difflib.SequenceMatcher(None,n,W[j][0]).ratio()
        if r>=0.8 and (best is None or r>best[0]+0.02): best=(r,j)
    if best: ts[i]=W[best[1]][1];ptr=best[1]+1
miss=sum(x is None for x in ts)
idx=[i for i,x in enumerate(ts) if x is not None]
cum=np.concatenate([[0],np.cumsum(wt)])
for i in range(len(ts)):
    if ts[i] is None:
        a=max([k for k in idx if k<i],default=None);b=min([k for k in idx if k>i],default=None)
        if a is None: ts[i]=max(0,ts[b]-0.3*(b-i))
        elif b is None: ts[i]=ts[a]+0.3*(i-a)
        else:
            f=(cum[i]-cum[a])/(cum[b]-cum[a]);ts[i]=ts[a]+(ts[b]-ts[a])*f
            if li_of(i)!=li_of(a) and False: pass
for i in range(1,len(ts)): ts[i]=max(ts[i],ts[i-1]+0.07)
y,sr=librosa.load(sys.argv[3],sr=22050)
on=librosa.onset.onset_detect(y=y,sr=sr,units='time',backtrack=True,delta=0.05,wait=3)
prev=-1
for i,s in enumerate(ts):
    near=[o for o in on if abs(o-s)<=0.08]
    if near: s=min(near,key=lambda o:abs(o-s))
    s=max(s-0.04,prev+0.07,0);prev=s;ts[i]=float(s)
out=[];k=0
for li,l in enumerate(lines):
    ws=l.split();out.append({"words":[{"t":t,"s":round(ts[k+j],3)} for j,t in enumerate(ws)]});k+=len(ws)
tempo,bt=librosa.beat.beat_track(y=y,sr=sr,units='time')
json.dump({"duration":float(sys.argv[5]) if len(sys.argv)>5 else float(len(y)/sr),"lines":out,"beats":[round(float(b),3) for b in bt]},open(sys.argv[4],'w'),ensure_ascii=False)
print(len(toks),'parole, interpolate',miss,'bpm',tempo)
for l in out: print(' '.join(f"{x['t']}@{x['s']}" for x in l['words']))
