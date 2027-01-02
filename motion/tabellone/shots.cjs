// node shots.cjs outdir t1 t2 ...  (fotogrammi di controllo)
const{chromium}=require('playwright'),fs=require('fs');(async()=>{const[,,d,...ts]=process.argv;fs.mkdirSync(d,{recursive:true});const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');
for(const t of ts){const s=await p.evaluate(t=>{seek(+t);return document.getElementById('c').toDataURL('image/jpeg',.85)},t);fs.writeFileSync(`${d}/${(+t).toFixed(2).padStart(5,'0')}.jpg`,Buffer.from(s.split(',')[1],'base64'))}await b.close()})()
