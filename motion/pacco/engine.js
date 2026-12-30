// UN SOLO PACCO — motore. Tutto è funzione pura di t.
const W=1920,H=1080,CX=960,CY=540;
const V='#2A1B7A',R='#F0263C',I='#BFE9F6',K='#0C0A14',N='#FFFDF7'; // indaco notte, rosso ciliegia, azzurro ghiaccio, nero, bianco
const V2='#33248C',R2='#DF1A31',I2='#ABDDEE'; // toni della carta regalo
const BEAT=60/82.5,PH=.282,DUR=41*BEAT,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,OM=TAU/DUR;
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
// ---------- lettere: Bricolage Grotesque, larghezza variabile
const m3=(m,a)=>a<=1?lerp(m[0],m[1],a):lerp(m[1],m[2],a-1),TR=.012,SPC=.26;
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
// a ogni mezzo battito le lettere saltano a turno, pari e dispari
function type(ls,col,t,fn){const x=(t-PH)/BEAT*2,k=Math.floor(x+1e-6),f=x-k,a=.055*Math.exp(-f*4)*Math.min(1,f*8);c.fillStyle=col;for(const l of ls){const d=((l.i+k)&1)?-a*l.h:0;tr(l,(X,Y)=>fn?fn(X,Y+d,l):[X,Y+d]);c.fill()}}
// entrate: flap (come alette di cartone) swing stack stretch cut
function T(t,s,t0,x,y,w,h,col,a='flap',o={}){
  t0-=.06;if(t<=t0||(o.out&&t>=o.out+.02))return;const d=o.d??.24,ls=word(s,x,y,w,h,o),hh=ls.h,n=s.length,q=Math.max(o.gone??0,o.out?xi(t,o.out-.07,.09):0);
  const e=l=>xo(t,t0+l.i/n*.07,d-.06);c.save();if(q>0){const X=ls.x0;c.translate(X,0);c.scale(Math.max(.001,1-q),1);c.translate(-X,0)}
  if(a==='flap')type(ls,col,t,(X,Y,l)=>{const k=e(l),v=(Y-(l.by-hh))/hh;return[l.x+(X-l.x)*(1+(1-k)*v*.5),l.by-hh+(Y-l.by+hh)*k]});
  else if(a==='swing')type(ls,col,t,(X,Y,l)=>{const k=1-e(l);return[X-(l.by-Y)*k*1.1,Y+hh*.0]});
  else if(a==='stack'){c.beginPath();c.rect(-W,ls.cy-hh*(/[ÀÈÉÌÒÙ]/.test(s)?.78:.6),3*W,hh*1.3);c.clip();type(ls,col,t,(X,Y,l)=>[X,Y-(1-e(l))*hh*1.5])}
  else if(a==='stretch'){const k=1-xo(t,t0,d);type(ls,col,t,(X,Y,l)=>[ls.x0+(X-ls.x0)*(1-.5*k),l.by-(l.by-Y)*(1+.25*k)])}
  else if(a==='cut'){const k=xo(t,t0,d);for(const g of[-1,1]){c.save();c.beginPath();c.rect(-W,g<0?ls.cy-hh:ls.cy,3*W,hh);c.clip();type(ls,col,t,(X,Y)=>[X+g*(1-k)*hh*.7,Y]);c.restore()}}
  else type(ls,col,t);
  c.restore()}
// blocco di testo: pagine di righe [testo, istante, colore, entrata]; ogni pagina lascia il posto alla successiva
const AN=['flap','cut','stretch','stack','swing'];
function B(t,x,y,w,h,pages,o={}){for(let i=0;i<pages.length;i++){const g=pages[i],nx=pages[i+1],end=nx?nx[0][1]-.06:0;if(t<g[0][1]-.06||(end&&t>end+.02))continue;const G=26,rh=(h-G*(g.length-1))/g.length;
  g.forEach((r,j)=>T(t,r[0],r[1],x,y+j*(rh+G),w,rh,r[2],r[3]??AN[(i*2+j+(o.k??0))%5],{...o,gone:GONE,out:end||0}))}}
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
const heart=(x,y,s,col)=>at(x,y,s,0,()=>{c.beginPath();c.moveTo(0,90);c.bezierCurveTo(-130,-10,-90,-100,-45,-90);c.bezierCurveTo(-15,-85,0,-60,0,-45);c.bezierCurveTo(0,-60,15,-85,45,-90);c.bezierCurveTo(90,-100,130,-10,0,90);c.fillStyle=col;c.fill()});
const star=(x,y,r,a,col)=>{const p=[];for(let i=0;i<10;i++){const q=a+i*TAU/10-TAU/4,k=i&1?r*.46:r;p.push([x+k*cos(q),y+k*sin(q)])}poly(p,col)};
// cappello di Natale, appoggiato in (0,0)
const hat=(x,y,s,a,col=R,tr2=N)=>at(x,y,s,a,()=>{c.beginPath();c.moveTo(-120,0);c.bezierCurveTo(-90,-150,0,-220,90,-190);c.bezierCurveTo(150,-170,170,-110,175,-60);c.bezierCurveTo(130,-110,110,-90,120,0);c.closePath();c.fillStyle=col;c.fill();rr(-140,-26,280,56,28,tr2);disc(176,-50,34,tr2)});
// ---------- il pacco in 3D
const PT=.42;
function P3(x,y,s,yaw,pit=PT){const Ca=cos(yaw),Sa=sin(yaw),Cp=cos(pit),Sp=sin(pit);return(X,Y,Z)=>{const u=X*Ca+Z*Sa,v=-X*Sa+Z*Ca,yy=Y*Cp-v*Sp,z=Y*Sp+v*Cp,k=8/(8+z);return[x+u*s*k,y+yy*s*k,z]}}
const quad=(p,f,col,u0=-1,v0=-1,u1=1,v1=1)=>poly([p(...f(u0,v0)),p(...f(u1,v0)),p(...f(u1,v1)),p(...f(u0,v1))],col);
const shade=(col,k)=>{const n=parseInt(col.slice(1),16);return'#'+[16,8,0].map(b=>Math.round(((n>>b)&255)*k).toString(16).padStart(2,'0')).join('')};
// scatola: lati a coppie, nastro, coperchio alzabile (lid), contenuto in mezzo (inn)
function box(x,y,s,yaw,o={}){const col=o.col??R,rib=o.rib??N,p=P3(x,y,s,yaw),hh=o.h??1,L=o.lid??0,la=o.la??0;
  const S4=[[0,-1],[1,0],[0,1],[-1,0]].map(([nx,nz],i)=>({i,f:(b,lo=0)=>(u,v)=>[nx*b-nz*u*b,v,nz*b+nx*u*b],z:p(nx,0,nz)[2]}));
  const vis=S4.filter(a=>{const q=[a.f(1)(-1,-1),a.f(1)(1,-1),a.f(1)(1,1)].map(g=>p(...g));return (q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])>0}),sc=a=>a.i&1?1:.84;
  if(L>0){quad(p,(u,v)=>[u,-hh,v],K);for(const a of S4)if(!vis.includes(a))quad(p,a.f(1),shade(col,.55),-1,-hh,1,hh);if(o.inn){c.save();const T1=vis.map(a=>a.f(1));o.inn(p);c.restore()}}
  for(const a of vis){quad(p,a.f(1),shade(col,sc(a)),-1,-hh,1,hh);quad(p,a.f(1.004),shade(rib,sc(a)),-.17,-hh,.17,hh);if(o.face&&a.i===0)o.face((u,v)=>p(...a.f(1.01)(u,v)))}
  // coperchio
  const q=P3(x,y-L*s*(o.ly??1.6),s,yaw+la*L);if(o.nolid)return;for(const a of vis){quad(q,a.f(1.1),shade(col,sc(a)*.93),-1,-hh-.02,1,-hh+.36);quad(q,a.f(1.104),shade(rib,sc(a)),-.16,-hh-.02,.16,-hh+.36)}
  const top=(u,v)=>[u*1.1,-hh-.02,v*1.1];quad(q,top,col);quad(q,top,rib,-.16,-1,.16,1);quad(q,top,rib,-1,-.16,1,.16);
  const b=o.bow??1;if(b>0){const[bx,by]=q(0,-hh-.02,0);at(bx,by,s/100*b,(o.br??0),()=>{for(const g of[-1,1]){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(g*30,-75,g*105,-70,g*88,-22);c.bezierCurveTo(g*78,6,g*30,10,0,0);c.fillStyle=rib;c.fill();c.lineWidth=5;c.strokeStyle=shade(col,.8);c.stroke();c.beginPath();c.moveTo(g*14,-12);c.bezierCurveTo(g*36,-46,g*76,-46,g*68,-24);c.bezierCurveTo(g*58,-8,g*32,-6,g*14,-12);c.fillStyle=shade(col,.8);c.fill()}rr(-17,-22,34,34,12,rib);c.lineWidth=5;c.stroke()})}}
// la carta stesa si piega e diventa il pacco: k 0..1
function net(x,y,s,yaw,k,col,rib){const a=k*Math.PI/2,p=P3(x,y,s,yaw,lerp(1.25,PT,k)),F=[];F.push([(u,v)=>[u,1,v],0,0]);
  for(let i=0;i<4;i++){const[nx,nz]=[[0,-1],[1,0],[0,1],[-1,0]][i];F.push([(u,v)=>{const d=(1-v),R1=1+d*cos(a),Y=1-d*sin(a);return[nx*R1-nz*u,Y,nz*R1+nx*u]},i,1])}
  F.push([(u,v)=>{const d=1-v,b=a*2,X=1+2*cos(a)+d*cos(b),Y=1-2*sin(a)-d*sin(b);return[-nz2*u,Y,X]},4,1]);
  const m=F.map(f=>{const g=(u,v)=>p(...f[0](u,v)),q=[g(-1,-1),g(1,-1),g(1,1)];return{g,i:f[1],z:g(0,0)[2],o:(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])>0}}).sort((A,B)=>B.z-A.z);
  for(const f of m){const e=(u,v)=>f.g(u,v),z=(u0,v0,u1,v1,cc)=>poly([e(u0,v0),e(u1,v0),e(u1,v1),e(u0,v1)],cc),d=lerp(1,[.84,1,.84,1,1][f.i],k);z(-1,-1,1,1,shade(col,d));z(-.17,-1,.17,1,shade(rib,d));if(f.i===4||(f.i===0&&f===m.find(q=>q.i===0&&q.z===f.z)&&false))z(-1,-.17,1,.17,shade(rib,d));c.lineWidth=3;c.strokeStyle=shade(col,.75);c.stroke()}}
const nz2=1;
