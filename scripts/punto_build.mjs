// uso: node punto_build.mjs template glyphs out.html
import fs from 'fs';const[,,a,g,o]=process.argv;
fs.writeFileSync(o,fs.readFileSync(a,'utf8').replace('/*GLYPHS*/',()=>fs.readFileSync(g,'utf8')));
