// UNA SOLA BANCONOTA — motore: tutto è funzione pura di t. Nessuno stato tra i fotogrammi.
const W=1920,H=1080,CX=960,CY=540;
const G='#0FBF5B',P='#FF9AD5',U='#5A2BFF',K='#0A0A0A',N='#F6F2E9';
const BEAT=60/140,PH=.13,DUR=44*60/140;
const beat=k=>PH+BEAT*k;
// ---------- easing (funzioni del tempo)
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,u)=>a+(b-a)*u;
const xo=(t,a,d)=>{const u=cl((t-a)/d);return u>=1?1:(1-Math.pow(2,-10*u))/(1-Math.pow(2,-10))};
const xi=(t,a,d)=>{const u=cl((t-a)/d);return u<=0?0:(Math.pow(2,10*u)-1)/1023};
const io=(t,a,d)=>{const u=cl((t-a)/d);return u<.5?16*u**5:1-Math.pow(-2*u+2,5)/2};
const sp=(t,a,w=22)=>{const u=Math.max(0,t-a)*w;return 1-(1+u)*Math.exp(-u)}; // molla smorzata critica
const pulse=(t,k0=-1,k1=99)=>{const k=Math.floor((t-PH)/BEAT);if(k<k0||k>k1)return 0;return Math.exp(-(t-beat(k))*9)};
const hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
let c; // contesto corrente
// ---------- tipografia: contorni interpolati sull'asse larghezza
const mix=(m,a)=>a<=1?lerp(m[0],m[1],a):lerp(m[1],m[2],a-1);
const TR=.06;
const kn=(p,a)=>(KN[p]||0)*(a<1?lerp(.2,1,a):1);
function nat(s,a){let w=0;for(let i=0;i<s.length;i++){w+=s[i]===' '?.34:mix(GL[s[i]].a,a)+TR;if(i<s.length-1)w+=kn(s[i]+s[i+1],a)}return w-TR-.09}
// parola adattata a un box w×h -> lettere con punti assoluti
function word(s,x,y,w,h,o={}){
  if(h<=.5||w<=1)return[];
  const mn=o.mn??.74,mx=o.mx??9,al=o.al??.5;let a,xs=1,hh=h;const r=w/h,n0=nat(s,0),n2=nat(s,2);
  if(r<n0){a=0;xs=r/n0;if(xs<mn){xs=mn;hh=w/(n0*mn)}}
  else if(r>n2){a=2;xs=Math.min(mx,r/n2)}
  else{let l=0,u=2;for(let i=0;i<18;i++){a=(l+u)/2;nat(s,a)<r?l=a:u=a}}
  const tw=nat(s,a)*hh*xs,ox=x+(w-tw)*al,by=y+h/2+hh/2+(o.va??0)*(h-hh)/2;
  const out=[];let p=-.045;
  const m=[];let q0=0,q1=0;const wv=o.wv;
  for(let i=0;i<s.length;i++){const d=s[i]===' '?.34:mix(GL[s[i]].a,a)+TR;const g=wv==null||s.length<2?1:1+.42*Math.exp(-(((i+.5)/s.length-wv)**2)/.02);m.push(g);q0+=d;q1+=d*g}
  for(let i=0;i<s.length;i++)m[i]*=q0/q1;
  for(let i=0;i<s.length;i++){
    if(s[i]===' '){p+=.34*m[i];continue}
    const g=GL[s[i]],z=m[i],adv=mix(g.a,a)*z,cs=[],j=Math.min(1,Math.floor(a)),f=a-j;
    for(let q=0;q<g.c[0].length;q++){const M=g.c[j][q],n=g.c[j+1][q],pt=new Array(M.length);
      for(let k=0;k<M.length;k+=2){pt[k]=ox+(p+(M[k]+(n[k]-M[k])*f)*z)*hh*xs;pt[k+1]=by+(M[k+1]+(n[k+1]-M[k+1])*f)*hh}cs.push(pt)}
    out.push({ch:s[i],i,x:ox+(p+adv/2)*hh*xs,y:by-hh/2,w:adv*hh*xs,h:hh,by,cs});
    p+=adv+TR*z+kn(s[i]+s[i+1],a)}
  return out}
function trace(ls,fn){c.beginPath();for(const l of ls)for(const p of l.cs){for(let k=0;k<p.length;k+=2){let X=p[k],Z=p[k+1];if(fn)[X,Z]=fn(X,Z,l);k?c.lineTo(X,Z):c.moveTo(X,Z)}c.closePath()}}
const type=(ls,col,fn)=>{trace(ls,fn);c.fillStyle=col;c.fill()};
const wave=t=>-.35+1.7*(((t-PH)/BEAT%1+1)%1);
// colonna elastica: ogni riga cresce quando la parola viene cantata e schiaccia le altre
function rows(t,L,x,y,w,h,col,o={}){
  const g=o.g??26,v=L.map(l=>(l.w??1)*sp(t,l.t,o.k??26)*(1-(l.out!=null?sp(t,l.out,o.k??26):0))*(l.f?l.f(t):1));
  const S=v.reduce((a,b)=>a+b,0);if(S<=0)return;
  const nn=v.reduce((a,b)=>a+Math.min(1,b),0),end=L.every(l=>l.out!=null)?Math.min(1,nn):1;
  let yy=y+(o.anc??.5)*h*(1-end);
  L.forEach((l,i)=>{const hh=h*end*v[i]/S;if(v[i]>.004){const gg=g*Math.min(1,v[i]);
    const ac=/[ÉÒ]/.test(l.s)?(hh-gg)*.24:0;if(hh>gg+1)type(word(l.s,x,yy+gg/2+ac,w,hh-gg-ac,{al:o.al,mn:o.mn,mx:o.mx,wv:wave(t)}),l.c||col,o.fn)}yy+=hh})}
// ---------- forme
const fill=col=>{c.fillStyle=col;c.fillRect(0,0,W,H)};
const disc=(x,y,r,col)=>{if(r<=0)return;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()};
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const rr=(x,y,w,h,r,col)=>{if(w<=0||h<=0)return;c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));c.fillStyle=col;c.fill()};
const poly=(p,col)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(col){c.fillStyle=col;c.fill()}};
const clip=(f,g)=>{c.save();f();c.clip();g();c.restore()};
