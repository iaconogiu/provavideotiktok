import json,sys
S=sys.argv[1]
w=json.load(open(S))[:95]
syl={"rubi":["RU","BI"],"al":["AL"],"carrefour":["CAR","RE","FOUR"],"bevi":["BE","VI"],"nelle":["NEL","LE"],"strade":["STRA","DE"],"salam":["SA","LAM"],"alaykum":["A","LAY","KUM"],"parlo":["PAR","LO"],"sei":["SEI"],"lingue":["LIN","GUE"],"tutte":["TUT","TE"],"male":["MA","LE"],
"mi":["MI"],"faccio":["FAC","CIO"],"capire":["CA","PI","RE"],"in":["IN"],"fretta":["FRET","TA"],"come":["CO","ME"],"un":["UN"],"fra":["FRA"],"che":["CHE"],"vuole":["VUO","LE"],"litigare":["LI","TI","GA","RE"],"impreparati":["IM","PRE","PA","RA","TI"],
"stan":["STAN"],"subito":["SU","BI","TO"],"giro":["GI","RO"],"coi":["COI"],"folli":["FOL","LI"],"imparentati":["IM","PA","REN","TA","TI"],
"e":["E"],"chiamano":["CHIA","MA","NO"],"più":["PIÙ"],"sangue":["SAN","GUE"],"di":["DI"],"chi":["CHI"],"li":["LI"],"ha":["HA"],"educati":["E","DU","CA","TI"],
"uoh":["UOH"],"quando":["QUAN","DO"],"scende":["SCEN","DE"],"giù":["GIÙ"],"la":["LA"],"notte":["NOT","TE"],"diventiamo":["DI","VEN","TIA","MO"],"demoni":["DE","MO","NI"],
"lei":["LEI"],"il":["IL"],"mio":["MIO"],"sguardo":["SGUAR","DO"],"ma":["MA"],"sa":["SA"],"sono":["SO","NO"],"già":["GIÀ"],"favorite":["FA","VO","RITE"],
"ci":["CI"],"completiamo":["COM","PLE","TIA","MO"],"questo":["QUE","STO"],"non":["NON"],"è":["È"],"memory":["ME","MO","RY"],
"dentro":["DEN","TRO"],"club":["CLUB"],"occhi":["OC","CHI"],"addosso":["AD","DOS","SO"],"dei":["DEI"],"miei":["MIEI"],"enemies":["E","NE","MIES"],
"pupille":["PU","PIL","LE"],"si":["SI"],"dilatano":["DI","LA","TA","NO"],"rimaniamo":["RI","MA","NIA","MO"],"lucidi":["LU","CI","DI"],
"lui":["LUI"],"sta":["STA"],"agitando":["A","GI","TAN","DO"],"perché":["PER","CHÉ"],"le":["LE"],"melodies":["ME","LO","DIES"]}
lines=[["rubi","al","carrefour","bevi","nelle","strade","salam","alaykum","parlo","sei","lingue","tutte","male"],
["mi","faccio","capire","in","fretta","come","un","fra","che","vuole","litigare","impreparati"],
["stan","subito","in","giro","coi","fra","folli","imparentati"],
["e","chiamano","più","sangue","un","fra","di","chi","li","ha","educati"],
["uoh","quando","scende","giù","la","notte","diventiamo","demoni"],
["lei","vuole","il","mio","sguardo","ma","sa","che","sono","già","il","favorite"],
["vuole","che","ci","completiamo","questo","non","è","memory"],
["dentro","al","club","occhi","addosso","dei","miei","enemies"],
["pupille","si","dilatano","ma","rimaniamo","lucidi"],
["lui","si","sta","agitando","perché","lei","vuole","le","melodies"]]
flat=[(li,k) for li,l in enumerate(lines) for k in l]
assert len(flat)==len(w),(len(flat),len(w))
import librosa,numpy as np
yy,sr=librosa.load(sys.argv[2],sr=22050)
on=librosa.onset.onset_detect(y=yy,sr=sr,units='time',backtrack=True,delta=0.04,wait=2)
w=[list(x) for x in w]
prev=None
for x in w:
    c=on[np.abs(on-x[0]).argmin()]
    orig=x[0]
    x[0]=float(c) if abs(c-orig)<=0.09 else orig
    x[0]=max(0,x[0]-0.04)
    if prev is not None and x[0]<prev+0.09: x[0]=max(0,orig-0.04)
    if prev is not None and x[0]<prev+0.06: x[0]=prev+0.06
    prev=x[0]
words=[]
for i,(li,k) in enumerate(flat):
    s,e,t=w[i]
    nxt=w[i+1][0] if i+1<len(w) else 24.0
    end=min(max(e,s+0.1),nxt)
    if i+1<len(w) and nxt-e<0.25: end=nxt
    sy=[{"t":"".join(syl[k]),"s":round(s,3)}]
    words.append({"w":k.upper(),"line":li,"start":round(s,3),"end":round(end,3),"syl":sy})
beats=[0.07,0.63,1.14,1.65,2.18,2.67,3.18,3.69,4.2,4.71,5.25,5.71,6.22,6.73,7.24,7.78,8.29,8.78,9.31,9.8,10.31,10.82,11.31,11.82,12.33,12.84,13.35,13.86,14.37,14.88,15.39,15.91,16.39,16.9,17.41,17.93,18.39,18.92,19.44,19.97,20.48,20.99,21.5,22.01,22.5,23.01,23.52,24.01]
json.dump({"duration":24.5,"beats":beats,"words":words},open("src/simba/words.json","w"),ensure_ascii=False)
print(len(words))
