# Esporta i contorni di Roboto Flex Black (tre larghezze vere: 25, 85, 151) come poligoni compatibili -> glyphs.js
import sys,json,io
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
import uharfbuzz as hb
F=TTFont(sys.argv[1]);F.flavor=None
print({a.axisTag:(a.minValue,a.defaultValue,a.maxValue) for a in F['fvar'].axes})
b=io.BytesIO();F.save(b);face=hb.Face(b.getvalue());cm=F.getBestCmap()
class P(BasePen):
    def __init__(s,g):super().__init__(g);s.c=[]
    def _moveTo(s,p):s.c.append([p]);s.l=p
    def _lineTo(s,p):s.c[-1].append(p);s.l=p
    def _qCurveToOne(s,q,p):
        a=s.l
        for i in range(1,8):
            t=i/7;u=1-t;s.c[-1].append((u*u*a[0]+2*u*t*q[0]+t*t*p[0],u*u*a[1]+2*u*t*q[1]+t*t*p[1]))
        s.l=p
    def _closePath(s):pass
CH="ABCDEFGHIJKLMNOPQRSTUVYZÀÈÉÌÒÙ'!"
out={};K={}
cap=F['OS/2'].sCapHeight;upm=F['head'].unitsPerEm
for wd in (25,85,151):
    ex=1;gs=F.getGlyphSet(location={'wght':1000,'opsz':144,'wdth':wd})
    for ch in CH:
        p=P(gs);gs[cm[ord(ch)]].draw(p)
        o=out.setdefault(ch,{'a':[],'c':[]})
        o['a'].append(round(gs[cm[ord(ch)]].width/cap*ex,4))
        o['c'].append([[round(v,4) for q in c for v in (q[0]/cap*ex,-q[1]/cap)] for c in p.c])
    f=hb.Font(face);f.set_variations({'wght':1000,'opsz':144,'wdth':wd})
    if wd==85:
        for x in CH:
            for y in CH:
                bu=hb.Buffer();bu.add_str(x+y);bu.guess_segment_properties()
                hb.shape(f,bu,{'liga':False});w=bu.glyph_positions[0].x_advance/cap-out[x]['a'][1]
                if abs(w)>.005:K[x+y]=round(w,4)
for ch,o in out.items():
    assert len({tuple(len(c) for c in m) for m in o['c']})==1,ch
open('glyphs.js','w').write('window.GL='+json.dumps(out,separators=(',',':'))+';window.KN='+json.dumps(K,separators=(',',':'))+';')
print(cap,upm,len(K),{c:out[c]['a'] for c in 'MIO'})
