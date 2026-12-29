// UNA SOLA BANDIERA — motore. Tutto è funzione pura di t.
const W=1920,H=1080,CX=960,CY=540;
const B='#1B35E8',P='#FFBFD5',R='#D9401A',K='#0B0A10',N='#FFF6EA'; // cobalto, rosa cipria, ruggine, nero, crema
const BEAT=60/92.1,PH=.06,DUR=34*BEAT,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,OM=TAU/DUR;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,u)=>a+(b-a)*u;
const xo=(t,a,d)=>{const u=cl((t-a)/d);return u>=1?1:(1-Math.pow(2,-10*u))/(1-Math.pow(2,-10))};
const xi=(t,a,d)=>{const u=cl((t-a)/d);return (Math.pow(2,10*u)-1)/1023};
const io=(t,a,d)=>{const u=cl((t-a)/d);return u<.5?8*u**4:1-Math.pow(-2*u+2,4)/2};
const sp=(t,a,w=22)=>{const u=Math.max(0,t-a)*w;return 1-(1+u)*Math.exp(-u)};
const bi=t=>Math.floor((t-PH)/BEAT+1e-6),bp=t=>(t-PH)/BEAT-bi(t),pulse=t=>Math.exp(-bp(t)*4.5);
const h2=t=>{const x=(t-PH)/BEAT*2,f=x-Math.floor(x);return Math.exp(-f*3)};
const stp=(t,k=12,d=BEAT)=>{const x=(t-PH)/d,f=Math.floor(x+1e-6);return f+1-Math.exp(-(x-f)*d*k)};
const hash=i=>{const s=sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let c;
// ---------- lettere da striscione
const m3=(m,a)=>a<=1?lerp(m[0],m[1],a):lerp(m[1],m[2],a-1),TR=.02,SPC=.24;
const nat=(s,a)=>{let w=-TR;for(const ch of s)w+=ch===' '?SPC:m3(GL[ch].a,a)+TR;return w};
function word(s,x,y,w,h,o={}){
  const ac=/[ÀÙ]/.test(s)?.2*h:0;y+=ac;h-=ac;let a,xs=1,hh=h;const r=w/h,n0=nat(s,0),n2=nat(s,2),mn=o.mn??.8,mx=o.mx??1.25;
  if(r<n0){a=0;xs=r/n0;if(xs<mn){xs=mn;hh=w/(n0*mn)}}else if(r>n2){a=2;xs=Math.min(mx,r/n2)}else{let l=0,u=2;for(let i=0;i<15;i++){a=(l+u)/2;nat(s,a)<r?l=a:u=a}}
  const tw=nat(s,a)*hh*xs,ox=x+(w-tw)*(o.al??0),by=y+h/2+hh/2,out=[],j=Math.min(1,Math.floor(a)),f=a-j;let p=0;
  for(let i=0;i<s.length;i++){if(s[i]===' '){p+=SPC;continue}const g=GL[s[i]],adv=m3(g.a,a),cs=[];
    for(let q=0;q<g.c[0].length;q++){const A=g.c[j][q],D=g.c[j+1][q],pt=[];for(let k=0;k<A.length;k+=2)pt.push(ox+(p+lerp(A[k],D[k],f))*hh*xs,by+lerp(A[k+1],D[k+1],f)*hh);cs.push(pt)}
    out.push({i,u:(i+.5)/s.length,x:ox+(p+adv/2)*hh*xs,y:by-hh/2,w:adv*hh*xs,h:hh,by,cs});p+=adv+TR}
  out.x0=ox;out.x1=ox+tw;out.h=hh;out.cy=by-hh/2;return out}
const tr=(l,fn)=>{c.beginPath();for(const p of l.cs){for(let k=0;k<p.length;k+=2){let X=p[k],Y=p[k+1];if(fn)[X,Y]=fn(X,Y,l);k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}};
// a ogni battito un'onda passa dentro la parola
function type(ls,col,t,fn){const w=-.2+1.5*bp(t);c.fillStyle=col;for(const l of ls){const z=.075*ls.h*Math.exp(-(((l.u-w)/.16)**2));tr(l,(X,Y)=>{const q=[X,Y+(Y-l.by)*z/ls.h];return fn?fn(q[0],q[1],l):q});c.fill()}}
// entrate: slam rise slide flap tilt ; out = uscita
function T(t,s,t0,x,y,w,h,col,a='slam',o={}){
  t0-=.05;if(t<=t0||(o.out&&t>=o.out+.03))return;const d=o.d??.24,p=xo(t,t0,d),ls=word(s,x,y,w,h,o),cy=ls.cy,hh=ls.h,mx=(ls.x0+ls.x1)/2,n=s.length,q=o.out?xi(t,o.out-.06,.09):0;
  const e=l=>xo(t,t0+l.i/n*.07,d-.05);c.save();if(q>0){c.translate(0,ls[0].by);c.scale(1,1-q);c.translate(0,-ls[0].by)}
  if(a==='slam'){const z=1+.8*(1-p);c.translate(mx,cy);c.scale(z,z);c.translate(-mx,-cy);type(ls,col,t)}
  else if(a==='rise'){c.beginPath();c.rect(-W,cy-hh*.62-hh*.25,3*W,hh*1.4);c.clip();type(ls,col,t,(X,Y,l)=>[X,Y+(1-e(l))*hh*1.2])}
  else if(a==='slide'){const g=o.dir??1;type(ls,col,t,(X,Y,l)=>[X+g*(1-e(l))*(W*.7)+g*(cy-Y)*(1-e(l))*.8,Y])}
  else if(a==='flap'){type(ls,col,t,(X,Y,l)=>{const k=e(l);return[l.x+(X-l.x)*cos((1-k)*Math.PI*.5+0),Y+(X-l.x)*.5*(1-k)]})}
  else if(a==='tilt'){c.translate(ls.x0,ls[0].by);c.rotate((1-p)*(o.r??-.5));c.translate(-ls.x0,-ls[0].by);type(ls,col,t)}
  c.restore()}
// ---------- forme
const fill=col=>{c.fillStyle=col;c.fillRect(-W,-H,3*W,3*H)};
const disc=(x,y,r,col)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()};
const rr=(x,y,w,h,r,col)=>{if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));c.fillStyle=col;c.fill()};
const poly=(p,col)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(col){c.fillStyle=col;c.fill()}};
const line=(p,w,col,cap='round')=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap=cap;c.lineJoin=cap==='round'?'round':'miter';c.stroke()};
const at=(x,y,s,r,g)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);g();c.restore()};
// bandierina: asta a sinistra, tessuto con pieghe piatte
function flag(x,y,w,h,t,col,o={}){const k=o.ph??0,sg=o.dir??1,am=h*.10*(o.am??1),v=(u,j=0)=>am*Math.pow(u,.7)*sin(u*7-t*OM*36+k+j),X=u=>x+sg*w*(u-.03*sin(u*7-t*OM*36+k+1)*u);
  if(o.pole!==0)rr(x-w*.035,y-h*.12,w*.06,o.pole??h*2,w*.03,o.pc??K);
  const n=26;c.beginPath();for(let i=0;i<=n;i++)c[i?'lineTo':'moveTo'](X(i/n),y+v(i/n));for(let i=n;i>=0;i--)c.lineTo(X(i/n),y+h+v(i/n,-.35));c.closePath();c.fillStyle=col;c.fill();
  if(o.st){const m=j=>{c.beginPath();for(let i=0;i<=n;i++)c[i?'lineTo':'moveTo'](X(i/n),y+h*j+v(i/n));for(let i=n;i>=0;i--)c.lineTo(X(i/n),y+h*(j+.34)+v(i/n,-.2));c.closePath();c.fillStyle=o.st;c.fill()};m(.33)}
  c.save();c.globalAlpha*=.16;c.fillStyle=K;for(let b=-1;b<3;b++){const a0=((t*OM*36-k-1)/7+b*TAU/7)%(TAU/7*3);const u0=cl(a0),u1=cl(a0+.2);if(u1>u0){c.beginPath();for(let i=0;i<=6;i++){const u=lerp(u0,u1,i/6);c[i?'lineTo':'moveTo'](X(u),y+v(u))}for(let i=6;i>=0;i--){const u=lerp(u0,u1,i/6);c.lineTo(X(u),y+h+v(u,-.35))}c.closePath();c.fill()}}c.restore()}
// ---------- il telo: ogni scena è stampata su stoffa e sventola
const mk=()=>{const e=document.createElement('canvas');e.width=W;e.height=H;return e},SA=mk(),SB=mk(),ST=8;
const wv=(x,t)=>sin(x*.0046-t*OM*21)*.7+sin(x*.0085-t*OM*34+1.3)*.3;
const amp=t=>11+13*pulse(t);
// my(x)=[x dest, spostamento y, visibile, altezza]
function cloth(src,t,f){const a=amp(t);for(let x=0;x<W;x+=ST){let X=x,w=ST+1,y=a*wv(x,t);if(f){const q=f(x);if(!q)continue;X=q[0];w=q[2]??w;y+=q[1]}c.drawImage(src,x,0,ST,H,X,y-26,w,H+52)}}
function folds(t,k=1,clip){c.save();if(clip){c.beginPath();clip();c.clip()}c.fillStyle=K;c.globalAlpha*=.085*k;const L=TAU/.0046;for(let i=-1;i<3;i++){const x0=((t*OM*21/.0046)%L)+i*L-200;for(const[o,w]of[[0,300],[90,120],[620,150]]){c.beginPath();for(let j=0;j<=12;j++){const y=-30+j*95;c.lineTo(x0+o+y*.22+26*sin(y*.006+o),y)}for(let j=12;j>=0;j--){const y=-30+j*95;c.lineTo(x0+o+w+y*.22+40*sin(y*.005+o+1),y)}c.fill()}}c.restore()}
