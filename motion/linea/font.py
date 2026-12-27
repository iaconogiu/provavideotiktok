# Roboto Serif: contorni compatibili su larghezza (50/100/150) x peso (100/900) -> glyphs.js
import sys,json
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
F=TTFont(sys.argv[1]);cm=F.getBestCmap()
print({a.axisTag:(a.minValue,a.defaultValue,a.maxValue) for a in F['fvar'].axes})
class P(BasePen):
    def __init__(s,g):super().__init__(g);s.c=[]
    def _moveTo(s,p):s.c.append([p]);s.l=p
    def _lineTo(s,p):s.c[-1].append(p);s.l=p
    def _qCurveToOne(s,q,p):
        a=s.l
        for i in range(1,6):
            t=i/5;u=1-t;s.c[-1].append((u*u*a[0]+2*u*t*q[0]+t*t*p[0],u*u*a[1]+2*u*t*q[1]+t*t*p[1]))
        s.l=p
    def _closePath(s):pass
CH="ABCDEFGHILMNOPQRSTUVZÌÙÀÉ0123456789*':€"
cap=F['OS/2'].sCapHeight;out={}
for key,wg in (('c',900),('d',100)):
    for wd in (50,100,150):
        gs=F.getGlyphSet(location={'wght':wg,'wdth':wd,'opsz':144,'GRAD':0})
        for ch in CH:
            p=P(gs);g=gs[cm[ord(ch)]];g.draw(p)
            o=out.setdefault(ch,{'a':[],'b':[],'c':[],'d':[]})
            o['a' if wg==900 else 'b'].append(round(g.width/cap,4))
            o[key].append([[round(v,3) for q in c for v in (q[0]/cap,-q[1]/cap)] for c in p.c])
for ch,o in out.items():assert len({tuple(len(c) for c in m) for m in o['c']+o['d']})==1,ch
open('glyphs.js','w').write('window.GL='+json.dumps(out,separators=(',',':'))+';')
print(cap,{c:out[c]['a']+out[c]['b'] for c in 'MIO1'})
