// UNA SOLA MACCHIA — motore. Tutto è funzione pura di t.
const W=1920,H=1080,CX=960,CY=540;
const V='#7A3142',S0='#7F9179',O='#C9A161',K='#1D1B1F',N='#EFE7D8'; // vino, salvia, ocra spenta, nero, panna
const BEAT=60/149.6,PH=.17,DUR=70*BEAT,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,OM=TAU/DUR;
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
// ---------- lettere: Bagel Fat One, proporzioni naturali
const m3=(m,a)=>a<=1?lerp(m[0],m[1],a):lerp(m[1],m[2],a-1),TR=.01,SPC=.24;
const nat=(s,a)=>{let w=-TR;for(const ch of s)w+=ch===' '?SPC:m3(GL[ch].a,a)+TR;return w};
function word(s,x,y,w,h,o={}){
  const ac=/[ÀÈÉÌÒÙ]/.test(s)?.2*h:0;y+=ac;h-=ac;let a,xs=1,hh=h;const r=w/h,n0=nat(s,0),n2=nat(s,2),mn=o.mn??.97,mx=o.mx??1.03;
  if(r<n0){a=0;xs=r/n0;if(xs<mn){xs=mn;hh=w/(n0*mn)}}else if(r>n2){a=2;xs=Math.min(mx,r/n2)}else{let l=0,u=2;for(let i=0;i<15;i++){a=(l+u)/2;nat(s,a)<r?l=a:u=a}}
  const tw=nat(s,a)*hh*xs,ox=x+(w-tw)*(o.al??0),by=y+h/2+hh/2,out=[],j=Math.min(1,Math.floor(a)),f=a-j;let p=0;
  for(let i=0;i<s.length;i++){if(s[i]===' '){p+=SPC;continue}const g=GL[s[i]],adv=m3(g.a,a),cs=[];
    for(let q=0;q<g.c[0].length;q++){const A=g.c[j][q],D=g.c[j+1][q],pt=[];for(let k=0;k<A.length;k+=2)pt.push(ox+(p+lerp(A[k],D[k],f))*hh*xs,by+lerp(A[k+1],D[k+1],f)*hh);cs.push(pt)}
    out.push({i,u:(i+.5)/s.length,x:ox+(p+adv/2)*hh*xs,y:by-hh/2,w:adv*hh*xs,h:hh,by,cs});p+=adv+TR}
  out.x0=ox;out.x1=ox+tw;out.h=hh;out.cy=by-hh/2;return out}
const tr=(l,fn)=>{c.beginPath();for(const p of l.cs){for(let k=0;k<p.length;k+=2){let X=p[k],Y=p[k+1];if(fn)[X,Y]=fn(X,Y,l);k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}};
// a ogni battito le lettere si gonfiano, come inchiostro che si allarga
function type(ls,col,t,fn){const k=Math.exp(-bp(t)*4)*Math.min(1,bp(t)*9);c.fillStyle=col;for(const l of ls){const z=1+k*(((l.i+bi(t))&1)?.06:.015);tr(l,(X,Y)=>{const x=l.x+(X-l.x)*z,y=l.by+(Y-l.by)*z;return fn?fn(x,y,l):[x,y]});c.fill()}}
// entrate: soak (si imbeve) drop (cade) up (sale)
function T(t,s,t0,ls,col,a){t0-=.06;if(t<=t0)return;const hh=ls.h,n=s.length,e=l=>xo(t,t0+l.i/n*.07,.17);c.save();
  if(a==='soak'){const k=xo(t,t0,.2);if(k<1){const w=(ls.x1-ls.x0)/2;c.beginPath();for(const u of[.15,.5,.85]){const x=lerp(ls.x0,ls.x1,u);bl(x,ls.cy,Math.max(hh*1.1,w*.55)*k*1.25,u*9,t,1)}c.clip()}type(ls,col,t)}
  else if(a==='drop')type(ls,col,t,(X,Y,l)=>{const k=1-e(l);return[l.x+(X-l.x)*(1-k*.35),Y-k*hh*.55+(Y-l.by)*k*.6]});
  else{c.beginPath();c.rect(-W,ls.cy-hh*.86,3*W,hh*1.5);c.clip();type(ls,col,t,(X,Y,l)=>[X,Y+(1-e(l))*hh*1.5])}
  c.restore()}
// ---------- forme
const fill=col=>{c.fillStyle=col;c.fillRect(-W,-H,3*W,3*H)};
const disc=(x,y,r,col)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()};
const rr=(x,y,w,h,r,col)=>{if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));c.fillStyle=col;c.fill()};
const poly=(p,col)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(col){c.fillStyle=col;c.fill()}};
const line=(p,w,col,cap='round')=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.lineCap=cap;c.lineJoin=cap==='round'?'round':'miter';c.stroke()};
const at=(x,y,s,r,g)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);g();c.restore()};
const rot=(x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);c.translate(-x,-y);f();c.restore()};
const ell=(x,y,a,b,r,col)=>{c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,7);c.fillStyle=col;c.fill()};
const clip=(f,g)=>{c.save();c.beginPath();f();c.clip();g();c.restore()};
// ---------- la macchia: contorno morbido e irregolare
function bl(x,y,R,sd,t=0,add=0){if(!add)c.beginPath();const n=72;for(let i=0;i<=n;i++){const a=i/n*TAU,r=R*(1+.1*sin(3*a+sd*2.1+t*1.3)+.075*sin(5*a+sd*4.7-t*1.7)+.05*sin(8*a+sd*1.3+t*2));i?c.lineTo(x+r*cos(a),y+r*sin(a)):c.moveTo(x+r*cos(a),y+r*sin(a))}c.closePath()}
function splat(x,y,R,col,sd,k,t=0){if(k<=0)return;c.fillStyle=col;bl(x,y,R*k,sd,t);c.fill();for(let i=0;i<7;i++){const a=i*.9+sd*3+hash(i+sd)*.5,d=R*(1.22+.42*hash(i*3+sd))*k,r=R*(.05+.13*hash(i*7+sd*2))*k;disc(x+d*cos(a),y+d*sin(a),r,col)}}
const drop=(x,y,r,col)=>{c.beginPath();c.moveTo(x,y-r*2.3);c.bezierCurveTo(x+r*.3,y-r*1.3,x+r,y-r*.8,x+r,y);c.arc(x,y,r,0,Math.PI);c.bezierCurveTo(x-r,y-r*.8,x-r*.3,y-r*1.3,x,y-r*2.3);c.fillStyle=col;c.fill()};
const stitch=(p,col=N,w=6)=>{c.setLineDash([20,16]);line(p,w,col);c.setLineDash([])};
// maglietta
const shirtP=()=>{c.moveTo(-95,-330);c.quadraticCurveTo(0,-240,95,-330);c.lineTo(215,-290);c.quadraticCurveTo(300,-230,390,-70);c.lineTo(250,15);c.lineTo(215,-60);c.lineTo(222,350);c.quadraticCurveTo(0,378,-222,350);c.lineTo(-215,-60);c.lineTo(-250,15);c.lineTo(-390,-70);c.quadraticCurveTo(-300,-230,-215,-290);c.closePath()};
function shirt(col,st,f){c.beginPath();shirtP();c.fillStyle=col;c.fill();if(f)clip(shirtP,f);c.beginPath();c.moveTo(-120,-318);c.quadraticCurveTo(0,-205,120,-318);c.setLineDash([20,16]);c.lineWidth=6;c.strokeStyle=st;c.stroke();c.setLineDash([]);stitch([[-205,322],[205,322]],st);stitch([[252,-20],[368,-92]],st);stitch([[-252,-20],[-368,-92]],st)}
// giacca: z chiusura della zip
const jackP=()=>{c.moveTo(-110,-330);c.lineTo(110,-330);c.quadraticCurveTo(250,-300,290,-200);c.lineTo(400,240);c.lineTo(290,280);c.lineTo(232,30);c.lineTo(240,360);c.lineTo(-240,360);c.lineTo(-232,30);c.lineTo(-290,280);c.lineTo(-400,240);c.lineTo(-290,-200);c.quadraticCurveTo(-250,-300,-110,-330);c.closePath()};
function jacket(col,st,z=1,inn=K){c.beginPath();jackP();c.fillStyle=col;c.fill();for(const y of[-150,-20,110,240]){stitch([[-225,y],[225,y]],st,6);}for(const g of[-1,1])stitch([[g*262,-60],[g*330,-82]],st,5);const y=lerp(330,-300,z);poly([[0,y+20],[-95*(1-z)-8,-330],[95*(1-z)+8,-330]],inn);line([[0,y],[0,358]],10,K);rr(-16,y-10,32,54,8,N);poly([[-150,-345],[0,-250],[-60,-395]],st);poly([[150,-345],[0,-250],[60,-395]],st)}
// scarpa
function shoe(col,c2,sole=N){c.beginPath();c.moveTo(-250,-170);c.lineTo(-60,-190);c.quadraticCurveTo(-10,-60,150,-30);c.quadraticCurveTo(300,0,300,90);c.lineTo(-262,90);c.quadraticCurveTo(-290,-40,-250,-170);c.closePath();c.fillStyle=col;c.fill();clip(()=>{c.rect(-300,-200,620,290)},()=>{poly([[-175,90],[-60,-70],[20,-50],[-70,90]],c2);ell(300,110,110,110,0,c2)});for(let i=0;i<4;i++)line([[-62+i*44,-128+i*36],[-8+i*48,-160+i*38]],13,sole);rr(-285,82,600,62,30,sole);stitch([[-250,112],[280,112]],col,6);stitch([[-238,-140],[-78,-156]],c2,6)}
// testa: cappuccio, barba, umore
function head(o={}){const h=o.hood??K,sk=o.sk??N;c.beginPath();c.moveTo(-230,330);c.quadraticCurveTo(-240,130,-150,110);c.lineTo(150,110);c.quadraticCurveTo(240,130,230,330);c.lineTo(230,900);c.lineTo(-230,900);c.closePath();c.fillStyle=h;c.fill();ell(0,-10,158,172,0,h);ell(0,6,112,128,0,sk);if(o.hat){c.beginPath();c.arc(0,-46,128,Math.PI,0);c.closePath();c.fillStyle=o.hat;c.fill();rr(-136,-64,272,40,18,o.hat);stitch([[-116,-44],[116,-44]],N,6)}
  const b=o.beard??0;if(b>0){const L=lerp(40,o.long??170,b);c.beginPath();c.moveTo(-112,0);c.quadraticCurveTo(-60,44,0,42);c.quadraticCurveTo(60,44,112,0);c.quadraticCurveTo(128,70+L*.5,46,90+L*.85);c.quadraticCurveTo(0,110+L,-46,90+L*.85);c.quadraticCurveTo(-128,70+L*.5,-112,0);c.closePath();c.fillStyle=o.bc??O;c.fill();rr(-34,64,68,18,9,sk)}
  const e=o.look??0;for(const g of[-1,1]){disc(g*42+e*10,-6,13,K);if(o.m==='cold')line([[g*64,-34],[g*26,-50]],9,K)}
  if(!b){if(o.m==='cold'){c.beginPath();for(let i=0;i<=8;i++)c.lineTo(-36+i*9,62+(i&1?8:-8));c.lineWidth=9;c.lineJoin='round';c.strokeStyle=K;c.stroke()}else if(o.m==='o')ell(0,62,17,22,0,K);else{c.beginPath();c.arc(0,38,36,.3,Math.PI-.3);c.lineWidth=10;c.lineCap='round';c.strokeStyle=K;c.stroke()}}}
// anima
const soulP=t=>{c.moveTo(-190,320);c.lineTo(-190,-80);c.bezierCurveTo(-190,-390,190,-390,190,-80);c.lineTo(190,320);for(let i=0;i<=24;i++){const u=i/24;c.lineTo(190-380*u,320+34*sin(u*TAU*2.5+t*9))}c.closePath()};
function soul(col,t,f,m){c.beginPath();soulP(t);c.fillStyle=col;c.fill();if(f)clip(()=>soulP(t),f);for(const g of[-1,1])ell(g*62,-130,20,30,0,K);m?ell(0,-50,22,28,0,K):rr(-34,-56,68,13,6,K)}
const sock=(col,c2)=>{c.beginPath();c.moveTo(-70,-200);c.lineTo(70,-200);c.lineTo(70,40);c.quadraticCurveTo(80,90,170,120);c.quadraticCurveTo(230,200,120,220);c.lineTo(-20,220);c.quadraticCurveTo(-80,200,-70,100);c.closePath();c.fillStyle=col;c.fill();rr(-78,-215,156,70,16,c2);clip(()=>{c.rect(110,80,200,200)},()=>ell(150,175,80,70,0,c2));stitch([[-50,-120],[50,-120]],c2,7)};
const peg=(x,y,col=O)=>{rr(x-14,y-46,28,92,10,col);line([[x-14,y],[x+14,y]],6,K)};
const txt=(s,x,y,w,h,col,t)=>{const l=word(s,x-w/2,y-h/2,w,h),d=x-(l.x0+l.x1)/2;type(l,col,t,(X,Y)=>[X+d,Y])};
