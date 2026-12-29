// UNA SOLA CERNIERA — motore. Tutto è funzione pura di t.
const W=1920,H=1080,CX=960,CY=540;
const A='#42104F',C='#DE9A4C',M='#93EFCB',K='#0D080F',N='#FFF7EC',G='#6B2A7C',Q='#B8742B'; // melanzana, cammello, menta, nero, crema (G e Q: fettucce scure della stessa stoffa)
const BEAT=.6,PH=.25,DUR=34*BEAT,TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,u)=>a+(b-a)*u;
const xo=(t,a,d)=>{const u=cl((t-a)/d);return u>=1?1:(1-Math.pow(2,-10*u))/(1-Math.pow(2,-10))};
const xi=(t,a,d)=>{const u=cl((t-a)/d);return (Math.pow(2,10*u)-1)/1023};
const io=(t,a,d)=>{const u=cl((t-a)/d);return u<.5?8*u**4:1-Math.pow(-2*u+2,4)/2};
const sp=(t,a,w=22)=>{const u=Math.max(0,t-a)*w;return 1-(1+u)*Math.exp(-u)};
const bi=t=>Math.floor((t-PH)/BEAT+1e-6),bp=t=>(t-PH)/BEAT-bi(t),pulse=t=>Math.exp(-bp(t)*4.5);
const h2=t=>{const x=(t-PH)/BEAT*2,f=x-Math.floor(x);return Math.exp(-f*3)}; // mezzi battiti
const stp=(t,k=12,d=BEAT)=>{const x=(t-PH)/d,f=Math.floor(x+1e-6);return f+1-Math.exp(-(x-f)*d*k)};
const hash=i=>{const s=sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let c;
// ---------- lettere da piumino: contorni Fredoka interpolati in larghezza, gonfiati a ogni battito
const m3=(m,a)=>a<=1?lerp(m[0],m[1],a):lerp(m[1],m[2],a-1),TR=.09,SPC=.32;
const nat=(s,a)=>{let w=-TR;for(const ch of s)w+=ch===' '?SPC:m3(GL[ch].a,a)+TR;return w};
function word(s,x,y,w,h,o={}){
  const ac=/É/.test(s)?.2*h:0;y+=ac;h-=ac;let a,xs=1,hh=h;const r=w/h,n0=nat(s,0),n2=nat(s,2),mn=o.mn??.56,mx=o.mx??1.35;
  if(r<n0){a=0;xs=r/n0;if(xs<mn){xs=mn;hh=w/(n0*mn)}}else if(r>n2){a=2;xs=Math.min(mx,r/n2)}else{let l=0,u=2;for(let i=0;i<15;i++){a=(l+u)/2;nat(s,a)<r?l=a:u=a}}
  const tw=nat(s,a)*hh*xs,ox=x+(w-tw)*(o.al??0),by=y+h/2+hh/2,out=[],j=Math.min(1,Math.floor(a)),f=a-j;let p=0;
  for(let i=0;i<s.length;i++){if(s[i]===' '){p+=SPC;continue}const g=GL[s[i]],adv=m3(g.a,a),cs=[];
    for(let q=0;q<g.c[0].length;q++){const A=g.c[j][q],D=g.c[j+1][q],pt=[];for(let k=0;k<A.length;k+=2)pt.push(ox+(p+lerp(A[k],D[k],f))*hh*xs,by+lerp(A[k+1],D[k+1],f)*hh);cs.push(pt)}
    out.push({i,u:(i+.5)/s.length,x:ox+(p+adv/2)*hh*xs,y:by-hh/2,w:adv*hh*xs,h:hh,by,cs});p+=adv+TR}
  out.x0=ox;out.x1=ox+tw;out.h=hh;out.cy=by-hh/2;return out}
const sub=ls=>{for(const l of ls)l.cs=l.cs.map(p=>{const o=[],n=p.length;for(let k=0;k<n;k+=2){const x=p[k],y=p[k+1],X=p[(k+2)%n],Y=p[(k+3)%n],m=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/30));for(let i=0;i<m;i++)o.push(lerp(x,X,i/m),lerp(y,Y,i/m))}return o});return ls};
const tr=(l,fn)=>{c.beginPath();for(const p of l.cs){for(let k=0;k<p.length;k+=2){let X=p[k],Y=p[k+1];if(fn)[X,Y]=fn(X,Y,l);k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}};
function type(ls,col,t,o={}){const w=-.2+1.5*bp(t);c.lineJoin=c.lineCap='round';
  for(const l of ls){const z=(ls.h*.022)*(.75+1.0*Math.exp(-(((l.u-w)/.17)**2)))*(o.pf??1);tr(l,o.fn);c.fillStyle=c.strokeStyle=col;c.lineWidth=z*2;c.stroke();c.fill();
    if(o.st){c.save();c.clip();c.lineCap='butt';c.setLineDash([ls.h*.022,ls.h*.075]);c.lineDashOffset=-t*40;c.strokeStyle=o.st;c.lineWidth=ls.h*.055;c.stroke();c.restore()}}}
// pelo: ciocche lungo i contorni, mosse dal vento
function fur(ls,col,t,len){c.fillStyle=col;for(const l of ls){for(const p of l.cs){const n=p.length;let acc=0,m=0;c.beginPath();for(let k=0;k<n;k+=2){const x=p[k],y=p[k+1],X=p[(k+2)%n],Y=p[(k+3)%n],L=Math.hypot(X-x,Y-y);if(L<.01)continue;const tx=(X-x)/L,ty=(Y-y)/L;
      while(acc<L){const q=acc/L,a=lerp(x,X,q),b=lerp(y,Y,q),r=hash(m*1.7+l.i*31),e=len*(.55+.75*r),wd=.45*sin(t*7+a*.006+b*.01)+.25*(r-.5),nx=ty*1+tx*.35+wd,ny=-tx+ty*.35+.25;c.moveTo(a-tx*9,b-ty*9);c.lineTo(a+nx*e,b+ny*e);c.lineTo(a+tx*9,b+ty*9);acc+=8;m++}acc-=L}c.fill()}}}
// ---------- cerniera
const pathF=(f,n=70)=>{const o=[];for(let i=0;i<=n;i++)o.push(f(i/n));return o};
function frame_(P){const d=[0];for(let i=1;i<P.length;i++)d.push(d[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=d[d.length-1];
  const at=s=>{const D=cl(s)*L;let i=1;while(i<P.length-1&&d[i]<D)i++;const u=(D-d[i-1])/((d[i]-d[i-1])||1),dx=P[i][0]-P[i-1][0],dy=P[i][1]-P[i-1][1],l=Math.hypot(dx,dy)||1;return[lerp(P[i-1][0],P[i][0],u),lerp(P[i-1][1],P[i][1],u),dx/l,dy/l]};return{L,at}}
// w(s)=apertura in px; s0=posizione del cursore
function zip(P,w,s0,o={}){const F=frame_(P),z=o.z??1,st=17*z,n=Math.floor(F.L/st),tc=o.tc??N,tp=o.tp;
  if(tp)for(const g of[-1,1]){c.beginPath();for(let i=0;i<=60;i++){const[x,y,a,b]=F.at(i/60),q=g*(w(i/60)+20*z);c[i?'lineTo':'moveTo'](x-b*q,y+a*q)}c.strokeStyle=tp;c.lineWidth=38*z;c.lineCap='butt';c.lineJoin='round';c.stroke()}
  c.fillStyle=tc;for(let i=0;i<=n;i++){const s=i/n,[x,y,a,b]=F.at(s),g=i&1?1:-1,q=g*(w(s)+7*z);c.save();c.transform(a,b,-b,a,x-b*q,y+a*q);c.beginPath();c.roundRect(-5.2*z,-15*z,10.4*z,30*z,4*z);c.fill();c.restore()}
  if(s0!=null&&s0>=0&&s0<=1){const[x,y,a,b]=F.at(s0);slider(x,y,Math.atan2(b,a),z*1.15,o.sc??C,o.sk??K,o.sw??0)}}
function slider(x,y,r,z,col,k,sw){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);c.fillStyle=k;c.beginPath();c.roundRect(-40,-37,84,74,22);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(-32,-29,68,58,16);c.fill();
  c.rotate(sw);c.fillStyle=k;c.beginPath();c.roundRect(-150,-21,150,42,21);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(-142,-13,134,26,13);c.fill();c.fillStyle=k;c.beginPath();c.roundRect(-128,-5,60,10,5);c.fill();c.restore()}
const gapPath=(P,w)=>{const F=frame_(P);c.beginPath();for(const g of[1,-1])for(let j=0;j<=60;j++){const s=g>0?j/60:1-j/60,[x,y,a,b]=F.at(s),q=g*w(s);c[(g>0&&!j)?'moveTo':'lineTo'](x-b*q,y+a*q)}c.closePath()};
// ---------- forme
const fill=col=>{c.fillStyle=col;c.fillRect(-W,-H,3*W,3*H)};
const disc=(x,y,r,col)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()};
const rr=(x,y,w,h,r,col)=>{if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));c.fillStyle=col;c.fill()};
const poly=(p,col)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(col){c.fillStyle=col;c.fill()}};
const at=(x,y,s,r,g)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);g();c.restore()};
// parola intera: a = patch pull unroll fold zip drop ; out = uscita
function T(t,s,t0,x,y,w,h,col,a='patch',o={}){
  t0-=.05;if(t<=t0||(o.out&&t>=o.out+.03))return;const p=xo(t,t0,o.d??.26),ls=word(s,x,y,w,h,o),x0=ls.x0,x1=ls.x1,cy=ls.cy,hh=ls.h,q=o.out?xi(t,o.out-.05,.08):0,ty=(col,fn)=>type(ls,col,t,{...o,fn:fn||o.fn});
  c.save();if(q>0){c.translate(0,cy);c.scale(1,1-q);c.translate(0,-cy)}
  if(p>=1)ty(col);
  else if(a==='patch'){const mx=(x0+x1)/2;c.translate(mx,cy);c.rotate((1-p)*(o.r??-.14));const z=1+.55*(1-p);c.scale(z,z);c.translate(-mx,-cy);ty(col)}
  else if(a==='pull'){const g=o.dir??1,b=g>0?x0:x1;ty(col,(X,Y)=>[b+(X-b)*lerp(.06,1,p)+(cy-Y)*(1-p)*.9*g,Y])}
  else if(a==='unroll'){const X=lerp(x0-30,x1+40,p);c.save();c.beginPath();c.rect(x0-60,cy-hh,X-x0+60,hh*2);c.clip();ty(col);c.restore();rr(X-26*(1-p)-14,cy-hh*.62,40*(1-p)+16,hh*1.24,30,col)}
  else if(a==='fold'){c.save();c.beginPath();c.rect(-W,cy-hh,3*W,hh);c.clip();ty(col);c.restore();const k=lerp(-1,1,io(p,0,1));c.save();c.translate(0,cy);c.scale(1,k);c.translate(0,-cy);c.beginPath();c.rect(-W,cy,3*W,hh);c.clip();ty(k<0?(o.bk??Q):col);c.restore()}
  else if(a==='drop'){ty(col,(X,Y,l)=>{const e=xo(t,t0+l.i*.012,.22);return[X,l.by+(Y-l.by)*lerp(1.9,1,e)-(1-e)*(hh+H*.6)]})}
  else if(a==='zip'){sub(ls);const u=io(t,t0,o.d??.26),XP=lerp(x0-120,x1+80,u),g=X=>Math.min(150,Math.max(0,X-XP)*.5);
    for(const s of[-1,1]){c.save();c.beginPath();c.moveTo(x0-90,cy+s*H);for(let i=0;i<=40;i++){const X=lerp(x0-90,x1+90,i/40);c.lineTo(X,cy+s*g(X))}c.lineTo(x1+90,cy+s*H);c.closePath();c.clip();ty(col,(X,Y)=>[X,Y+s*g(X)]);c.restore()}
    if(u<1)zip([[x0-60,cy],[x1+60,cy]],s=>g(lerp(x0-60,x1+60,s)),(XP-x0+60)/(x1-x0+120),{z:.8,tc:o.zc??N,sc:o.zs??C})}
  c.restore()}
