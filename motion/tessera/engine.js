// UNA SOLA TESSERA — motore. Tutto (parole e figure) è fatto di tessere: rettangoli con 4 angoli 0..1. Funzione pura di t.
const W=1920,H=1080,CX=960,CY=540;
const P='#00444B',L='#D8F53A',R='#FF3B66',K='#0A0B0D',N='#F5F2EA'; // petrolio, lime, lampone + nero e bianco
const BEAT=60/108,PH=.01,DUR=36*BEAT,TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,lerp=(a,b,u)=>a+(b-a)*u;
const xo=(t,a,d)=>{const u=cl((t-a)/d);return u>=1?1:(1-Math.pow(2,-10*u))/(1-Math.pow(2,-10))};
const xi=(t,a,d)=>{const u=cl((t-a)/d);return (Math.pow(2,10*u)-1)/1023};
const io=(t,a,d)=>{const u=cl((t-a)/d);return u<.5?8*u**4:1-Math.pow(-2*u+2,4)/2};
const sp=(t,a,w=22)=>{const u=Math.max(0,t-a)*w;return 1-(1+u)*Math.exp(-u)};
const bi=t=>Math.floor((t-PH)/BEAT+1e-6),bp=t=>(t-PH)/BEAT-bi(t),pulse=t=>Math.exp(-Math.max(0,bp(t))*4.5);
const stp=(t,k=12,d=BEAT)=>{const x=(t-PH)/d,f=Math.floor(x+1e-6);return f+1-Math.exp(-(x-f)*d*k)};
const hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let c;
// tessera: [x,y,w,h,colore,tl,tr,br,bl,rot]
const T=(x,y,w,h,col,a=0,b=0,d=0,e=0,r=0)=>[x,y,w,h,col,a,b,d,e,r];
const disc=(x,y,r,col)=>T(x-r,y-r,2*r,2*r,col,.5,.5,.5,.5);
function tile(q){let[x,y,w,h,col,a,b,d,e,r]=q;if(w<.4||h<.4)return;c.fillStyle=col;
  if(!a&&!b&&!d&&!e&&!r){c.fillRect(x-.35,y-.35,w+.7,h+.7);return}
  c.save();c.translate(x+w/2,y+h/2);if(r)c.rotate(r);w+=.7;h+=.7;const X=w/2,Y=h/2,k=.5523;
  // angolo positivo = quarto di cerchio, negativo = taglio in diagonale
  const A=Math.abs(a),B=Math.abs(b),D=Math.abs(d),E=Math.abs(e),go=(s,x1,y1,x2,y2,x3,y3)=>s>0?c.bezierCurveTo(x1,y1,x2,y2,x3,y3):c.lineTo(x3,y3);
  c.beginPath();c.moveTo(-X+A*w,-Y);c.lineTo(X-B*w,-Y);go(b,X-B*w*(1-k),-Y,X,-Y+B*h*(1-k),X,-Y+B*h);
  c.lineTo(X,Y-D*h);go(d,X,Y-D*h*(1-k),X-D*w*(1-k),Y,X-D*w,Y);c.lineTo(-X+E*w,Y);go(e,-X+E*w*(1-k),Y,-X,Y-E*h*(1-k),-X,Y-E*h);
  c.lineTo(-X,-Y+A*h);go(a,-X,-Y+A*h*(1-k),-X+A*w*(1-k),-Y,-X+A*w,-Y);c.closePath();c.fill();c.restore()}
// ---------- alfabeto modulare 5 righe; angoli tondi: 'riga colonna angolo' (0 as,1 ad,2 bd,3 bs)
const F={A:['###,#.#,###,#.#,#.#','000 021'],B:['###,#.#,###,#.#,###','021 122 321 422'],C:['###,#..,#..,#..,###','000 021 422 403'],D:['###,#.#,#.#,#.#,###','021 422'],
E:['###,#..,###,#..,###',''],F:['###,#..,###,#..,#..',''],G:['###,#..,#.#,#.#,###','000 021 422 403'],I:['#,#,#,#,#',''],L:['#..,#..,#..,#..,###','403'],
M:['#####,#.#.#,#.#.#,#.#.#,#.#.#','000 041'],N:['###,#.#,#.#,#.#,#.#','021'],O:['###,#.#,#.#,#.#,###','000 021 422 403'],P:['###,#.#,###,#..,#..','021 222'],
Q:['###.,#.#.,#.#.,#.#.,####','000 021 403'],R:['###,#.#,##.,#.#,#.#','021 122 321'],S:['###,#..,###,..#,###','000 203 221 422'],T:['###,.#.,.#.,.#.,.#.',''],
U:['#.#,#.#,#.#,#.#,###','422 403'],V:['#.#,#.#,#.#,#.#,###','403 422'],'2':['###,..#,###,#..,###','021 222 200'],'4':['#.#,#.#,###,..#,..#','203'],'7':['###,..#,..#,..#,..#','021'],'/':['..#,..#,.#.,#..,#..','']};
for(const k in F){const[g,r]=F[k];F[k]={g:g.split(','),w:g.split(',')[0].length,r:{}};for(const q of r.trim().split(' '))if(q)F[k].r[q.slice(0,2)]=[...(F[k].r[q.slice(0,2)]||[]),+q[2]]}
const base={'Ò':'O','À':'A'};
// parola -> tessere, sempre larga w e alta h; righe e colonne si gonfiano a ogni battito
function word(s,x,y,w,h,col,t,o={}){
  const G=.3,ac=/[ÒÀ]/.test(s),A=o.amp??.75,b=bp(t),wr=-.6+5.6*b,wc=-.15+1.4*b;let U=0;const lw=[],n=s.length;
  for(let i=0;i<n;i++){const ch=s[i],u=ch===' '?1.35:F[base[ch]||ch].w+(i<n-1&&s[i+1]!==' '?G:0),z=1+(o.cw??.3)*Math.exp(-((((i+.5)/n-wc)/.16)**2));lw.push(z);U+=u*z}
  const cw=w/U,top=ac?h*.17:0,rw=[0,1,2,3,4].map(j=>1+A*Math.exp(-(((j-wr)/.75)**2))),S=rw.reduce((a,b)=>a+b),rh=rw.map(v=>v/S*(h-top)),out=[];let X=x;
  for(let i=0;i<n;i++){const ch=s[i],z=lw[i]*cw;if(ch===' '){X+=1.35*z;continue}const f=F[base[ch]||ch];let Y=y+top;
    for(let j=0;j<5;j++){for(let k=0;k<f.w;k++)if(f.g[j][k]==='#'){const r=[0,0,0,0];for(const q of f.r[''+j+k]||[])r[q]=ch==='V'?-.98:.98;const q=T(X+k*z,Y,z,rh[j],col,...r);q.i=(i+.5)/n;q.j=j;q.k=k;out.push(q)}Y+=rh[j]}
    if(base[ch]){const q=T(X+z*.9,y,z*1.2,h*.125,col,0,.98,0,0);q.i=(i+.5)/n;q.j=-1;out.push(q)}
    X+=(f.w+(i<n-1&&s[i+1]!==' '?G:0))*z}
  if(o.acc){const B=bi(t);out.forEach((q,m)=>{if(hash(m*3+B*17)<.09)q[4]=o.acc})}
  return out}
const mixT=(a,b,u,m)=>{const e=m==='man'?[cl(u*2),cl(u*2-1)]:[u,u];if(m==='man'){e[0]=io(e[0],0,1);e[1]=io(e[1],0,1)}
  const w=lerp(a[2],b[2],e[1]),h=lerp(a[3],b[3],e[1]),x=lerp(a[0]+a[2]/2,b[0]+b[2]/2,e[0])-w/2,y=lerp(a[1]+a[3]/2,b[1]+b[3]/2,e[1])-h/2,o=[x,y,w,h,u<.5?a[4]:b[4]];for(let i=5;i<10;i++)o.push(lerp(a[i],b[i],u));return o};
const ord=A=>A.map((q,i)=>[q[0]+q[1]*.35,i]).sort((a,b)=>a[0]-b[0]).map(q=>A[q[1]]);
// le tessere di A vanno a comporre B
function flow(A,B,t,t0,d,m){if(!A.length&&!B.length)return;
  if(!A.length)A=B.map(q=>[q[0]+q[2]/2,q[1]+q[3]/2,0,0,...q.slice(4)]);else if(!B.length)B=A.map(q=>[q[0]+q[2]/2,q[1]+q[3]/2,0,0,...q.slice(4)]);
  const a=ord(A),b=ord(B),n=Math.max(a.length,b.length);
  for(let i=0;i<n;i++){const D=d*.45*(m==='man'?hash(i):i/n),u=m==='man'?cl((t-t0-D)/(d*.55)):io(t,t0+D,d*.55);tile(mixT(a[Math.floor(i*a.length/n)],b[Math.floor(i*b.length/n)],u,m))}}
