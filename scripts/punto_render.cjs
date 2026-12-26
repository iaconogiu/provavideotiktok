// still:  node punto_render.cjs still film.html dir t1 t2 ...
// video:  node punto_render.cjs video film.html out.mp4 audio.wav [processi]
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const [,,mode,html,out,...rest]=process.argv, url='file://'+path.resolve(html)+'#render';
const BT=['-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709'];
const open=async()=>{const b=await chromium.launch({args:['--disable-gpu-vsync']});const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.error('ERRORE',e.message);process.exitCode=1});await p.goto(url);return[b,p]};
const shot=(p,t,sh,n)=>p.evaluate(([t,sh,n])=>{seek(t,sh,n);return new Promise(r=>cv.toBlob(async b=>{const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));r(btoa(s))},'image/jpeg',1))},[t,sh,n]).then(s=>Buffer.from(s,'base64'));
(async()=>{
  if(mode==='still'){fs.mkdirSync(out,{recursive:true});const[b,p]=await open();for(const t of rest)fs.writeFileSync(`${out}/t${(+t).toFixed(2).padStart(5,'0')}.jpg`,await shot(p,+t,0,1));await b.close();return}
  const W=+(rest[1]||4),FPS=60,SUB=3,N=Math.round(19.35*FPS),parts=[];
  await Promise.all([...Array(W)].map(async(_,w)=>{
    const a=Math.round(N*w/W),z=Math.round(N*(w+1)/W),f=`${out}.${w}.mkv`;parts[w]=f;const[b,p]=await open();
    const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',String(FPS*SUB),'-i','-','-vf',`tmix=frames=${SUB},select=eq(mod(n\\,${SUB})\\,${SUB-1}),setpts=N/${FPS}/TB,scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv444p`,'-r',String(FPS),'-c:v','libx264','-preset','ultrafast','-crf','6',...BT,'-threads','1',f],{stdio:['pipe','inherit','inherit']});
    const done=new Promise((r,j)=>ff.on('close',c=>c?j(Error('ffmpeg '+c)):r()));
    for(let i=a;i<z;i++)for(let s=0;s<SUB;s++){const j=await shot(p,(i+s/SUB)/FPS,1/FPS/SUB,4);if(!ff.stdin.write(j))await new Promise(r=>ff.stdin.once('drain',r))}
    ff.stdin.end();await done;await b.close();console.log('parte',w,'ok')}));
  fs.writeFileSync(out+'.txt',parts.map(f=>`file '${path.resolve(f)}'`).join('\n'));
  execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',out+'.txt','-i',rest[0],'-map','0:v','-map','1:a','-pix_fmt','yuv420p',...BT,'-r','60','-c:v','libx264','-crf','15','-preset','medium','-c:a','aac','-b:a','256k','-movflags','+faststart','-frames:v',String(N),out],{stdio:'inherit'});
  for(const f of[...parts,out+'.txt'])fs.unlinkSync(f)})();
