# Voce del reel MOTB: sintesi frase per frase, taglio dei silenzi, tempi parola per parola
import os,sys,json,asyncio,subprocess,re
import certifi
if os.path.exists('/root/.ccr/ca-bundle.crt'): certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts,numpy as np,librosa,soundfile as sf
V='it-IT-DiegoNeural'; SR=48000; tmp=sys.argv[1]; os.makedirs(tmp,exist_ok=True)
# (testo, velocita, pausa dopo)
L=[("Tre giocatori che oggi rischiano il cartellino, e il terzo è quello che non perdona.",14,.16),
("Ascoltate bene.",8,.34),
("Primo: Shpendi contro Primasso.",10,.20),
("Shpendi è diffidato, ha quattro gialli e trentanove falli commessi:",14,.12),
("pressa i centrali e non tira mai indietro la gamba.",14,.18),
("Primasso ne ha già cinque di gialli e ventitré falli.",14,.16),
("Questo duello si accende da solo.",10,.36),
("Secondo: Delap contro Maguire.",10,.20),
("Delap ha cinque gialli e trenta falli in quattordici partite, più di due a partita.",14,.18),
("Contro Maguire sarà una guerra di spalle e secondi palloni.",12,.36),
("Terzo, il più caldo: Kouda contro Fusi.",8,.22),
("Kouda subisce quasi trenta falli in stagione,",14,.10),
("Fusi ne ha commessi trentasette e ha già sette gialli in poco più di mille minuti.",14,.18),
("Se Kouda si gira tra le linee, Fusi lo ferma.",10,.20),
("In un modo o nell'altro.",4,.40),
("Shpendi, Delap o Fusi: chi prende il giallo oggi?",10,.18),
("Ditemelo nei commenti.",10,0)]
async def one(i,t,r):
    c=edge_tts.Communicate(t,V,rate=f'+{r}%',boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')); w=[]
    with open(f'{tmp}/{i}.mp3','wb') as f:
        async for m in c.stream():
            if m['type']=='audio': f.write(m['data'])
            elif m['type']=='WordBoundary': w.append((m['offset']/1e7,m['duration']/1e7,m['text']))
    return w
async def main():
    out=[]; 
    for i,(t,r,p) in enumerate(L): out.append(await one(i,t,r))
    return out
W=asyncio.run(main()); tr=[np.zeros(int(.12*SR))]; pos=.12; words=[]; segs=[]
for i,(t,r,p) in enumerate(L):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{tmp}/{i}.mp3','-ar',str(SR),'-ac','1',f'{tmp}/{i}.wav'],check=True)
    x,_=sf.read(f'{tmp}/{i}.wav'); iv=librosa.effects.split(x,top_db=38,frame_length=1024,hop_length=256)
    a=max(0,iv[0][0]-int(.02*SR)); b=min(len(x),iv[-1][1]+int(.05*SR))
    # accorcia le pause interne troppo lunghe
    cuts=[]; 
    for (s0,e0),(s1,e1) in zip(iv[:-1],iv[1:]):
        g=(s1-e0)/SR
        if g>.24: cuts.append((e0+int(.10*SR),s1-int(.09*SR)))
    keep=[];cur=a
    for c0,c1 in cuts: keep.append((cur,c0)); cur=c1
    keep.append((cur,b))
    f=int(.004*SR); parts=[]
    for k0,k1 in keep:
        y=x[k0:k1].copy(); y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f); parts.append(y)
    def mp(sec):
        s=int(sec*SR); d=0
        for k0,k1 in keep:
            if s<k0: return d/SR
            if s<=k1: return (d+s-k0)/SR
            d+=k1-k0
        return d/SR
    y=np.concatenate(parts); 
    for o,d,w in W[i]: words.append(dict(w=w,seg=i,start=round(pos+mp(o),3),end=round(pos+mp(o+d),3)))
    segs.append(dict(t=t,start=round(pos,3),end=round(pos+len(y)/SR,3)))
    tr+= [y,np.zeros(int(p*SR))]; pos+=len(y)/SR+int(p*SR)/SR
v=np.concatenate(tr); v=v/np.abs(v).max()*.89
sf.write(f'{tmp}/voce.wav',v,SR); json.dump(dict(dur=len(v)/SR,segs=segs,words=words),open('src/motb/voice.json','w'),ensure_ascii=False,indent=0)
print('durata',len(v)/SR)
for i,s in enumerate(segs): print(f"{i} {s['start']:.2f}-{s['end']:.2f}",' '.join(f"{w['w']}@{w['start']:.2f}" for w in words if w['seg']==i))
