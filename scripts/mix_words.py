# uso: python3 scripts/mix_words.py <a.wav>  -> src/mix/words.json (tempi dai sottotitoli + onset audio)
import json,re,sys
import librosa,numpy as np
PH=[(0.44,"TOSSICO FLOW"),(1.24,"PIÙ NE FACCIO"),(1.92,"PIÙ SPUTTANO STI SOLDI"),(3.16,"LASCIO UNA SIGA"),(3.84,"BRUCI QUATTRO FILTRI"),
(4.92,"SOLO PER DARE DA MANGIARE"),(6.2,"AGLI OCCHI EH"),(7.16,"CHIAMO"),(7.52,"LA NOIA"),(8.04,"PORTO UN'AMICA"),(8.92,"PARE"),(9.44,"SI CHIAMA"),
(9.92,"PARA"),(10.32,"FA UN PO' LA TR*IA"),(11.24,"NOIA SI FA TRASPORTARE"),(12.52,"STANNO CON ME"),(13.12,"'STO FINE SETTIMANA"),(14.44,"CHIAMO CHI MI AMA"),
(15.24,"CHE ME LE SCOLLO"),(15.88,"CHIARO MI PORTA"),(16.6,"A BERE NEL VARESOTTO"),(17.8,"FISSO TROPPO IL BICCHIERE"),(18.8,"QUINDI LO SH*TTO"),
(19.52,"FISSA TROPPO IL TUO AMICO"),(20.52,"E VUOLE UNA FOTO")]
END=20.95
def nsyl(w): return max(1,len(re.findall(r'[AEIOUÀÈÉÌÒÙ]+',w)))
y,sr=librosa.load(sys.argv[1],sr=22050)
on=librosa.onset.onset_detect(y=y,sr=sr,units='time',backtrack=True,delta=0.04,wait=2)
words=[];prev=-1
for li,(s,t) in enumerate(PH):
    e=(PH[li+1][0] if li+1<len(PH) else END)-0.08
    ws=t.split();wt=[nsyl(w)+0.4 for w in ws];tot=sum(wt);c=s
    for w,k in zip(ws,wt):
        st=c;c+=(e-s)*k/tot
        if words and w and ws.index(w)==0: st=s
        near=[o for o in on if abs(o-st)<=0.09]
        if near: st=min(near,key=lambda o:abs(o-st))
        st=max(st-0.04,prev+0.06);prev=st
        words.append({"w":w,"line":li,"start":round(st,3),"end":round(e,3),"syl":[{"t":w,"s":round(st,3)}]})
beats=[round(1.38+0.448*k,3) for k in range(-3,48)];beats=[b for b in beats if b>0.2 and b<21]
json.dump({"duration":21.0,"beats":beats,"words":words},open('src/mix/words.json','w'),ensure_ascii=False)
print(len(words),[ (w['w'],w['start']) for w in words][:12])
