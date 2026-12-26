// UN SOLO CERCHIO — tutto è funzione pura di t. Nessuno stato tra i fotogrammi.
const W=1920,H=1080,CX=960,CY=540;
const Y='#FFC21A',R='#FF3B1D',B='#1D2BFF',K='#0A0A0A',P='#F6F2E9';
const BEAT=.6175,PH=.42,DUR=20.38,R0=150;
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
const TR=.035;
function nat(s,a){let w=0;for(let i=0;i<s.length;i++){w+=s[i]===' '?.34:mix(GL[s[i]].a,a)+TR;if(i<s.length-1)w+=KN[s[i]+s[i+1]]||0}return w-TR-.09}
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
    p+=adv+TR*z+(KN[s[i]+s[i+1]]||0)}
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
// arco: rettangolo con testa semicircolare (h=2r -> cerchio quando k=0)
function arch(x,base,hw,h,col,k=1){const top=base-h,rad=hw;c.beginPath();c.moveTo(x-hw,top+rad);c.arc(x,top+rad,rad,Math.PI,0);
  const b=base;const q=rad*(1-k);c.lineTo(x+hw,b-q);if(q>.5)c.arc(x,b-q,rad,0,Math.PI*.5);c.lineTo(x+hw*k*1,b);c.lineTo(x-hw*k,b);if(q>.5)c.arc(x,b-q,rad,Math.PI*.5,Math.PI);else c.lineTo(x-hw,b);c.closePath();c.fillStyle=col;c.fill()}

// ===== 1. IL SOLE / MI CIECA / IL SUO EX / MI CERCA
function s1(t){
  const boom=xi(t,.60,.18)+0,rs=R0*(1+.10*pulse(t,0,0)),sh=io(t,2.10,.17);
  const e=sp(t,.17,24),tw=1560,x0=180;
  // la O di SOLE è il sole: il box della O viene misurato e la camera si sposta
  const ls=word('IL SOLE',x0,CY-R0,tw,R0*2,{mn:.9});const o=ls.find(l=>l.ch==='O');
  const sx=lerp(CX,o.x,e);
  let r=lerp(rs,1500,boom),dx=lerp(sx,CX,boom);
  const inner=()=>rows(t,[{s:'MI CIECA',t:.55,out:1.42},{s:'IL SUO',t:1.42,out:2.13,w:.55},{s:'EX',t:1.76,out:2.13,w:1.5},{s:'MI CERCA',t:2.13,out:2.60}],70,60,W-140,H-120,arguments_col,{k:30,mn:.6});
  let arguments_col=Y;
  fill(K);
  if(t>2.05)inner();
  if(t<.8){for(const l of ls){if(l.ch==='O')continue;const d=sp(t,.17+.018*Math.abs(l.i-4),26);
    type([l],P,(X,Z)=>[lerp(CX,X,d),CY+(Z-CY)*d])}}
  if(t>=2.10){const u=io(t,2.24,.34);r=lerp(1500,400,sh);r=lerp(r,300,io(t,2.42,.16));
    dx=lerp(lerp(CX,420,sh),1500,u);dx=lerp(dx,1400,io(t,2.42,.16));}
  const dy=lerp(CY,430,io(t,2.42,.16));
  disc(dx,dy,r,Y);
  if(t>.62){clip(()=>{c.beginPath();c.arc(dx,dy,r,0,7)},()=>{arguments_col=K;inner()})}
}
// ===== 2. MONTARMI LA TESTA / QUELLO CHE MI RESTA
function head(t){
  const big=1+.16*sp(t,3.24,20),x=1400,y=430;
  c.save();c.translate(x,1080);c.scale(big,big);c.translate(-x,-1080);
  const nk=sp(t,2.70,24),jw=sp(t,2.86,24),ns=sp(t,2.98,24),er=sp(t,3.10,24),ey=sp(t,3.24,30);
  rect(1390,lerp(1100,640,nk),240,460,R);                                   // collo
  rect(1165,lerp(1100,430,jw),226,340,P);                                   // mascella
  const nx=lerp(170,0,ns);poly([[1140+nx,330],[1000+nx,580],[1200+nx,580]],P); // naso
  const lift=(sp(t,3.24,30)-sp(t,beat(5),16))*120;                          // la calotta si apre a tempo
  if(lift<1.5)disc(x,y,300,Y);else{
  c.beginPath();c.arc(x,y,300,0,Math.PI);c.fillStyle=Y;c.fill();
  rect(1105,430-lift,590,lift+1,K);
  c.beginPath();c.arc(x,y-lift,300,Math.PI,0);c.fillStyle=Y;c.fill()}
  disc(1450,500,64*er,R);disc(1225,505,36*ey,K);
  c.restore();
}
function s2(t){
  const bars=[];const n=6;
  const bg=()=>{fill(B);};
  // lo schermo stesso viene montato a fette
  const under=t<3;if(under){s1(Math.min(t,2.7))}
  for(let i=0;i<n;i++){const u=xo(t,2.58+.025*((i*5)%n),.24),y=i*H/n;if(u<=0)continue;const s=i%2?1:-1;rect(s*W*(1-u),y,W,H/n+1,B)}
  if(under)disc(1400,430,300,Y);
  const N=9,keep=6,y0=60,hh=(H-y0)/N;
  const lastU=io(t,4.50,.22);
  if(t<3.92)head(t);
  else for(let i=0;i<N;i++){
    const u=xi(t,3.92+.055*((i*4)%N),.24);if(i===keep)continue;if(u>=1)continue;
    c.save();c.beginPath();c.rect(0,i?y0+i*hh:0,W,hh+(i?1:y0));c.clip();c.translate(1000*u,0);head(t);c.restore();
  }
  if(t>=3.92){const y=y0+keep*hh;
    if(lastU<1){c.save();c.beginPath();c.rect(0,y,W,hh);c.clip();head(t);c.restore()}
    if(lastU>0){const a=lerp(1400,0,lastU),b=lerp(1660,W,lastU);rect(a,lerp(y,800,lastU),b-a,lerp(hh,110,lastU),Y)}}
  // il testo passa da colonna a tutta larghezza
  const wd=lerp(900,W-140,io(t,4.44,.24)),ht=lerp(H-160,660,lastU);
  rows(t,[{s:'MONTARMI',t:2.62,out:3.94,w:1},{s:'LA TESTA',t:3.24,out:3.94,w:1.5},{s:'QUELLO',t:3.92,out:4.54},{s:'CHE',t:4.23,out:4.54,w:1.2},{s:'MI RESTA',t:4.52}],
    70,80,wd,ht,P,{al:0,mx:2.2,mn:.56});
}
// ===== 3. la stanza 3D
const NEAR=40;
function cam3(t){
  const a=v=>io(t,v,.24);
  const yaw=(Math.PI/2)*(a(5.27)+a(5.70)+a(6.08)+a(6.42));
  const back=760*io(t,6.60,.34)-1200*xi(t,7.04,.24);
  return{yaw,back,h:0}}
function pr(v,k){let x=v[0],y=v[1],z=v[2];const s=Math.sin(k.yaw),q=Math.cos(k.yaw);return[x*q-z*s,y,x*s+z*q+k.back]}
function face(p3,k){const p=p3.map(v=>pr(v,k)),o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];
    if(a[2]>=NEAR)o.push(a);if((a[2]>=NEAR)!==(b[2]>=NEAR)){const u=(NEAR-a[2])/(b[2]-a[2]);o.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u),NEAR])}}
  return o.map(v=>[CX+v[0]*1000/v[2],CY+v[1]*1000/v[2]])}
const seen=(i,k)=>{const a=i*Math.PI/2;return -k.back*(Math.sin(k.yaw)*Math.sin(a)+Math.cos(k.yaw)*Math.cos(a))<1000};
const TOP=-560,FL=260;
// parete i: coordinate locali u∈[-1000,1000], y
const wall=i=>(u,y)=>{const s=Math.sin(i*Math.PI/2),q=Math.cos(i*Math.PI/2);return[u*q+1000*s,y,-u*s+1000*q]};
function wtype(ls,col,i,k){const f=wall(i);c.beginPath();for(const l of ls)for(const p of l.cs){const v=[];for(let j=0;j<p.length;j+=2)v.push(f(p[j],p[j+1]));const q=face(v,k);if(q.length>2){q.forEach((s,n)=>n?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1]));c.closePath()}}c.fillStyle=col;c.fill()}
function drop(i,t){const gx=i%6,gz=Math.floor(i/6);const t0=6.86+.010*((i*7)%30);const u=sp(t,t0,20);
  return{x:-800+gx*320,z:800-gz*200,y:lerp(-1500,FL-78,u),t0,u}}
function s3(t,balls=true){
  const k=cam3(t);
  fill(K);
  const fd=FL+700*xi(t,7.04,.24);const F=[[-1000,fd,-1000],[1000,fd,-1000],[1000,fd,1000],[-1000,fd,1000]];
  const g=[[B,P],[R,K],[P,B],[K,Y]];
  for(let i=0;i<4;i++){if(!seen(i,k))continue;const f=wall(i);const p=face([f(-1000,TOP),f(1000,TOP),f(1000,FL),f(-1000,FL)],k);if(p.length>2)poly(p,g[i][0])}
  const p=face(F,k);if(p.length>2)poly(p,Y);
  const T=[['QUANTO',5.03,0],['STAVAMO',5.33,1],['BENE',5.76,2],['IN UNA',6.13,3]];
  const y0=-470,h0=640;
  for(const[s,t0,i]of T){if((i===0&&t>6.2)||!seen(i,k))continue;const u=sp(t,t0-.06,30);wtype(word(s,-880,y0+h0*(1-u)/1,1760,h0*u,{mn:.7}),g[i][1],i,k)}
  if(balls&&t>6.8)for(let i=0;i<30;i++){const s=ball(i,t);disc(s.x,s.y,s.r,s.c)}
  if(t>6.2){const a=sp(t,6.84,28),z=1-sp(t,7.10,40);if(a<.99)wtype(word('CAMERA',-880,y0,1760,h0*(1-a),{}),P,0,k);if(a>.01)wtype(word('IN TRENTA',-900,y0+h0*(1-a),1800,h0*a*z,{mn:.7}),P,0,k)}
  if(t<5.3){const u=sp(t,4.98,30);if(u<.99){const l=word('MI RESTA',70-960,80-540,W-140,660*(1-u),{al:0,mx:2.2});wtype(l,P,0,k)}}
  if(k.back<-900)fill(B);
}
function ball(i,t){const d=drop(i,t),k=cam3(Math.min(t,7.12)),v=pr([d.x,d.y,d.z],k),s=1000/v[2];
  return{x:CX+v[0]*s,y:CY+v[1]*s,r:78*s,c:[P,R,K][(i*2+Math.floor(i/6))%3]}}
// ===== 4. FRETTA -> ADDORMENTARMI
const LH=36;
function s4(t){
  const lane=io(t,7.12,.26),night=t>8.1;
  if(t<7.30)s3(t,false);else fill(B);
  const vel=xo(t,7.2,.3);
  const stop=io(t,8.20,.16);
  const lanes=()=>{for(let i=0;i<30;i++){
    const b=ball(i,7.12),L=(i*11)%30,y=L*LH+LH/2,sp1=1900+hash(i)*2600;
    const len=lerp(0,260+hash(i+40)*900,vel),tt=t-7.12;
    let x=b.x-sp1*tt*tt*2.2/(1+tt*1.6);const span=W+1500;x=((x+700)%span+span)%span-700; if(tt<.14)x=b.x-sp1*tt*tt*2.2/(1+tt*1.6);
    const r=lerp(b.r,LH/2-3,lane),yy=lerp(b.y,y,lane);
    const col=b.c;
    rr(x-r,yy-r,len+2*r,2*r,r,col)}};
  lanes();
  // le scie nere si chiudono: è notte
  if(night)for(let L=0;L<30;L++){const u=xo(t,8.10+.05*hash(L+9),.18);if(u>0)rect(L%2?W*(1-u):0,L*LH,W*u,LH+1,K)}
  // testo in corsa
  const sk=lerp(0,.34,xo(t,7.3,.25))*(1-io(t,8.16,.12));
  if(t<8.36){const slide=(t-7.24)*-60;
    rows(t,[{s:'HO VOLUTO',t:7.20,out:7.72},{s:'AVERE',t:7.72,out:8.02},{s:'FRETTA',t:8.02,out:8.24}],240+slide,150,W-440,H-300,Y,{k:34,mn:.66,fn:(X,Z)=>[X-(Z-CY)*sk,Z]})}
  // luna
  if(t>8.18){
    const m=sp(t,8.22,18),big=io(t,9.10,.3),rise=io(t,9.74,.3);
    const x=lerp(lerp(2150,1430,m),CX,big),r=lerp(300,235,big)*(1+.05*pulse(t,13,15)),y=lerp(CY,330,big);
    const u=io(t,8.55,.62);
    disc(x,y,r,Y);clip(()=>{c.beginPath();c.arc(x,y,r+2,0,7)},()=>disc(x+lerp(2.2*r,.52*r,u)+2*r*io(t,9.98,.16),y-lerp(1.1*r,.22*r,u),r*1.0,K));
    rows(t,[{s:'ORA',t:8.24,out:9.08,w:1.2},{s:'SPERO',t:8.53,out:9.08},{s:'SOLO',t:8.73,out:9.08},{s:'DI',t:8.93,out:9.08,w:.9}],90,80,900,H-160,P,{al:0,mx:1.7,k:30});
    // le lettere si addormentano una dopo l'altra
    if(t>9.08){const en=sp(t,9.12,30),out=sp(t,9.74,32);
      const ls=word('ADDORMENTARMI',80,690,W-160,300,{mn:.7});
      for(const l of ls){const a=io(t,9.36+.024*l.i,.22)*Math.PI/2,s=Math.sin(a),q=Math.cos(a),f=1-.42*Math.sin(a);
        type([l],P,(X,Z)=>{let dx=(X-l.x)*f,dy=(Z-l.by)*f;const px=dx*q-dy*s,py=dx*s+dy*q;return[l.x-l.h*.5*f*s+px,l.by-(l.w*.5*s*f)+py-0+ (1-en)*420+out*460]})}
      rows(t,[{s:'IN FRETTA',t:9.74,out:10.01}],80,640,W-160,370,P,{k:32,mn:.7,anc:1})}
  }
}
// ===== 5. DRIP 1/1 -> grafico -> maglia
const NB=9,CW=W/NB;
function bars(t){ // colonne: {x,w,y0,y1,c}
  const A=[];const melt=t<11.05;
  for(let i=0;i<NB;i++){
    const h=[.50,.86,.40,1.0,.62,.92,.36,.78,.55][i];
    const d=xo(t,10.24+.03*((i*4)%NB),.5)*.55+.45*io(t,10.70+.02*((i*4)%NB),.34);
    let y0=-80,y1=120+h*820*d,w=lerp(150,170,d);
    // si staccano dal soffitto e diventano barre
    const f=io(t,10.98+.018*i,.26);
    const V=[[.16,.22,.18,.30,.26,.34,.30,.42,.38],[.20,.30,.26,.42,.38,.52,.48,.66,.60],[.24,.34,.36,.50,.50,.64,.68,.84,.96],[.30,.36,.46,.54,.64,.72,.80,.88,1.0]];
    let v=V[0][i];v=lerp(v,V[1][i],sp(t,11.24+.012*i,24));v=lerp(v,V[2][i],sp(t,11.63+.012*i,24));v=lerp(v,V[3][i],sp(t,beat(19)-.03,24));
    const ty=H-v*900;
    A.push({x:CW*(i+.5),w:lerp(w,176,f),y0:lerp(y0,ty,f),y1:lerp(y1,H+90,f),c:i===8?R:Y,f,i})}
  return A}
const SH=[[1130,150],[1270,90],[1330,135],[1410,150],[1490,135],[1550,90],[1690,150],[1850,400],[1720,480],[1650,400],[1650,960],[1170,960],[1170,400],[1100,480],[970,400]];
const FS=[[0,0],[500,0],[700,0],[960,0],[1220,0],[1420,0],[1920,0],[1920,400],[1920,700],[1920,900],[1920,1080],[0,1080],[0,900],[0,700],[0,400]];
function s5(t){
  fill(K);
  const top=io(t,10.12,.22);
  const cloth=io(t,12.12,.26),un=io(t,12.98,.28);
  const A=bars(Math.min(t,12.4));
  const shape=()=>{c.beginPath();
    for(const b of A){const w=Math.max(0,b.w);c.roundRect(b.x-w/2,b.y0,w,Math.max(0,b.y1-b.y0),Math.min(w/2,lerp(w/2,0,b.f)))}
    if(t<11.3){const f=io(t,10.98,.22);c.rect(-10,-100,W+20,Math.max(0,lerp(200,0,f)))}};
  if(t<12.12){
    const X=[{s:'DRIP',t:10.2,out:10.45},{s:'1/1',t:10.45,out:11.03,f:t=>1}];
    const w2=lerp(.42,1,sp(t,10.74,30)); // il secondo 1/1 raddoppia
    const tx=col=>{rows(t,[X[0]],70,60,W-140,H-120,col,{k:34});
      const e=sp(t,10.45,34)*(1-sp(t,11.03,34));if(e>.01&&t>10.44){const ww=lerp(900,1700,sp(t,10.74,28)),hh=lerp(560,960,sp(t,10.74,28))*e;type(word('1/1',CX-ww/2,CY-hh/2,ww,hh,{mx:1.5}),col)}};
    if(t<10.36){ // la luna si allarga e diventa il soffitto che cola
      disc(CX,lerp(330,-20,top),lerp(235,120,top),Y);const w=lerp(235,W/2+60,top);rr(CX-w,lerp(330-235,-140,top),2*w,lerp(470,240,top),lerp(235,100,top),Y)}
    tx(Y);
    for(const b of A){const w=b.w;c.beginPath();c.roundRect(b.x-w/2,b.y0,w,Math.max(0,b.y1-b.y0),lerp(w/2,0,b.f));c.fillStyle=(b.f>.5||t>11.1)?b.c:Y;if(t>10.2)c.fill()}
    if(t>10.2&&t<11.3)rect(-10,-100,W+20,Math.max(0,lerp(220,0,io(t,10.98,.22)))+0,Y);
    if(t>10.18&&t<11.2)clip(shape,()=>tx(K));
    // curva di interesse
    if(t>11.24){const u=xo(t,11.30,.8),q=A.map(b=>[b.x,b.y0-46]);c.lineWidth=12;c.strokeStyle=P;c.lineJoin='round';c.beginPath();const m=u*(NB-1)*(1-io(t,11.96,.16));
      for(let i=0;i<=Math.floor(m);i++)i?c.lineTo(...q[i]):c.moveTo(...q[i]);const j=Math.floor(m);if(j<NB-1)c.lineTo(lerp(q[j][0],q[j+1][0],m-j),lerp(q[j][1],q[j+1][1],m-j));c.stroke();
      for(let i=0;i<=m&&m>.02;i++)disc(...q[i],22*sp(t,11.3+i*.05,30),i===8?R:P)}
    rows(t,[{s:'PERCHÉ',t:11.03,out:11.24},{s:'A QUALCUNO',t:11.24,out:12.0},{s:'INTERESSA',t:11.63,out:12.0,w:1.35}],70,lerp(120,60,sp(t,11.24)),lerp(1000,900,sp(t,11.63)),lerp(420,380,sp(t,11.63)),P,{al:0,k:32,mn:.62});
  }else{
    // le barre diventano le righe della maglia
    const pts=FS.map((p,i)=>{const s=SH[i];const e=cloth*(1-un);return[lerp(p[0],s[0],e),lerp(p[1],s[1],e)]});
    clip(()=>poly(pts),()=>{const n=9;const sw=sp(t,beat(20)-.03,22);
      const e=cloth;
      rect(0,0,W,H,K);
      for(const b of A){const xx=lerp(b.x,970+(b.i+.5)*98,e*(1-un)),ww=lerp(b.w,lerp(50,99,sw),e),w3=lerp(ww,CW+2,un);
        const y0=lerp(b.y0,0,e);rect(xx-w3/2,y0,w3,H-y0,b.i===8?R:Y);
        const rise=(q,cc)=>{if(q>0)rect(xx-w3/2,H-(H-y0)*q,w3,(H-y0)*q,cc)};
        if(b.i%2)rise(xo(t,beat(20)-.03+.015*b.i,.25),P);else rise(xo(t,12.12+.012*b.i,.25),R);
        if(b.i%2)rise(xo(t,12.98+.012*b.i,.22),R)}});
    rows(t,[{s:'COME',t:12.22,out:13.0},{s:'MI',t:12.43,out:13.0,w:.9},{s:'VESTO',t:12.63,out:13.0,w:1.3}],70,70,840,H-140,P,{al:0,mx:1.8,k:30});
  }
}
const lerpc=(u,a,b)=>u<.5?a:b;
// ===== 6. A TE TI INTERESSA / COME TI RESTO
function s6(t){
  if(t<13.3)s5(t);else fill(R);
  if(t<14.33){
    rows(t,[{s:'PERÒ',t:13.03,out:13.24},{s:'A TE',t:13.22,out:14.03,w:1.5},{s:'TI INTERESSA',t:13.44,out:14.03,w:1,f:t=>1+.7*sp(t,beat(21)+.0,16)},{s:'COME',t:14.03,out:14.33}],70,60,W-140,H-120,K,{k:32,mn:.6});
  }else{
    // la scritta resta: cinque righe che respirano, al centro la O è un cerchio
    const n=5,q=io(t,14.80,.22);
    const v=[];for(let i=0;i<n;i++){const s=sp(t,14.33+.03*Math.abs(i-2),30);v.push((i===2?1.6:.62+.42*Math.sin(t*7.5+i*1.9))*s)}
    const S=v.reduce((a,b)=>a+b,0);let y=50;
    for(let i=0;i<n;i++){const h=(H-100)*v[i]/S;
      const ls=word('TI RESTO',70,y+10,W-140,Math.max(1,h-20)*1,{});
      if(h>24){const hide=i===2;for(const l of ls){if(hide&&l.i===7)continue;type([l],hide?P:K,(X,Z)=>[X,lerp(Z,y+h/2,q)])}
        if(hide&&q<1){const o=ls[ls.length-1];if(t<14.83){type([o],P,(X,Z)=>[X,Z])}}}
      y+=h}
  }
}
function oPos(){ // posizione della O centrale a t=14.80
  const v=[];const t=14.80;for(let i=0;i<5;i++){const s=sp(t,14.33+.03*Math.abs(i-2),30);v.push((i===2?1.6:.62+.42*Math.sin(t*7.5+i*1.9))*s)}
  const S=v.reduce((a,b)=>a+b,0);let y=50;for(let i=0;i<2;i++)y+=(H-100)*v[i]/S;const h=(H-100)*v[2]/S;
  const ls=word('TI RESTO',70,y+10,W-140,h-20,{});const o=ls[ls.length-1];return{x:o.x,y:o.y,r:o.h/2}}
// ===== 7. TEMPO -> CIMITERO
const TX=i=>150+i*(1620/7),TWD=100,TBASE=1080;
function s7(t,fl=0){
  const o=oPos(),e=io(t,14.80,.26);
  if(t<15.1)s6(t);else fill(R);
  const x=lerp(o.x,1390,e),y=lerp(o.y,CY,e),r=lerp(o.r,440,e);
  // la lancetta spazza lo sfondo
  const sweep=io(t,15.56,.40);
  const ang=-Math.PI/2+Math.PI*2*sweep;
  if(sweep>0){c.beginPath();c.moveTo(x,y);c.arc(x,y,2400,-Math.PI/2,ang);c.closePath();c.fillStyle=K;c.fill()}
  // testo del tempo
  const tc=col=>rows(t,[{s:'PER TE',t:14.83,out:15.24},{s:'ORA',t:15.12,out:15.24,w:1.1},{s:'NON HO',t:15.24,out:15.84,w:.8},{s:'TEMPO',t:15.53,out:15.84,w:1.3}],70,90,820,H-180,col,{al:0,mx:1.6,k:32});
  tc(K);
  if(sweep>0)clip(()=>{c.beginPath();c.moveTo(x,y);c.arc(x,y,2400,-Math.PI/2,ang);c.closePath()},()=>tc(P));
  // orologio -> lapide
  const m=io(t,15.84,.26),z=io(t,16.36,.30);
  const lx=TX(7),hw=lerp(r,TWD,z),xx=lerp(x,lx,z),base=lerp(lerp(y+r,1090,m),1090,z),hh=lerp(lerp(2*r,1090-(y-r),m),610,z);
  arch(xx,base,hw,hh,P,m);
  const tk=xo(t,14.98,.3)*(1-io(t,15.80,.16));
  if(tk>0.01){for(let i=0;i<12;i++){const a=i*Math.PI/6,u=sp(t,14.94+.015*i,30)*tk,r2=r*.9,r1=r*(.9-(i%3?.10:.18)*u);c.beginPath();c.moveTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);c.lineTo(x+Math.cos(a)*r2,y+Math.sin(a)*r2);c.lineWidth=i%3?14:26;c.strokeStyle=K;c.stroke()}
    const spin=t<15.56?-Math.PI/2-(Math.PI*2)*(1-io(t,14.9,.66)):ang;
    const h=(a,l,w,col)=>{c.beginPath();c.moveTo(x-Math.cos(a)*40*tk,y-Math.sin(a)*40*tk);c.lineTo(x+Math.cos(a)*l*tk,y+Math.sin(a)*l*tk);c.lineWidth=w;c.strokeStyle=col;c.stroke()};
    h(spin/12+Math.PI*.9,r*.48,34,K);h(spin,r*.74,20,R);disc(x,y,30*tk,R)}
  // CI VEDREMO, sopra la lapide
  rows(t,[{s:'CI',t:15.84,out:16.42,w:.8},{s:'VEDREMO',t:16.03,out:16.42,w:1}],70,90,820,H-180,P,{al:0,mx:1.6,k:32});
  if(t>16.4){
    rows(t,[{s:'AL',t:16.44,out:17.10}],70,70,420,250,R,{al:0,mx:1.3,k:32,anc:0});
    const L='CIMITERO';
    for(let i=0;i<8;i++){const u=i===7?1:sp(t,16.48+.035*(6-i),22),hh=[640,560,700,600,680,540,660,610][i]*(1+.05*pulse(t,26,26)*(i%2?1:-1));
      const by=1090+(1-u)*760;if(i<7)arch(TX(i),by,TWD,hh,P);if(fl>0)clip(()=>{c.beginPath();c.rect(TX(i)-110,1090-hh*fl,220,hh*fl+4)},()=>arch(TX(i),1090,TWD,hh,Y));
      const a=sp(t,16.56+.035*i,28);type(word(L[i],TX(i)-72,by-hh+190,144,300*a,{mn:.6,mx:1.4}),K)}
  }
}
// ===== 8. GALLERIA -> TRENO (momento più forte)
const VX=960;
const step=t=>{const a=io(t,17.02,.26),b=io(t,17.40,.22),d=io(t,17.80,.22),e=io(t,18.20,.2);return a+b+d+e};
function s8(t){
  const u=step(t),drift=.05*(t-17.1),i0=4;
  if(t<17.32){
    // zoom dentro la lapide centrale
    const z=Math.exp(Math.log(13)*xi(t,17.02,.26)),tx=TX(i0),ty=1090-340;
    const px=lerp(tx,VX,io(t,17.02,.2)),py=ty;
    c.save();fill(K);c.translate(px,py);c.scale(z,z);c.translate(-tx,-ty);s7(Math.min(t,17.02),xo(t,17.0,.2));
    c.restore();
    if(z>12.5)fill(Y);
  }else fill(Y);
  const VY=lerp(850,CY,io(t,19.10,.2));
  // archi annidati: ogni parola è un arco che attraversiamo
  const col=[Y,R,P,K];
  const wds=[['TUTTA',17.12,17.42],["L'ESTATE",17.42,17.82],['STAZIONE',17.82,18.24]];
  const say=i=>{const[s,a,b]=wds[i];if(t<a||t>b+.12)return;const g=1+3.2*xi(t,b-.05,.17),h=720*sp(t,a,32)*(1+.03*(t-a)/(b-a));
    type(word(s,70,60+(720-h)/2,W-140,h,{mn:.62,wv:wave(t)}),K,(X,Z)=>[VX+(X-VX)*g,850+(Z-850)*g])};
  say(0);
  for(let n=1;n<4;n++){const q=u+drift-1-n;if(u<n||t<17.3)continue;const hw=1750*Math.min(Math.exp(q*3.5),3)*sp(t,[0,17.28,17.62,18.02][n],30);if(hw<1)continue;
    c.save();arch(VX,VY+hw*.75,hw,hw*2.35,col[n]);if(n<3){c.clip();say(n)}c.restore()}
  if(t>18.35)train(t,VY);
}
function train(t,VY){
  fill2(t);
  const v=io(t,18.38,.26);
  const ro=1-xo(t,19.16,.2); // i binari rientrano nel faro
  if(ro>.002&&v>0){const hor=VY,rail=(X)=>{const near=(H+40-hor);poly([[VX+X*.01*v,hor],[VX+(X-16)*1.9*v,hor+near*1],[VX+(X+16)*1.9*v,hor+near]],P)};
    c.save();c.beginPath();c.rect(0,hor,W,(H-hor+2)*ro);c.clip();
    for(let i=0;i<14;i++){const ph=((i-(t-18)*(5+(t-18)*3))%14+14)%14,z=.32+ph*.42,s=1/z,y=hor+s*92;if(y>H+90)continue;const w=310*s*v;rect(VX-w,y,2*w,Math.max(2,20*s),R)}
    rail(-240);rail(240);c.restore()}
  // testo
  if(t<19.3)rows(t,[{s:'MA',t:18.29,out:18.50},{s:'NON',t:18.44,out:19.02,w:.8},{s:'ASPETTAVO',t:18.58,out:19.02,w:1},{s:'UN',t:19.0,out:19.17}],70,60,W-140,lerp(640,520,io(t,18.95,.15)),P,{mx:2.4,k:34,mn:.6});
  // faro
  const near=18.46;let r=6*xo(t,18.30,.2)+lerp(0,144,Math.pow(cl((t-near)/(19.22-near)),3.2));if(t>19.22)r=R0*(1+.10*pulse(t,31,31));
  // TREN● poi 22●SIMBA poi solo il cerchio
  const a=sp(t,19.18,26),b=sp(t,19.57,34),z=io(t,20.06,.28);
  const T=word('TRENO',190,CY-R0,1540,R0*2,{mn:.9}),to=T[4];
  const cap=300,A=word('22',0,CY-150,430,cap,{al:1}),SB=word('SIMBA',0,CY-150,1000,cap,{al:0});
  const wA=430,wS=1000,tot=wA+30+300+30+wS,xs=(W-tot)/2,dx2=xs+wA+30+150;
  let x=lerp(VX,to.x,a);x=lerp(x,dx2,b);x=lerp(x,CX,z);
  if(t>19.18&&b<.995)for(const l of T.slice(0,4)){const d=sp(t,19.18+.02*(4-l.i),28)*(1-sp(t,19.52,60));if(d>.01)type([l],P,(X,Z)=>[x+(X-to.x)*d,CY+(Z-CY)*d])}
  if(b>0){const f=1-z;type(A,P,(X,Z)=>[lerp(x,xs+X,b*f),CY+(Z-CY)*b*f]);type(SB,P,(X,Z)=>[lerp(x,dx2+180+X,b*f),CY+(Z-CY)*b*f])}
  disc(x,VY,r,Y);
}
function fill2(t){fill(K)}
// ---------- regia
function draw(t){t=cl(t,0,DUR);
  if(t<2.58)s1(t);else if(t<5.0)s2(t);else if(t<7.12)s3(t);else if(t<10.14)s4(t);else if(t<13.02)s5(t);else if(t<14.80)s6(t);else if(t<17.02)s7(t);else s8(t)}
const cv=document.getElementById('c'),main=cv.getContext('2d',{alpha:false}),off=new OffscreenCanvas(W,H),oc=off.getContext('2d',{alpha:false});
// sotto-campioni reali del movimento dentro ogni sotto-fotogramma: la sfocatura segue velocità e direzione
window.seek=(t,n=1,span=0)=>{for(let i=0;i<n;i++){c=oc;c.setTransform(1,0,0,1,0,0);c.lineCap='butt';draw(t+span*(n>1?i/n:0));main.globalAlpha=1/(i+1);main.drawImage(off,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
