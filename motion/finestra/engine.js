// UNA SOLA FINESTRA — motore. Tutto è funzione pura di t.
const W=1920,H=1080,CX=960,CY=540;
const D='#0F4A3C',O='#FF8A3D',L='#93A9FF',K='#0B0D0C',N='#FFF6E8'; // verde bottiglia, mandarino, pervinca, nero, crema
const BEAT=60/105,PH=.12,DUR=79*BEAT,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,OM=TAU/DUR;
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
// ---------- lettere: Mona Sans, larghezza variabile
const m3=(m,a)=>a<=1?lerp(m[0],m[1],a):lerp(m[1],m[2],a-1),TR=-.005,SPC=.27;
const nat=(s,a)=>{let w=-TR;for(const ch of s)w+=ch===' '?SPC:m3(GL[ch].a,a)+TR;return w};
function word(s,x,y,w,h,o={}){
  const ac=/[ÀÈÉÌÒÙ]/.test(s)?.2*h:0;y+=ac;h-=ac;let a,xs=1,hh=h;const r=w/h,n0=nat(s,0),n2=nat(s,2),mn=o.mn??.74,mx=o.mx??1.12;
  if(r<n0){a=0;xs=r/n0;if(xs<mn){xs=mn;hh=w/(n0*mn)}}else if(r>n2){a=2;xs=Math.min(mx,r/n2)}else{let l=0,u=2;for(let i=0;i<15;i++){a=(l+u)/2;nat(s,a)<r?l=a:u=a}}
  const tw=nat(s,a)*hh*xs,ox=x+(w-tw)*(o.al??0),by=y+h/2+hh/2,out=[],j=Math.min(1,Math.floor(a)),f=a-j;let p=0;
  for(let i=0;i<s.length;i++){if(s[i]===' '){p+=SPC;continue}const g=GL[s[i]],adv=m3(g.a,a),cs=[];
    for(let q=0;q<g.c[0].length;q++){const A=g.c[j][q],D=g.c[j+1][q],pt=[];for(let k=0;k<A.length;k+=2)pt.push(ox+(p+lerp(A[k],D[k],f))*hh*xs,by+lerp(A[k+1],D[k+1],f)*hh);cs.push(pt)}
    out.push({i,u:(i+.5)/s.length,x:ox+(p+adv/2)*hh*xs,y:by-hh/2,w:adv*hh*xs,h:hh,by,cs});p+=adv+TR}
  out.x0=ox;out.x1=ox+tw;out.h=hh;out.cy=by-hh/2;return out}
const tr=(l,fn)=>{c.beginPath();for(const p of l.cs){for(let k=0;k<p.length;k+=2){let X=p[k],Y=p[k+1];if(fn)[X,Y]=fn(X,Y,l);k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}};
// a ogni battito un'onda passa dentro la parola
function type(ls,col,t,fn){const w=-.2+1.5*bp(t);c.fillStyle=col;for(const l of ls){const z=.075*l.h*Math.exp(-(((l.u-w)/.16)**2));tr(l,(X,Y)=>{const q=[X,Y+(Y-l.by)*z/l.h];return fn?fn(q[0],q[1],l):q});c.fill()}}
// entrate: rise slide wide lit drop turn
function T(t,s,t0,x,y,w,h,col,a='rise',o={}){
  t0-=.06;if(t<=t0||(o.out&&t>=o.out+.02))return;const d=o.d??.22,p=xo(t,t0,d),W1=a==='wide'?lerp(.45,1,p):1,ls=word(s,x,y,w*W1,h,o),hh=ls.h,n=s.length,q=Math.max(o.gone??0,o.out?xi(t,o.out-.07,.09):0);
  const e=l=>xo(t,t0+l.i/n*.07,d-.06);c.save();if(q>0){c.translate(0,ls[0].by-hh);c.scale(1,Math.max(.001,1-q));c.translate(0,hh-ls[0].by)}
  if(a==='rise'){c.beginPath();c.rect(-W,ls.cy-hh*.85,3*W,hh*1.45);c.clip();type(ls,col,t,(X,Y,l)=>[X,Y+(1-e(l))*hh*1.2])}
  else if(a==='drop')type(ls,col,t,(X,Y,l)=>[X,Y-(1-e(l))*(ls.cy+hh)]);
  else if(a==='slide'){const g=o.dir??1;type(ls,col,t,(X,Y,l)=>[X+g*(1-e(l))*W*.6+g*(ls.cy-Y)*(1-e(l))*.8,Y])}
  else if(a==='turn')type(ls,col,t,(X,Y,l)=>{const k=e(l);return[l.x+(X-l.x)*k,Y+(X-l.x)*.4*(1-k)]});
  else if(a==='lit'){for(const l of ls){const k=xo(t,t0+hash(l.i*3+n)*.1,.12);if(k<=0)continue;if(k<1){c.fillStyle=o.box??O;c.fillRect(l.x-l.w/2,ls.cy-hh*.56,l.w*k,hh*1.12)}}type(ls.filter(l=>t>t0+hash(l.i*3+n)*.1+.05),col,t)}
  else type(ls,col,t);
  c.restore()}
// blocco di testo: pagine di righe [testo, istante, colore, entrata]; ogni pagina lascia il posto alla successiva
const AN=['rise','slide','wide','drop','lit','turn'];
function B(t,x,y,w,h,pages,o={}){for(let i=0;i<pages.length;i++){const g=pages[i],nx=pages[i+1],end=nx?nx[0][1]-.06:0;if(t<g[0][1]-.06||(end&&t>end+.02))continue;const G=26,rh=(h-G*(g.length-1))/g.length;
  g.forEach((r,j)=>T(t,r[0],r[1],x,y+j*(rh+G),w,rh,r[2],r[3]??AN[(i*2+j)%6],{...o,gone:GONE,out:end||0}))}}
let GONE=0;
// ---------- forme
const fill=col=>{c.fillStyle=col;c.fillRect(-W,-H,3*W,3*H)};
const disc=(x,y,r,col)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()};
const rr=(x,y,w,h,r,col)=>{if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));c.fillStyle=col;c.fill()};
const poly=(p,col)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(col){c.fillStyle=col;c.fill()}};
const line=(p,w,col,cap='round')=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap=cap;c.lineJoin=cap==='round'?'round':'miter';c.stroke()};
const at=(x,y,s,r,g)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);g();c.restore()};
const rot=(x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);c.translate(-x,-y);f();c.restore()};
const bust=(x,y,s,col)=>at(x,y,s,0,()=>{disc(0,-170,120,col);c.beginPath();c.moveTo(-230,250);c.bezierCurveTo(-230,20,-150,-20,0,-20);c.bezierCurveTo(150,-20,230,20,230,250);c.closePath();c.fillStyle=col;c.fill()});
const clipR=(x,y,w,h,r,f)=>{c.save();c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.clip();f();c.restore()};
const arc=(x,y,r,a,b,w,col)=>{c.beginPath();c.arc(x,y,Math.max(0,r),a,b);c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.stroke()};
