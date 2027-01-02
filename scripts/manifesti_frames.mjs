// uso: node scripts/manifesti_frames.mjs <cartella> <scala> <subframe|0> <pagine> <f|a-b|a-b/passo> ...   (fotogrammi jpg a 60 fps)
import {createRequire} from 'node:module';
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {execSync} from 'node:child_process';
const require = createRequire(import.meta.url);
const {chromium} = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const esbuild = require('esbuild');
const [dir, sc, sub, pages, ...sp] = process.argv.slice(2); fs.mkdirSync(dir, {recursive: true});
const js = esbuild.buildSync({stdin: {contents: `import {Engine} from './src/manifesti/engine';
window.start=async(s)=>{const c=document.createElement('canvas');c.width=1920*s;c.height=1080*s;document.body.append(c);const e=new Engine(c,p=>'/'+p);await e.init();window.e=e;window.c=c};
window.fr=async(f,n)=>{await e.frame(f,n||undefined);return c.toDataURL('image/jpeg',.96)}`, resolveDir: process.cwd(), loader: 'ts'}, bundle: true, write: false, format: 'iife'}).outputFiles[0].text;
const srv = http.createServer((q, r) => {
  if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<body></body>'); }
  const f = path.join('public', path.normalize(decodeURI(q.url))); fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; r.end(); } else r.end(d); });
}).listen(0);
const list = sp.flatMap((s) => { const m = s.match(/^(\d+)-(\d+)(?:\/(\d+))?$/); if (!m) return [Number(s)]; const o = []; for (let i = +m[1]; i <= +m[2]; i += +(m[3] ?? 1)) o.push(i); return o; })
  .filter((f) => !(process.env.SKIP && fs.existsSync(path.join(dir, String(f).padStart(4, '0') + '.jpg'))));
const b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
let i = 0; const t0 = Date.now(), end = process.env.MAXS ? t0 + process.env.MAXS * 1000 : Infinity;
await Promise.all(Array.from({length: +pages}, async () => {
  const p = await b.newPage(); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
  await p.goto(`http://localhost:${srv.address().port}/`); await p.addScriptTag({content: js}); await p.evaluate((s) => start(s), +sc);
  while (i < list.length && Date.now() < end) { const f = list[i++], t = Date.now(), d = await p.evaluate(([f, n]) => fr(f, n), [f, +sub]);
    fs.writeFileSync(path.join(dir, String(f).padStart(4, '0') + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); if (process.env.V) console.log(f, Date.now() - t, 'ms'); }
}));
console.log('fatti', Math.min(i, list.length), '/', list.length, ((Date.now() - t0) / 1000).toFixed(1), 's'); await b.close(); srv.close();
