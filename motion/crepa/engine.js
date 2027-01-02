// UNA SOLA CREPA — motore. Tutto è funzione pura di t.
const W=1920,H=1080,CX=960,CY=540;
const R='#B4623E',P='#D9B3A6',G='#575B41',K='#17171A',N='#F2ECE2'; // rame, cipria, oliva, nero, avorio
const BEAT=60/133,PH=.183,DUR=114*BEAT,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,OM=TAU/DUR;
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
// ---------- lettere: Abril Fatface, proporzioni naturali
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
// ---------- la crepa: linea spezzata tra due punti
const zz=(x0,y0,x1,y1,sd=1,n=12,am=34)=>{const p=[],L=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/L,ny=(x1-x0)/L;for(let i=0;i<=n;i++){const u=i/n,o=i&&i<n?(hash(i*3.7+sd*11)-.5)*2*am*((i&1)?1:.6):0;p.push([lerp(x0,x1,u)+nx*o,lerp(y0,y1,u)+ny*o])}return p};
const draws=(ls,col,fn)=>{c.fillStyle=col;for(const l of ls){tr(l,fn);c.fill()}};
// parola spaccata in due: le metà scorrono e si incastrano; sul battito la parola nuova si riapre di un filo
function cut(ls,col,o,fn){const h=ls.h,a=ls.x0-h,b=ls.x1+h;if(Math.abs(o)<.6)return draws(ls,col,fn);const z=zz(a,ls.cy+h*.3,b,ls.cy-h*.3,ls.length,Math.max(8,ls.length*3),h*.09);for(const g of[-1,1]){c.save();c.translate(g*o,g*o*.22);c.beginPath();z.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineTo(b,ls.cy+g*h*4);c.lineTo(a,ls.cy+g*h*4);c.closePath();c.clip();draws(ls,col,fn);c.restore()}}
// entrate: cut (si incastra) up (sale) flip (si alza in piedi)
function T(t,s,t0,ls,col,a,now){t0-=.06;if(t<=t0)return;const hh=ls.h,n=s.length,e=l=>xo(t,t0+l.i/n*.07,.17),b=now&&t>t0+.2?hh*.03*Math.exp(-bp(t)*5)*Math.min(1,bp(t)*10):0;c.save();
  if(a==='cut')cut(ls,col,hh*.8*(1-xo(t,t0,.18))+b);
  else if(a==='up'){if(t<t0+.26){c.beginPath();c.rect(-W,ls.cy-hh*.86,3*W,hh*1.5);c.clip()}cut(ls,col,b,(X,Y,l)=>[X,Y+(1-e(l))*hh*1.5])}
  else cut(ls,col,b,(X,Y,l)=>{const k=e(l);return[l.x+(X-l.x)*(.3+.7*k),l.by+(Y-l.by)*k]});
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
const SH={[N]:'#DDD3C5',[P]:'#C39B8D',[R]:'#964F31',[G]:'#454932',[K]:'#2B2B30'};const idn=q=>q,shd=q=>SH[q]??q;
// ogni oggetto ha una metà in luce e una in ombra, divise dalla crepa; g = quanto è aperta
function obj(f,g=0,sd=1,a=.1,x=0){const z=zz(x+a*900,-900,x-a*900,900,sd,22,26);for(const s of[-1,1]){c.save();c.translate(s*g,s*g*.35);if(s>0||g>.5){c.beginPath();z.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineTo(s*3000,900);c.lineTo(s*3000,-900);c.closePath();c.clip()}f(s<0?idn:shd);c.restore()}}
const path=(f,col)=>{c.beginPath();f();c.closePath();c.fillStyle=col;c.fill()};
const grow=(z,u)=>{const m=(z.length-1)*cl(u),i=Math.floor(m),p=z.slice(0,i+1);if(i<z.length-1)p.push([lerp(z[i][0],z[i+1][0],m-i),lerp(z[i][1],z[i+1][1],m-i)]);return p};
const crk=(z,u,w,col)=>{if(u<=0)return;const p=grow(z,u),n=p.length;c.beginPath();p.forEach((q,i)=>{const k=w*(1-i/n*.85)/2;i?c.lineTo(q[0]+k,q[1]-k*.3):c.moveTo(q[0]+k,q[1])});for(let i=n-1;i>=0;i--){const k=w*(1-i/n*.85)/2;c.lineTo(p[i][0]-k,p[i][1]+k*.3)}c.closePath();c.fillStyle=col;c.fill()};
const tag=(x,y,a,q)=>{c.save();c.translate(x,y);c.rotate(a);line([[0,0],[0,70]],5,q(K));poly([[-46,110],[0,66],[46,110],[46,240],[-46,240]],q(R));disc(0,104,10,q(N));for(let i=0;i<3;i++)line([[-24,145+i*28],[i===2?6:24,145+i*28]],9,q(N));c.restore()};
const txt=(s,x,y,w,h,col)=>{const l=word(s,x-w/2,y-h/2,w,h),d=x-(l.x0+l.x1)/2;draws(l,col,(X,Y)=>[X+d,Y])};
const heart=(r)=>{c.moveTo(0,r*.95);c.bezierCurveTo(-r*1.5,-r*.1,-r*.85,-r*1.15,0,-r*.42);c.bezierCurveTo(r*.85,-r*1.15,r*1.5,-r*.1,0,r*.95)};
