# uso: python3 scripts/sub_words.py <w.json> -> src/sub/captions.json (sottotitoli a pezzi con tempi per parola)
import json,re,sys,difflib
LY="""Sbagli come fumi, sì, mentre dici, "Tra un po' smetto"
Se non siam nati giusti, sì, perché dovrei aver 'sto peso?
Ami come odi, no, non conosci vie di mezzo, eh
Ti scaldi o la ignori, boy, non sai ancora qual è meglio
Sì, per te era too much
Fare tutto quello che abbiam fatto
In cassa c'era "Drip Too Hard"
Però in realtà avevamo solo le felpe del babbo
E manco il babbo, babbo
C*zzo ti pensi? Che stiamo scherzando?
Che ti faccio queste scene e in realtà stavo bene?
Chico, non molliamo un c*zzo
Il mondo mio non mi comprende il cuore
Ed io mi fido più dei gatti
A Dio gli direi, "Sparati", poh-poh
Lo incontrassi, sto nel mio mentre raccontan storie
Sui peggio modi per farli, un socio dice, "Sparagli"
Io che saremo ricchi, glielo giuro"""
w=json.load(open(sys.argv[1]))
norm=lambda s:re.sub(r"[^a-zàèéìòù]","",s.lower())
W=[(norm(a),b,c) for a,b,c in w]
toks=[];
for li,l in enumerate(LY.split("\n")):
    for t in l.split(): toks.append((li,t.strip('"')))
ts=[None]*len(toks);ptr=0
for i,(li,t) in enumerate(toks):
    n=norm(t);best=None
    for j in range(ptr,min(ptr+7,len(W))):
        r=difflib.SequenceMatcher(None,n,W[j][0]).ratio()
        if r>=0.6 and (best is None or r>best[0]): best=(r,j)
    if best: ts[i]=W[best[1]][1];ptr=best[1]+1
# interpola i non trovati
idx=[i for i,x in enumerate(ts) if x is not None]
for i in range(len(ts)):
    if ts[i] is None:
        a=max([k for k in idx if k<i],default=None);b=min([k for k in idx if k>i],default=None)
        if a is None: ts[i]=max(0,ts[b]-0.25*(b-i))
        elif b is None: ts[i]=ts[a]+0.25*(i-a)
        else: ts[i]=ts[a]+(ts[b]-ts[a])*(i-a)/(b-a)
for i in range(1,len(ts)): ts[i]=max(ts[i],ts[i-1]+0.05)
# pezzi da max 3 parole / 20 caratteri
chunks=[];cur=[]
def flush():
    global cur
    if cur: chunks.append(cur);cur=[]
last=-1
for (li,t),s in zip(toks,ts):
    if li!=last: flush();last=li
    if cur and (len(cur)>=3 or len(" ".join(x[0] for x in cur)+" "+t)>20): flush()
    cur.append((t,round(s-0.05,3)))
flush()
out=[]
for k,c in enumerate(chunks):
    st=c[0][1];nxt=chunks[k+1][0][1] if k+1<len(chunks) else 47.6
    out.append({"start":st,"end":round(min(nxt-0.02,c[-1][1]+1.2),3),"words":[{"t":a,"s":b} for a,b in c]})
json.dump(out,open('src/sub/captions.json','w'),ensure_ascii=False)
print(len(toks),'parole',len(out),'pezzi');print([ (o['words'][0]['t'],o['start']) for o in out][:14])
