// node render.cjs outdir worker workers : 60fps, 3 sotto-fotogrammi (180fps) fusi con tmix
const{chromium}=require('playwright'),{spawn}=require('child_process');(async()=>{const[,,d,w,n]=process.argv;
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.log(e.message);process.exit(1)});await p.goto('file://'+__dirname+'/index.html');
const T=Math.round(await p.evaluate(()=>DUR)*60),a=Math.floor(T*w/n),z=Math.floor(T*(+w+1)/n);
const f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r','180','-i','-','-vf',"tmix=frames=3,select='eq(mod(n,3),2)',setpts=N/60/TB",'-r','60','-c:v','libx264','-crf','6','-preset','ultrafast',`${d}/seg${w}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=a;i<z;i++)for(let s=0;s<3;s++){const x=await p.evaluate(([t])=>{seek(t,3,.75/180);return document.getElementById('c').toDataURL('image/jpeg',.96)},[i/60+s*.75/180]);
if(!f.stdin.write(Buffer.from(x.slice(23),'base64')))await new Promise(r=>f.stdin.once('drain',r))}
f.stdin.end();await new Promise(r=>f.on('close',r));await b.close();console.log(w,z-a)})()
