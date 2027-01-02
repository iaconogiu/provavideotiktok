const hit=(t,k=1)=>Math.exp(-bp(t)*4.5)*Math.min(1,bp(t)*10)*k;
// ---------- il manifesto: 24 riquadri su una griglia 6x6; z=2 occupa quattro caselle, r=1 è capovolto
const TC={[N]:[K,R],[K]:[N,M],[M]:[K,N],[R]:[N,K],[T0]:[N,'#C9AECB']},BG={[N]:'#E4DED3',[K]:'#202026',[M]:'#93799A',[R]:'#983F34',[T0]:'#264A4E'};
const S=[];const p=(x,y,z,bg,pages,o={})=>S.push({x,y,z,bg,pages,...o});
const w=(...a)=>{const o=[];for(const q of a)o.push(q);return o};
p(0,0,1,N,[[w(['SONO',.34],['UN',.54]),w(['FALLITO',.72,'fall'])]]);
p(1,0,1,T0,[[w(['COL',1.1]),w(['SUCCESSO',1.27])],[w(['IN',1.67]),w(['TASCA',1.88])]]);
p(2,0,1,R,[[w(['UN',2.3],['ALTRO',2.4]),w(['TALENTO',2.54])]]);
p(3,0,1,K,[[w(['CHE',2.96]),w(['BRUCIA',3.13,'burn'])]]);
p(4,0,1,M,[[w(['OGGI',3.4],['IN',3.6]),w(['PIAZZA',3.74])]]);
p(5,0,1,N,[[w(['COME',4.24],['LE',4.4]),w(['CANNE',4.66,'smoke'])]]);
p(5,1,1,R,[[w(['COME',5.18],['LA',5.32]),w(['COCA',5.6])]],{r:1});
p(4,1,1,T0,[[w(['COME',6.12],['LA',6.3]),w(['ROBA',6.5])]]);
p(2,1,2,K,[[w(['COME',6.86]),w(['CHI',7.04],['SI',7.2]),w(['AMMAZZA',7.4,'still'])]]);
p(1,1,1,M,[[w(['NON',8.04],['HO',8.23]),w(['FUTURO',8.44,'void'])]]);
p(0,1,1,T0,[[w(['SOLO',9.0],['SE',9.26]),w(['FUMO',9.58,'smoke'])]]);
p(0,2,2,R,[[w(['SONO',10.04])],[w(['QUALCUNO',10.24,'echo'])]]);
p(2,3,1,N,[[w(['SOLO',11.0],['SE',11.2]),w(['STUDIO',11.5,'type'])]]);
p(3,3,1,T0,[[w(['QUANTI',11.9,'echo'])],[w(['TI',12.18]),w(['GIURO',12.5])]],{r:1});
p(4,3,1,M,[[w(['QUANTI',12.86]),w(['TI',13.1])],[w(['AIUTO',13.25,'echo'])]]);
p(4,2,1,N,[[w(['DETTI',13.72]),w(['PER',14.08])],[w(['LORO',14.38,'echo'])]]);
p(5,2,1,K,[[w(['SOLO',14.8],['PER',14.98]),w(['LORO',15.26])]]);
p(0,4,2,K,[[w(['E',15.66],['NON',15.76],['HO',15.86]),w(['FUTURO',16.02,'void'])]]);
p(2,4,1,M,[[w(['SOLO',16.6],['SE',16.86]),w(['FUMO',17.18,'smoke'])]]);
p(2,5,1,T0,[[w(['SONO',17.68])],[w(['QUALCUNO',17.82,'echo'])]],{r:1});
p(3,5,1,N,[[w(['SOLO',18.54],['SE',18.74]),w(['STUDIO',19.06,'type'])]]);
p(3,4,1,R,[[w(['QUANTI',19.48,'echo'])],[w(['TI',19.76]),w(['GIURO',20.04])]]);
p(4,4,2,T0,[[w(['FINITI',20.4]),w(['IN',20.84],['FUMO',21.1,'smoke'])]]);
p(5,3,1,R,[[w(['QUANTI',21.38],['TI',21.66]),w(['AIUTO',21.78])]]);
S.forEach((s,i)=>{s.i=i;s.t0=s.pages[0][0][0][1];s.cx=(s.x+s.z/2)*W;s.cy=(s.y+s.z/2)*H;s.a=s.r?Math.PI:0;s.w=s.pages.flat(2);s.say=s.w.map(q=>q[0]).join(' ')});
const OUT=22.12,FL=[3.13,10.24,17.82];
// ---------- lettere: contorni suddivisi, così si possono piegare
const warp=(l,fn)=>{c.beginPath();const st=l.h*.07;for(const q of l.cs){const n=q.length;let a=q[n-2],b=q[n-1],f=1;for(let k=0;k<n;k+=2){const x=q[k],y=q[k+1],m=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/st));for(let j=1;j<=m;j++){const P=fn(lerp(a,x,j/m),lerp(b,y,j/m));f?(c.moveTo(P[0],P[1]),f=0):c.lineTo(P[0],P[1])}a=x;b=y}c.closePath()}};
const EN=['slam','side','up','open'];
function word1(t,q,ls,col,en,now,full,bg){const s=q[0],t0=q[1]-.06,fx=q[2];if(!full&&t<=t0)return;const h=ls.h,mx=(ls.x0+ls.x1)/2,n=s.length,k=full?1:xo(t,t0,.2),el=l=>full?1:xo(t,t0+l.i/n*.08,.17),d=full?9:t-t0,bt=now&&d>.2?hit(t):0;
  if(fx==='echo'){ // la parola si moltiplica sopra e sotto, a tempo
    const g=h*1.16;c.lineWidth=h*.03;c.lineJoin='round';for(let j=1;j<5;j++)for(const e of[-1,1]){const u=full?1:xo(t,t0+.1+j*.09,.2);if(u<=0)continue;const dy=e*g*(j-1+u);c.strokeStyle=col;for(const l of ls){tr(l,(X,Y)=>[X+e*(1-u)*h,Y+dy]);c.stroke()}}}
  c.save();if(en==='up'&&d<.3&&!fx){c.beginPath();c.rect(-W,ls.cy-h*.56,4*W,h*1.1);c.clip()}
  c.fillStyle=col;for(const l of ls){const e=el(l);let f;
    if(fx==='fall'){const u=full?1:io(t,.8+l.i*.02,.16),ang=[0,0,.05,.12,.2,.34,.62][l.i]*u+(1-k)*.0,x0=l.x-l.w/2;f=(X,Y)=>{const z=1+.5*(1-k),x=mx+(X-mx)*z,y=ls.cy+(Y-ls.cy)*z,dx=x-x0,dy=y-l.by;return[x0+dx*cos(ang)-dy*sin(ang)+l.i*l.i*u*1.5,l.by+dx*sin(ang)+dy*cos(ang)+l.i*l.i*u*3.2]}}
    else if(fx==='smoke'){const A=h*.13*(full?1:cl(d*2.5));f=(X,Y)=>{const v=(l.by-Y)/h,y=Y+(1-e)*h*1.2;return[X+A*v*v*(sin(Y/h*5+bi(t)*0+t*TAU/DUR*24)+.6*sin(Y/h*9-t*TAU/DUR*36+l.i)),y-A*.5*v*v*(1+sin(X/h*4+t*TAU/DUR*28))]}}
    else if(fx==='burn'){const A=h*.8*(full?.8:cl((d-.05)*4));f=(X,Y)=>{const v=cl(((l.by-Y)/h-.5)*2),z=1+.4*(1-k);return[mx+(X-mx)*z+A*.12*v*sin(t*TAU/DUR*60+Y/h*8),Y-A*v*v*Math.pow(Math.abs(sin(X/h*7+t*TAU/DUR*22)*.6+sin(X/h*13-t*TAU/DUR*34)*.4),1.3)]}}
    else if(fx==='type'){if(!full&&t<t0+l.i*.035)continue;const u=full?1:xo(t,t0+l.i*.035,.1);f=(X,Y)=>[l.x+(X-l.x)*(1+.35*(1-u)),Y]}
    else if(fx==='still')f=(X,Y)=>[X,Y];
    else{const z=1+bt*(((l.i+bi(t))&1)?.05:0),B=(X,Y)=>[l.x+(X-l.x)*z,l.by+(Y-l.by)*z];
      if(en==='slam'||fx==='echo'||fx==='void')f=(X,Y)=>{[X,Y]=B(X,Y);const g=1+.6*(1-k);return[mx+(X-mx)*g,ls.cy+(Y-ls.cy)*g]};
      else if(en==='side')f=(X,Y)=>{[X,Y]=B(X,Y);return[X+(1-e)*h*1.6-(Y-l.by)*.7*(1-e),Y]};
      else if(en==='up')f=(X,Y)=>{[X,Y]=B(X,Y);return[X,Y+(1-e)*h*1.25]};
      else f=(X,Y)=>{[X,Y]=B(X,Y);const g=.25+.75*k;return[mx+(l.x-mx)*k+(X-l.x)*g,l.by+(Y-l.by)*k]}}
    warp(l,f);
    if(fx==='void'){const u=full?1:cl((d-.16)/.14);if(u<1){c.globalAlpha=1;c.fillStyle=col;c.fill();if(u>0){c.save();c.clip();c.fillStyle=bg;c.fillRect(l.x-l.w,l.by-h*1.1,l.w*2,h*1.2*u);c.restore()}}c.lineWidth=h*.035;c.lineJoin='round';c.strokeStyle=col;c.stroke()}else c.fill()}
  c.restore()}
// righe che riempiono il riquadro a proporzioni naturali
function lay(rows){const G=.17,ww=1740,hh=930;let hs=rows.map(r=>Math.min(ww/nat(r.map(q=>q[0]).join(' '),1),rows.length>1?560:900)*.995),f=()=>hs.reduce((a,v)=>a+v*(1+G),0)-hs[hs.length-1]*G;if(f()>hh){/* accorcia prima le righe più alte */for(let i=0;i<60&&f()>hh;i++){const m=Math.max(...hs);hs=hs.map(v=>v>m*.97?v*.96:v)}}const tot=f();let y=(H-tot)/2;return rows.map((r,j)=>{const h=hs[j],W1=nat(r.map(q=>q[0]).join(' '),1)*h;let x=(W-ww)/2+(ww-W1)*(j&1?1:0)*(W1<ww*.97?1:0);const o=r.map(q=>{const wd=nat(q[0],1)*h,l=word(q[0],x,y,wd,h,{mn:.9,mx:1.1});x+=wd+SPC*h;return[q,l]});y+=h*(1+G);return o})}
S.forEach(s=>{s.L=s.pages.map(lay)});
// testo di fondo: la frase scorre tono su tono
function rowsBg(s,t){if(!s.cv){const h=112,l=word(s.say,0,20,nat(s.say,1)*h,h,{mn:.9,mx:1.1}),o=document.createElement('canvas');s.u=Math.ceil(l.x1+70);o.width=s.u;o.height=160;const sv=c;c=o.getContext('2d');c.fillStyle=BG[s.bg];for(const q of l){tr(q);c.fill()}c=sv;s.cv=o}
  const n=Math.max(1,Math.round(170*DUR/s.u));for(let j=0;j<7;j++){const f=(((t/DUR*n+j*.37)%1)+1)%1,x=(j&1?-f:f-1)*s.u;for(let X=x;X<W;X+=s.u)if(X>-s.u)c.drawImage(s.cv,Math.round(X*4)/4,6+j*154)}}
function panel(s,t){c.save();c.translate(s.x*W,s.y*H);c.scale(s.z,s.z);if(s.r){c.translate(W,H);c.rotate(Math.PI)}c.beginPath();c.rect(-.5,-.5,W+1,H+1);c.clip();c.fillStyle=s.bg;c.fillRect(-1,-1,W+2,H+2);rowsBg(s,t);
  const full=t>OUT||(s.i?t<.5:t<.16),pg=s.pages,now=s.w.filter(q=>t>=q[1]-.06).length-1;let ix=0;
  pg.forEach((rw,i)=>{const nx=pg[i+1],o=nx?xi(t,nx[0][0][1]-.15,.09):0,last=i===pg.length-1;const hid=full?!last:(t<rw[0][0][1]-.07||o>=1);c.save();if(o>0&&!full)c.translate(0,-1150*o);if(!s.i&&full&&t<1)c.translate(0,-1150*xi(t,.02,.14));
    for(const r of s.L[i])for(const[q,ls]of r){if(!hid){const f2=full||t>s.end_+.4,cu=ix===now&&!f2;word1(t,q,ls,TC[s.bg][(q===s.w[s.w.length-1]||cu)?1:0],EN[(s.i+ix)%4],cu,f2,s.bg)}ix++}c.restore()});c.restore()}
S.forEach((s,i)=>s.end_=i+1<S.length?S[i+1].t0:OUT);
// ---------- camera: corre da un riquadro all'altro, si allontana un po' nel tragitto
const ALL={x:3*W,y:3*H,z:Math.log(1/6),a:0};
const st=(s,t)=>({x:s.cx,y:s.cy,z:Math.log(1/s.z*(1+.045*cl((t-s.t0)/(s.end_-s.t0)))),a:s.a});
// parte solo dopo che l'ultima parola si è letta
const LD=k=>{const q=S[k-1].w;return cl(S[k].t0-q[q.length-1][1]-.18,.09,.27)};
function cam(t){const mix=(A,B,u,dip)=>{const d=dip*sin(Math.PI*u);return{x:lerp(A.x,B.x,u),y:lerp(A.y,B.y,u),z:lerp(A.z,B.z,u)-d,a:lerp(A.a,B.a,u)}};
  if(t<.4)return mix(ALL,st(S[0],t),io(t,0,.4),0);if(t>OUT)return mix(st(S[23],t),ALL,io(t,OUT,.42),0);
  let k=0;while(k+1<S.length&&t>=S[k+1].t0-LD(k+1))k++;if(!k)return st(S[0],t);const s=S[k],q=S[k-1],u=io(t,s.t0-LD(k),LD(k)+.07);return u>=1?st(s,t):mix(st(q,t),st(s,t),u,.22+.1*Math.hypot(s.cx-q.cx,s.cy-q.cy)/W)}
function draw(t){const m=cam(t),z=Math.exp(m.z);c.fillStyle=K;c.fillRect(0,0,W,H);c.save();c.translate(CX,CY);c.rotate(-m.a);c.scale(z,z);c.translate(-m.x,-m.y);const R0=Math.hypot(CX,CY)/z;const rot=Math.abs(sin(m.a))>.001;
  for(const s of S){const hx=s.z*CX+(rot?R0:CX/z),hy=s.z*CY+(rot?R0:CY/z);if(Math.abs(s.cx-m.x)<hx&&Math.abs(s.cy-m.y)<hy)panel(s,t)}c.restore();
  for(const q of FL){const u=t-q+.03;if(u>=0&&u<.05)fill(N)}}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
