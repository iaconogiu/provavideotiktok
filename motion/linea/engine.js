// UNA SOLA LINEA — motore: tutto è funzione pura di t. Nessuno stato tra i fotogrammi.
const W=1920,H=1080,CX=960,CY=540;
const B='#4A0A1C',S='#9FD4FF',O='#FF6A1F',K='#0B0A0C',N='#FFF6EA'; // bordeaux, azzurro, arancio + nero e bianco
const BEAT=60/136,PH=.25,DUR=86*BEAT;
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,u)=>a+(b-a)*u;
const xo=(t,a,d)=>{const u=cl((t-a)/d);return u>=1?1:(1-Math.pow(2,-10*u))/(1-Math.pow(2,-10))};
const xi=(t,a,d)=>{const u=cl((t-a)/d);return (Math.pow(2,10*u)-1)/1023};
const io=(t,a,d)=>{const u=cl((t-a)/d);return u<.5?8*u**4:1-Math.pow(-2*u+2,4)/2};
const sp=(t,a,w=22)=>{const u=Math.max(0,t-a)*w;return 1-(1+u)*Math.exp(-u)};
const bi=t=>Math.floor((t-PH)/BEAT),bp=t=>(t-PH)/BEAT-bi(t),pulse=t=>Math.exp(-bp(t)*4.5);
const stp=(t,k=14)=>bi(t)+1-Math.exp(-bp(t)*BEAT*k); // conta i battiti a scatti morbidi
const hash=i=>{const s=sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let c;
// ---------- tipografia: larghezza x peso
const m3=(m,a)=>a<=1?lerp(m[0],m[1],a):lerp(m[1],m[2],a-1),TR=.05,SPC=.3;
const nat=(s,a)=>{let w=-TR;for(const ch of s)w+=ch===' '?SPC:m3(GL[ch].a,a)+TR;return w};
function word(s,x,y,w,h,o={}){
  let a,xs=1,hh=h;const r=w/h,n0=nat(s,0),n2=nat(s,2),mn=o.mn??.55,mx=o.mx??1.5,al=o.al??0;
  if(r<n0){a=0;xs=r/n0;if(xs<mn){xs=mn;hh=w/(n0*mn)}}else if(r>n2){a=2;xs=Math.min(mx,r/n2)}
  else{let l=0,u=2;for(let i=0;i<16;i++){a=(l+u)/2;nat(s,a)<r?l=a:u=a}}
  const tw=nat(s,a)*hh*xs,ox=x+(w-tw)*al,by=y+h/2+hh/2,out=[],j=Math.min(1,Math.floor(a)),f=a-j,n=s.length;let p=0;
  for(let i=0;i<n;i++){if(s[i]===' '){p+=SPC;continue}
    const g=GL[s[i]],adv=m3(g.a,a),wg=cl(o.wf?o.wf((i+.5)/n,i):1),dx=(adv-lerp(m3(g.b,a),adv,wg))/2,cs=[];
    for(let q=0;q<g.c[0].length;q++){const A=g.c[j][q],D=g.c[j+1][q],a1=g.d[j][q],d1=g.d[j+1][q],pt=new Array(A.length);
      for(let k=0;k<A.length;k++){const v=lerp(lerp(a1[k],d1[k],f),lerp(A[k],D[k],f),wg);pt[k]=k&1?by+v*hh:ox+(p+dx+v)*hh*xs}cs.push(pt)}
    out.push({i,x:ox+(p+adv/2)*hh*xs,y:by-hh/2,w:adv*hh*xs,h:hh,by,cs});p+=adv+TR}
  return out}
function type(ls,col,fn){c.beginPath();for(const l of ls)for(const p of l.cs){for(let k=0;k<p.length;k+=2){let X=p[k],Y=p[k+1];if(fn)[X,Y]=fn(X,Y,l);k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}c.fillStyle=col;c.fill()}
const breath=t=>{const w=-.3+1.6*bp(t);return u=>1-.62*Math.exp(-((u-w)**2)/.022)}; // onda di peso, una per battito
// parola intera con ingresso a: cut slit roll thin up tall side ; out = istante d'uscita
function T(t,s,t0,x,y,w,h,col,a='cut',o={}){
  t0-=.03;if(t<t0||(o.out&&t>o.out+.14))return;
  const p=xo(t,t0,o.d??.3),br=o.nb?()=>1:breath(t),cy=y+h/2;let q=o.out?xi(t,o.out,.14):0;
  const wf=a==='thin'?(u,i)=>Math.min(br(u),xo(t,t0+.02+i*.02,.34)):br,ls=word(s,x,y,w,h,{...o,wf});
  const F=o.fn;let fn=F;
  if(a==='slit')fn=(X,Y,l)=>{Y=cy+(Y-cy)*p;return F?F(X,Y,l):[X,Y]};
  if(a==='roll'){const A=(1-p)*1.5,ca=cos(A),sa=sin(A);fn=(X,Y,l)=>{const z=1+.5*sa*(Y-cy)/h;Y=cy+(Y-cy)*ca+sa*h*.75;X=x+w/2+(X-x-w/2)*z;return F?F(X,Y,l):[X,Y]}}
  if(a==='tall')fn=(X,Y,l)=>{const b=y+h;Y=b+(Y-b)*lerp(.05,1,p)*(1+.9*sin(Math.min(1,p)*Math.PI));return F?F(X,Y,l):[X,Y]};
  if(a==='side'){const D=(o.dir??-1)*(1-p)*1500;fn=(X,Y,l)=>{X+=D*(1+.25*(Y-cy)/h);return F?F(X,Y,l):[X,Y]}}
  c.save();
  if(q>0){c.translate(0,cy);c.scale(1,1-q);c.translate(0,-cy)}
  if(a==='cut'&&p<.999){const n=5,H0=y-h*.35,HH=h*1.5/n;for(let i=0;i<n;i++){c.save();c.beginPath();c.rect(-50,H0+i*HH,W+100,HH+.7);c.clip();type(ls,col,(X,Y,l)=>{X+=(i%2?1:-1)*(1-p)*1250;return F?F(X,Y,l):[X,Y]});c.restore()}}
  else if(a==='up'&&p<.999){c.beginPath();c.rect(-50,y-h*.4,W+100,h*1.45);c.clip();type(ls,col,(X,Y,l)=>{Y+=(1-xo(t,t0+l.i*.012,.3))*h*1.5;return F?F(X,Y,l):[X,Y]})}
  else type(ls,col,fn);
  c.restore()}
// ---------- la linea: sempre M punti, ogni forma è la stessa linea ridisposta
const M=300;
class Pen{constructor(){this.p=[]}
  m(x,y){this.p.push([x,y]);return this}
  l(...a){for(let i=0;i<a.length;i+=2)this.p.push([a[i],a[i+1]]);return this}
  c(a,b,d,e,x,y){const[X,Y]=this.p[this.p.length-1];for(let i=1;i<=24;i++){const t=i/24,u=1-t;this.p.push([u*u*u*X+3*u*u*t*a+3*u*t*t*d+t*t*t*x,u*u*u*Y+3*u*u*t*b+3*u*t*t*e+t*t*t*y])}return this}
  a(x,y,rx,ry,a0,a1){const n=Math.ceil(Math.abs(a1-a0)*14)+2;for(let i=0;i<=n;i++){const q=lerp(a0,a1,i/n);this.p.push([x+rx*cos(q),y+ry*sin(q)])}return this}
  e(){const p=this.p,d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
    const L=d[d.length-1],o=[];let j=1;for(let i=0;i<M;i++){const s=L*i/(M-1);while(j<p.length-1&&d[j]<s)j++;const u=cl((s-d[j-1])/((d[j]-d[j-1])||1));o.push([lerp(p[j-1][0],p[j][0],u),lerp(p[j-1][1],p[j][1],u)])}return o}}
const pen=()=>new Pen;
const trf=(P,x,y,s=1,r=0,sx=1,sy=1)=>{const C=cos(r),Z=sin(r);return P.map(([a,b])=>{a*=s*sx;b*=s*sy;return[x+a*C-b*Z,y+a*Z+b*C]})};
function morph(A,D,t,t0,d){return A.map((a,i)=>{const u=io(t,t0+d*.4*i/M,d*.6);return[lerp(a[0],D[i][0],u),lerp(a[1],D[i][1],u)]})}
const way=(P,close)=>{c.beginPath();P.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close)c.closePath()};
const ink=(P,col,lw,close)=>{way(P,close);c.strokeStyle=col;c.lineWidth=lw;c.lineCap=c.lineJoin='round';c.stroke()};
const area=(P,col)=>{way(P,1);c.fillStyle=col;c.fill()};
const inside=(P,g)=>{c.save();way(P,1);c.clip();g();c.restore()};
const fill=col=>{c.fillStyle=col;c.fillRect(-W,-H,3*W,3*H)};
const disc=(x,y,r,col)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()};
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
