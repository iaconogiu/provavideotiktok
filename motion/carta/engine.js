// UNA SOLA CARTA — motore. Tutto è funzione pura di t.
const W=1920,H=1080,CX=960,CY=540;
const T0='#0A857D',O='#F4B02A',C='#FF5538',K='#100C0E',N='#FFF7E6'; // verde acqua, ocra, corallo, nero, avorio
const TN={[T0]:'#0C7871',[O]:'#EAA31A',[C]:'#F04628',[K]:'#1F181B',[N]:'#F5E9D0'}; // disegno tono su tono del tavolo
const BEAT=.4,PH=.06,DUR=154*BEAT,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,OM=TAU/DUR;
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
// ---------- lettere: Fraunces, larghezza variabile
const m3=(m,a)=>a<=1?lerp(m[0],m[1],a):lerp(m[1],m[2],a-1),TR=.0,SPC=.24;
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
// a ogni battito le lettere si inclinano a turno, come carte in mano
function type(ls,col,t,fn){const k=bi(t),a=.055*Math.exp(-bp(t)*2.6)*Math.min(1,bp(t)*10);c.fillStyle=col;for(const l of ls){const r=((l.i+k)&1)?a:-a;tr(l,(X,Y)=>{const x=X-(Y-l.y)*r,y=Y+(X-l.x)*r;return fn?fn(x,y,l):[x,y]});c.fill()}}
// entrate: turn (si girano) deal (distribuite) fan (a ventaglio) lift press
function T(t,s,t0,x,y,w,h,col,a='turn',o={}){
  t0-=.06;if(t<=t0||(o.out&&t>=o.out+.02))return;const d=o.d??.22,ls=word(s,x,y,w,h,o),hh=ls.h,n=s.length,q=Math.max(o.gone??0,o.out?xi(t,o.out-.07,.09):0);
  const e=l=>xo(t,t0+l.i/n*.06,d-.06);c.save();if(q>0){c.translate(0,ls.cy);c.scale(1,Math.max(.001,1-q));c.translate(0,-ls.cy)}
  if(a==='turn')type(ls,col,t,(X,Y,l)=>{const k=e(l);return[l.x+(X-l.x)*k,Y+(X-l.x)*.35*(1-k)]});
  else if(a==='deal')type(ls,col,t,(X,Y,l)=>{const k=1-e(l),q=k*.9,dx=X-l.x,dy=Y-l.y;return[l.x+dx*cos(q)-dy*sin(q)+k*hh*.9,l.y+dx*sin(q)+dy*cos(q)+k*hh*.12]});
  else if(a==='fan'){const p=1-xo(t,t0,d);type(ls,col,t,(X,Y,l)=>{const q=-p*l.u*.35,dx=X-ls.x0,dy=Y-ls[0].by;return[ls.x0+dx*(1-p*.4)*cos(q)-dy*sin(q),ls[0].by+dx*sin(q)*.0+dy*cos(q)]})}
  else if(a==='lift'){c.beginPath();c.rect(-W,ls.cy-hh*(/[ÀÈÉÌÒÙ]/.test(s)?.8:.6),3*W,hh*1.22+(/[ÀÈÉÌÒÙ]/.test(s)?.2*hh:0));c.clip();type(ls,col,t,(X,Y,l)=>[X,Y+(1-e(l))*hh*1.3])}
  else if(a==='press'){const k=1-xo(t,t0,d);type(ls,col,t,(X,Y,l)=>[ls.x0+(X-ls.x0)*(1-.35*k),ls.cy+(Y-ls.cy)*(1-.7*k)])}
  else type(ls,col,t);
  c.restore()}
// blocco di testo: pagine di righe [testo, istante, colore, entrata]; ogni pagina lascia il posto alla successiva
const AN=['turn','lift','press','deal','fan'];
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
const ell=(x,y,a,b,r,col)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fillStyle=col;c.fill()};
// semi: 0 cuori 1 quadri 2 fiori 3 picche
const suit=(x,y,r,k,col)=>at(x,y,r/100,0,()=>{c.fillStyle=col;if(k===1){poly([[0,-105],[74,0],[0,105],[-74,0]],col);return}
  if(k===2){disc(0,-48,46,col);disc(-48,20,46,col);disc(48,20,46,col);disc(0,0,30,col);poly([[-10,10],[10,10],[34,100],[-34,100]],col);return}
  c.save();if(k===3)c.scale(1,-1);if(k===3)c.translate(0,14);c.beginPath();c.moveTo(0,95);c.bezierCurveTo(-140,-5,-95,-100,-48,-92);c.bezierCurveTo(-15,-88,0,-62,0,-46);c.bezierCurveTo(0,-62,15,-88,48,-92);c.bezierCurveTo(95,-100,140,-5,0,95);c.fill();c.restore();if(k===3)poly([[-9,20],[9,20],[34,100],[-34,100]],col)});
const star=(x,y,r,a,col)=>{const p=[];for(let i=0;i<10;i++){const q=a+i*TAU/10-TAU/4,k=i&1?r*.48:r;p.push([x+k*cos(q),y+k*sin(q)])}c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.lineJoin='round';c.lineWidth=r*.16;c.strokeStyle=col;c.fillStyle=col;c.stroke();c.fill()};
const txt=(s,x,y,w,h,col,t)=>{c.fillStyle=col;const l=word(s,x-w/2,y-h/2,w,h,{mn:.5,mx:1});const dx=x-(l.x0+l.x1)/2;for(const q of l){tr(q,(X,Y)=>[X+dx,Y]);c.fill()}};
// ---------- la carta: 560 x 800 nelle sue misure
const CWD=560,CHT=800;
function back(col=C){rr(-280,-400,560,800,44,N);rr(-250,-370,500,740,26,col);c.save();c.beginPath();c.roundRect(-226,-346,452,692,16);c.clip();for(let j=-5;j<6;j++)for(let i=-4;i<5;i++)poly([[i*76+(j&1)*38,j*76-32],[i*76+(j&1)*38+30,j*76],[i*76+(j&1)*38,j*76+32],[i*76+(j&1)*38-30,j*76]],N);c.restore();disc(0,0,118,N);disc(0,0,98,col);txt('22',0,0,130,92,N)}
function front(o={}){rr(-280,-400,560,800,44,o.paper??N);c.lineWidth=5;c.strokeStyle=K;c.stroke();if(o.i)for(const g of[0,1]){c.save();if(g)c.rotate(Math.PI);txt(o.i,-218,-330,74,74,o.ic??K);if(o.s!==undefined)suit(-218,-248,34,o.s,o.ic??K);c.restore()}}
// posizione, larghezza, rotazione, giro (0 davanti, PI dietro)
function card(x,y,w,rt,th,face,o={}){const k=cos(th),s=w/560;c.save();c.translate(x,y);c.rotate(rt);c.transform(Math.max(.004,Math.abs(k)),sin(th)*.16*(k<0?-1:1),0,1,0,0);c.scale(s,s);if(o.sh!==0){rr(-280+16,-400+16,560,800,44,o.shc??K)}if(k>=0){front(o);if(face)face()}else back(o.back);c.restore()}
const inCard=f=>{c.save();c.beginPath();c.roundRect(-262,-382,524,764,30);c.clip();f();c.restore()};
// faccia: umore smile sad sick grin angry flat
function face(x,y,r,col,m,t,o={}){at(x,y,r/100,o.r??0,()=>{disc(0,0,100,col);const bl=bp(t)<.12&&bi(t)%6===0?.15:1,e=o.look??0;
  for(const g of[-1,1]){if(m==='x'){line([[g*38-14,-30],[g*38+14,-2]],9,K);line([[g*38+14,-30],[g*38-14,-2]],9,K)}else{ell(g*38,-16,17,17*bl,0,N);ell(g*38+e*7,-16,9,9*bl,0,K)}
    if(m==='angry'||m==='grin')line([[g*64,-58],[g*18,-36]],11,K);if(m==='sad'||m==='sick')line([[g*62,-40],[g*22,-56]],10,K)}
  if(m==='smile')arc(0,18,40,.25,Math.PI-.25,11,K);else if(m==='sad')arc(0,76,34,Math.PI+.35,TAU-.35,11,K);else if(m==='angry')line([[-34,48],[34,48]],11,K);else if(m==='flat')line([[-28,44],[28,44]],10,K);
  else if(m==='grin'){c.beginPath();c.arc(0,20,48,0,Math.PI);c.closePath();c.fillStyle=N;c.fill();c.lineWidth=8;c.strokeStyle=K;c.stroke();for(let i=-1;i<2;i++)line([[i*22,20],[i*22,58]],6,K)}
  else if(m==='sick'){c.beginPath();c.ellipse(0,46,34,20,0,0,7);c.fillStyle=K;c.fill();rr(-16,46,32,56+6*sin(t*16),16,C);line([[0,50],[0,80]],4,K)}})}
