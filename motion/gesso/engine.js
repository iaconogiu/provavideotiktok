// UN SOLO GESSO — motore. Tutto è funzione pura di t.
const W=1920,H=1080,CX=960,CY=540;
const S0='#26364A',Y='#FFD23F',L='#C6A0FF',K='#12141A',N='#FFFCF2'; // ardesia, giallo, lilla, nero, bianco gesso
const BEAT=60/143.25,PH=.042,DUR=113*BEAT,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,OM=TAU/DUR;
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
// ---------- lettere: Shantell Sans, larghezza variabile
const m3=(m,a)=>a<=1?lerp(m[0],m[1],a):lerp(m[1],m[2],a-1),TR=.015,SPC=.26;
const nat=(s,a)=>{let w=-TR;for(const ch of s)w+=ch===' '?SPC:m3(GL[ch].a,a)+TR;return w};
function word(s,x,y,w,h,o={}){
  const ac=/[ÀÈÉÌÒÙ]/.test(s)?.2*h:0;y+=ac;h-=ac;let a,xs=1,hh=h;const r=w/h,n0=nat(s,0),n2=nat(s,2),mn=o.mn??.62,mx=o.mx??1.12;
  if(r<n0){a=0;xs=r/n0;if(xs<mn){xs=mn;hh=w/(n0*mn)}}else if(r>n2){a=2;xs=Math.min(mx,r/n2)}else{let l=0,u=2;for(let i=0;i<15;i++){a=(l+u)/2;nat(s,a)<r?l=a:u=a}}
  const tw=nat(s,a)*hh*xs,ox=x+(w-tw)*(o.al??0),by=y+h/2+hh/2,out=[],j=Math.min(1,Math.floor(a)),f=a-j;let p=0;
  for(let i=0;i<s.length;i++){if(s[i]===' '){p+=SPC;continue}const g=GL[s[i]],adv=m3(g.a,a),cs=[];
    for(let q=0;q<g.c[0].length;q++){const A=g.c[j][q],D=g.c[j+1][q],pt=[];for(let k=0;k<A.length;k+=2)pt.push(ox+(p+lerp(A[k],D[k],f))*hh*xs,by+lerp(A[k+1],D[k+1],f)*hh);cs.push(pt)}
    out.push({i,u:(i+.5)/s.length,x:ox+(p+adv/2)*hh*xs,y:by-hh/2,w:adv*hh*xs,h:hh,by,cs});p+=adv+TR}
  out.x0=ox;out.x1=ox+tw;out.h=hh;out.cy=by-hh/2;return out}
const tr=(l,fn)=>{c.beginPath();for(const p of l.cs){for(let k=0;k<p.length;k+=2){let X=p[k],Y=p[k+1];if(fn)[X,Y]=fn(X,Y,l);k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}};
// tratto a mano: il bordo trema 10 volte al secondo; al battito le lettere si gonfiano a onda
let BO=0;const jit=(i,a)=>(hash(i*1.7+BO*13.1)-.5)*2*a;
function type(ls,col,t,fn){BO=Math.floor(t*10+1e-6)%7;c.fillStyle=col;for(const l of ls){const p=bp(t)-l.u*.35,z=1+.07*(p>0?Math.exp(-p*4)*Math.min(1,p*9):0),a=l.h*.006;let i=l.i*90;tr(l,(X,Y)=>{i++;const x=l.x+(X-l.x)*z+jit(i,a),y=l.by+(Y-l.by)*z+jit(i+37,a);return fn?fn(x,y,l):[x,y]});c.fill()}}
// entrate: write (scritta) grow alt lean
function T(t,s,t0,x,y,w,h,col,a='write',o={}){
  t0-=.06;if(t<=t0||(o.out&&t>=o.out+.02))return;const d=o.d??.22,ls=word(s,x,y,w,h,o),hh=ls.h,n=s.length,q=o.out?xi(t,o.out-.07,.09):0;
  const e=l=>xo(t,t0+l.i/n*.07,d-.06);c.save();if(q>0){c.beginPath();c.rect(ls.x0-60+(ls.x1-ls.x0+120)*q,-H,3*W,3*H);c.clip()}
  if(a==='write'){const k=cl((t-t0)/.17),X=ls.x0-10+(ls.x1-ls.x0+20)*k;c.save();if(k<1){c.beginPath();c.moveTo(-W,-H);c.lineTo(X+hh*.15,-H);c.lineTo(X+hh*.15,ls.cy-hh*.75);c.lineTo(X-hh*.15,ls.cy+hh*.6);c.lineTo(X-hh*.15,3*H);c.lineTo(-W,3*H);c.clip()}type(ls,col,t);c.restore();if(k<1)stick(X,ls.cy+hh*.4*sin(k*40),1.3)}
  else if(a==='grow')type(ls,col,t,(X,Y,l)=>{const k=e(l);return[l.x+(X-l.x)*k,l.y+(Y-l.y)*k]});
  else if(a==='alt'){c.beginPath();c.rect(-W,ls.cy-hh*(/[ÀÈÉÌÒÙ]/.test(s)?.82:.62),3*W,hh*1.28+(/[ÀÈÉÌÒÙ]/.test(s)?.2*hh:0));c.clip();type(ls,col,t,(X,Y,l)=>[X,Y+(l.i&1?-1:1)*(1-e(l))*hh*1.4])}
  else if(a==='lean')type(ls,col,t,(X,Y,l)=>{const k=1-e(l);return[X+(l.by-Y)*k*.9,l.by-(l.by-Y)*(1-.6*k)]});
  else type(ls,col,t);
  c.restore()}
const AN=['write','grow','alt','lean'];const TC={[S0]:[N,Y,L],[Y]:[K,S0,K],[L]:[K,S0,K],[N]:[K,S0,K]};
function B(t,bg,x,y,w,h,pages,k0=0){for(let i=0;i<pages.length;i++){const g=pages[i],nx=pages[i+1],end=nx?nx[0][1]-.06:0;if(t<g[0][1]-.06||(end&&t>end+.02))continue;const G=26,rh=(h-G*(g.length-1))/g.length;
  g.forEach((r,j)=>T(t,r[0],r[1],x,y+j*(rh+G),w,rh,r[2]??TC[bg][(j+i)%3],r[3]??AN[(i*2+j+k0)%4],{out:end||0}))}}
// ---------- forme
const fill=col=>{c.fillStyle=col;c.fillRect(-W,-H,3*W,3*H)};
const disc=(x,y,r,col)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()};
const rr=(x,y,w,h,r,col)=>{if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));c.fillStyle=col;c.fill()};
const poly=(p,col)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(col){c.fillStyle=col;c.fill()}};
const line=(p,w,col,cap='round')=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap=cap;c.lineJoin=cap==='round'?'round':'miter';c.stroke()};
const at=(x,y,s,r,g)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);g();c.restore()};
const ell=(x,y,a,b,r,col)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fillStyle=col;c.fill()};
// ---------- il gesso
let INK=N;
const stick=(x,y,s=1,r=.7)=>at(x,y,s,r,()=>{rr(-15,-118,30,120,8,K);rr(-11,-114,22,112,6,N);rr(-11,-114,22,50,6,L)});
const cir=(x,y,r,ry=r,a=0,b=TAU,n=36)=>{const p=[];for(let i=0;i<=n;i++){const q=a+(b-a)*i/n;p.push([x+r*cos(q),y+ry*sin(q)])}return p};
const box4=(x,y,w,h)=>{const p=[],n=5;for(const[a,b,d,e]of[[x,y,x+w,y],[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y]])for(let i=0;i<n;i++)p.push([lerp(a,d,i/n),lerp(b,e,i/n)]);p.push([x,y]);return p};
// curva morbida per punti
const cr=(P,cl0=false,m=8)=>{const o=[],n=P.length,g=i=>cl0?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];for(let i=0;i<(cl0?n:n-1);i++){const[a,b,d,e]=[g(i-1),g(i),g(i+1),g(i+2)];for(let j=0;j<m;j++){const u=j/m,v=u*u,w=v*u;o.push([0,1].map(k=>.5*(2*b[k]+(d[k]-a[k])*u+(2*a[k]-5*b[k]+4*d[k]-e[k])*v+(3*b[k]-a[k]-3*d[k]+e[k])*w)))}}o.push(cl0?P[0]:P[n-1]);return o};
// linea disegnata: p avanzamento, tip mostra il gessetto
function ln(P,w=14,col=INK,p=1,tip=0){if(p<=0||P.length<2)return;let i0=(P.length*31+Math.round(P[0][0]))%997;const n=(P.length-1)*Math.min(1,p),k=Math.floor(n),a=2.2;c.beginPath();let x,y;for(let i=0;i<=k;i++){x=P[i][0]+jit(i0+i,a);y=P[i][1]+jit(i0+i+51,a);i?c.lineTo(x,y):c.moveTo(x,y)}if(k<P.length-1){x=lerp(P[k][0],P[k+1][0],n-k);y=lerp(P[k][1],P[k+1][1],n-k);c.lineTo(x,y)}c.lineWidth=w;c.lineCap=c.lineJoin='round';c.strokeStyle=col;c.stroke();if(tip&&p<1)stick(x,y,1.2)}
// campitura a scarabocchio dentro una forma
function scr(P,col,p=1,g=20,an=-.7){if(p<=0)return;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}const X=(x0+x1)/2,Yc=(y0+y1)/2,R1=Math.hypot(x1-x0,y1-y0)/2+g;c.save();c.beginPath();P.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.clip();c.translate(X,Yc);c.rotate(an);c.beginPath();const n=Math.ceil(2*R1/g),m=n*Math.min(1,p);for(let i=0;i<=m;i++){const yy=-R1+i*g,s=i&1?1:-1;c.lineTo(s*R1+jit(i,8),yy+jit(i+9,4))}c.lineWidth=g*1.22;c.lineJoin='round';c.strokeStyle=col;c.stroke();c.restore()}
const sh=(P,col,w=14,p=1,g=20,an=-.7)=>{if(p<=0)return;scr(P,col,cl(p*1.6-.6),g,an);ln(P,w,INK,cl(p*1.6))};
// ragazzo: testa, ciuffo, felpa. m umore
function kid(x,y,s,o={}){at(x,y,s,o.r??0,()=>{const m=o.m??'flat',hc=o.hair??K,bc=o.col??L;
  if(o.body!==0){sh(cr([[-60,96],[-130,150],[-150,330],[150,330],[130,150],[60,96]],true),bc,13,1,22);ln([[-24,130],[-26,190]],9);ln([[24,130],[26,190]],9)}
  sh(cir(0,0,104),o.skin??N,13,1,26,.3);
  scr(cr([[-104,-10],[-110,-90],[-40,-140],[50,-138],[112,-80],[104,-14],[60,-62],[0,-50],[-54,-66]],true),hc,1,18,.2);
  const e=o.look??0,I=K,q=INK;INK=K;for(const g of[-1,1]){if(m==='zz')ln(cir(g*42,2,18,12,.2,Math.PI-.2,8),9,I);else if(m==='x'){ln([[g*42-13,-12],[g*42+13,14]],9,I);ln([[g*42+13,-12],[g*42-13,14]],9,I)}else disc(g*42+e*10,4,12,I)}
  if(m==='smile')ln(cir(0,26,38,30,.2,Math.PI-.2,10),10,I);else if(m==='sad')ln(cir(0,72,32,24,Math.PI+.3,TAU-.3,10),10,I);else if(m==='o')ln(cir(0,52,15,18,0,TAU,12),9,I);else ln([[-24,52],[0,50],[24,52]],10,I);INK=q})}
const star=(x,y,r,a=0)=>{const p=[];for(let i=0;i<=10;i++){const q=a+i*TAU/10-TAU/4,k=i&1?r*.46:r;p.push([x+k*cos(q),y+k*sin(q)])}return p};
const heart=(x,y,s)=>cr([[0,100],[-70,40],[-112,-20],[-90,-84],[-40,-92],[0,-48],[40,-92],[90,-84],[112,-20],[70,40]],true).map(q=>[x+q[0]*s,y+q[1]*s]);
const cloud=(x,y,s)=>cr([[-150,40],[-160,-20],[-100,-50],[-70,-100],[0,-110],[50,-70],[110,-80],[150,-20],[140,40],[0,56]],true).map(q=>[x+q[0]*s,y+q[1]*s]);
const txt=(s,x,y,w,h,col,t)=>{const l=word(s,x-w/2,y-h/2,w,h,{mn:.5,mx:1}),dx=x-(l.x0+l.x1)/2;type(l,col,t,(X,Y)=>[X+dx,Y])};
const coin=(x,y,r,k=1)=>{sh(cir(x,y,r*Math.max(.12,Math.abs(k)),r,0,TAU,26),Y,12,1,16);if(Math.abs(k)>.35){const q=INK;INK=K;ln(cir(x+r*.12*k,y,r*.42*Math.abs(k),r*.46,.8,TAU-.8,14),10,K);ln([[x-r*.6*Math.abs(k),y-r*.12],[x+r*.1*k,y-r*.12]],8,K);ln([[x-r*.6*Math.abs(k),y+r*.14],[x+r*.05*k,y+r*.14]],8,K);INK=q}};
