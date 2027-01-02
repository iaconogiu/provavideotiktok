# Esporta i contorni di Coiny come poligoni -> glyphs.js. Tre larghezze quasi uguali: le lettere non vanno stirate.
import sys,json
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
F=TTFont(sys.argv[1]);cm=F.getBestCmap();gs=F.getGlyphSet()
class P(BasePen):
    def __init__(s,g):super().__init__(g);s.c=[]
    def _moveTo(s,p):s.c.append([p]);s.l=p
    def _lineTo(s,p):s.c[-1].append(p);s.l=p
    def _curveToOne(s,a,b,p):
        q=s.l
        for i in range(1,8):
            t=i/7;u=1-t;s.c[-1].append(tuple(u**3*q[k]+3*u*u*t*a[k]+3*u*t*t*b[k]+t**3*p[k] for k in(0,1)))
        s.l=p
    def _closePath(s):pass
p=P(gs);gs[cm[ord('H')]].draw(p);cap=max(q[1] for c in p.c for q in c)
out={}
for ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZÀÈÉÌÒÙ0123456789'-?!*.":
    if ord(ch) not in cm:print('manca',ch);continue
    p=P(gs);gs[cm[ord(ch)]].draw(p)
    out[ch]={'a':[round(gs[cm[ord(ch)]].width/cap*e,4) for e in(.96,1,1.04)],'c':[[[round(v,4) for q in c for v in(q[0]/cap*e,-q[1]/cap)] for c in p.c] for e in(.96,1,1.04)]}
# la V di Coiny sembra una U: ridisegnata con aste tonde dello stesso peso
from shapely.geometry import LineString
v=LineString([(.175,.825),(.53,.2),(.885,.825)]).buffer(.175,quad_segs=8,join_style=1)
pts=list(v.exterior.coords)[:-1]
out['V']={'a':[round(1.06*e,4) for e in(.96,1,1.04)],'c':[[[round(z,4) for X,Y in pts for z in(X*e,-Y)]] for e in(.96,1,1.04)]}
open('glyphs.js','w').write('window.GL='+json.dumps(out,separators=(',',':'))+';')
print(cap,out['È']['c'][1] and min(v for c in out['È']['c'][1] for v in c[1::2]),{c:out[c]['a'][1] for c in 'MIO'})
