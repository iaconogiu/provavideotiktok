// estrae i contorni delle lettere: node glyphs.mjs <opentype.js> <font.otf> <out.json>
import {createRequire} from 'module';import fs from 'fs';
const ot=createRequire(import.meta.url)(process.argv[2]);const f=ot.loadSync(process.argv[3]);
const G={},K={};const cs=[..."ABCDEFGHILMNOPQRSTUVWYZÀÈÉÌÒÙ'“”- 0123456789"];
for(const c of cs){const g=f.charToGlyph(c);const p=g.getPath(0,0,1000);G[c]={a:g.advanceWidth*1000/f.unitsPerEm,p:p.commands.map(q=>[q.type,...[q.x1,q.y1,q.x2,q.y2,q.x,q.y].filter(v=>v!==undefined).map(v=>+v.toFixed(1))])}}
for(const a of cs)for(const b of cs){const k=f.getKerningValue(f.charToGlyph(a),f.charToGlyph(b));if(k)K[a+b]=k*1000/f.unitsPerEm}
fs.writeFileSync(process.argv[4],JSON.stringify({G,K,cap:-f.charToGlyph('H').getPath(0,0,1000).getBoundingBox().y1}));
