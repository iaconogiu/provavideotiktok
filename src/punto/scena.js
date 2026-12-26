const F=__GLYPHS__;
const W=1920,H=1080,DUR=36.4;
const RED='#F0301C',AMB='#FFBE0B',BLU='#1B1F9E',WHT='#FFFFFF',BLK='#0A0A0A';
const main=document.getElementById('c'),mctx=main.getContext('2d');
let x; // contesto corrente
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* ---------- tempo ---------- */
const P=60/94.95,B0=.508,bt=n=>B0+n*P;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v, mix=(a,b,k)=>a+(b-a)*k;
const ex=(t,k=18)=>t<=0?0:1-Math.exp(-k*t);                 // uscita esponenziale
const sp=(t,w=20)=>t<=0?0:1-(1+w*t)*Math.exp(-w*t);         // molla smorzata critica
const inn=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:(2**(9*u)-1)/511};   // accelerazione
const io=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:u<.5?2**(16*u-9):1-2**(7-16*u)};
const pulse=(t,k=7)=>{const p=(((t-B0)/P)%1+1)%1*P;return Math.exp(-k*p)};
/* ---------- lettere ---------- */
const cap=F.cap,GL={};
for(const c in F.G){const g=F.G[c],p=new Path2D(),polys=[];let cur=null,lx=0,ly=0;
  for(const [k,...v] of g.p){
    if(k==='M'){p.moveTo(...v);cur=[[v[0],v[1]]];polys.push(cur)}
    else if(k==='L'){p.lineTo(...v);const n=Math.max(1,Math.ceil(Math.hypot(v[0]-lx,v[1]-ly)/60));for(let i=1;i<=n;i++)cur.push([mix(lx,v[0],i/n),mix(ly,v[1],i/n)])}
    else if(k==='C'){p.bezierCurveTo(...v);for(let i=1;i<=16;i++){const u=i/16,q=1-u;cur.push([q*q*q*lx+3*q*q*u*v[0]+3*q*u*u*v[2]+u*u*u*v[4],q*q*q*ly+3*q*q*u*v[1]+3*q*u*u*v[3]+u*u*u*v[5]])}}
    else if(k==='Z'){p.closePath();continue}
    lx=v[v.length-2];ly=v[v.length-1]}
  GL[c]={a:g.a,p,polys}}
const TR=-18;
function lay(s,track=0){const o=[];let X=0;for(let i=0;i<s.length;i++){const c=s[i];o.push({c,x:X});X+=GL[c].a+(i<s.length-1?(F.K[c+s[i+1]]||0)+TR+track:0)}return{o,w:X}}
const fitCap=(s,mw,mh)=>Math.min(mh,mw/lay(s).w*cap);
// testo centrato su (cx,cy) = centro delle maiuscole
function T(s,cx,cy,ch,col,o={}){const k=ch/cap,L=lay(s,o.track||0),sx=o.sx||1;x.save();x.translate(cx,cy);if(o.rot)x.rotate(o.rot);x.scale(k*sx,k);x.translate(-L.w/2,cap/2);x.fillStyle=col;
  for(const g of L.o){x.save();x.translate(g.x,0);x.fill(GL[g.c].p);x.restore()}x.restore()}
// rullo: ogni parola spinge fuori la precedente dentro una fascia
function roll(list,t,cx,cy,mw,mh,col,o={}){let i=-1;while(i+1<list.length&&t>=list[i+1][0])i++;if(i<0)return;
  const e=ex(t-list[i][0],o.k||32),band=(o.band||mh*1.42),D=o.ax==='x'?W:band;const end=o.end&&t>o.end?inn(t,o.end,o.end+.16):0;
  x.save();x.beginPath();x.rect(-50,cy-band/2,W+100,band);x.clip();
  const d=(j,off)=>{const w=list[j],c=fitCap(w[1],mw,mh)*(1+.05*Math.min(1,Math.max(0,t-w[0])));const dir=(o.alt&&j%2)?-1:1;T(w[1],cx+(o.ax==='x'?off*dir:0),cy+(o.ax==='x'?0:off*dir),c,typeof col==='function'?col(j):col)};
  if(i>0&&e<.995){const dir=(o.alt&&(i%2)!==((i-1)%2))?-1:1;d(i-1,-e*D*dir)}d(i,(1-e)*D-end*D);x.restore()}
const bg=c=>{x.fillStyle=c;x.fillRect(-2,-2,W+4,H+4)};
const circ=(a,b,r,c)=>{if(r<=0)return;x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
const rr=(a,b,w,h,r,c)=>{if(w<=0||h<=0)return;x.fillStyle=c;x.beginPath();x.roundRect(a,b,w,h,Math.max(0,Math.min(r,w/2,h/2)));x.fill()};
const poly=(p,c)=>{x.fillStyle=c;x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill()};
/* contorno campionato per angolo, per il morph punto <-> O */
const ON=96;function ray(pl,cx,cy){const r=[];for(let i=0;i<ON;i++){const a=i/ON*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);let m=0;for(let j=0;j<pl.length;j++){const A=pl[j],B=pl[(j+1)%pl.length],ex_=B[0]-A[0],ey=B[1]-A[1],D=dx*ey-dy*ex_;if(Math.abs(D)<1e-9)continue;const qx=A[0]-cx,qy=A[1]-cy,s=(qx*ey-qy*ex_)/D,u=(qx*dy-qy*dx)/D;if(s>0&&u>=0&&u<=1&&s>m)m=s}r.push(m)}return r}
const Opo=GL.O.polys.map(p=>{let a=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1]});return[Math.abs(a),p]}).sort((a,b)=>b[0]-a[0]).map(q=>q[1]);
const Ocx=GL.O.a/2,Ocy=-cap/2,Oout=ray(Opo[0],Ocx,Ocy),Oin=ray(Opo[1],Ocx,Ocy);
function dotO(cx,cy,r,ch,m,col){const k=ch/cap;x.fillStyle=col;x.beginPath();for(const [R,rr0] of [[Oout,r],[Oin,0]]){for(let i=0;i<ON;i++){const a=i/ON*Math.PI*2,q=mix(rr0,R[i]*k,m),X=cx+Math.cos(a)*q,Y=cy+Math.sin(a)*q;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()}x.fill('evenodd')}
/* cuore */
const heart=[];for(let i=0;i<ON;i++){const a=i/ON*Math.PI*2;heart.push([16*Math.sin(a)**3/16,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16])}
/* ---------- SCENE ---------- */
const S=[0,4.86,9.12,11.32,14.06,16.5,20.24,22.84,25.26,28.04,30.34,33.2,35.26,DUR];

// 0 — il punto diventa la O di ogni parola, poi spinge via i guai
const W0=[[0.0,'ORA',430,0],[.42,'HO',560,1],[.80,'ALLONTANATO',160,10]];
function s0(t){bg(RED);
  const pos=(j,tt)=>{const [s,w,c,oi]=W0[j],tr=j===2?14+65*(tt-s):8*(tt-s),L=lay(w,tr),k=c/cap;return{L,k,x0:W/2-L.w*k/2,o:W/2-L.w*k/2+(L.o[oi].x+Ocx)*k,c}};
  let j=t<W0[1][0]?0:t<W0[2][0]?1:2;const out=inn(t,1.5,1.70);
  const cur=pos(j,t),e=j?ex(t-W0[j][0],26):ex(t,24),pv=j?pos(j-1,t):{o:W/2,c:430};
  const m=ex(t,24)*(1-sp(t-1.66,34));let ox=mix(pv.o,cur.o,e),oc=mix(pv.c,cur.c,e);
  if(t>=1.66)ox=mix(ox,255,sp(t-1.66,26));
  // lettere attorno alla O
  const oi=W0[j][3];if(t<1.75)for(const g of cur.L.o){const i=cur.L.o.indexOf(g);if(i===oi)continue;const sd=i<oi?-1:1,far=(1-e)*1500*sd+out*2300*sd*(sd<0?1:1);x.save();x.translate(ox+(g.x-cur.L.o[oi].x-Ocx)*cur.k+far,H/2+cur.c/2);x.scale(cur.k,cur.k);x.fillStyle=WHT;x.fill(GL[g.c].p);x.restore()}
  if(j&&e<.99){const q=pv;q.L.o.forEach((g,i)=>{const po=W0[j-1][3];if(i===po)return;const sd=i<po?-1:1;x.save();x.translate(ox+(g.x-q.L.o[po].x-Ocx)*q.k+e*1700*sd,H/2+q.c/2);x.scale(q.k,q.k);x.fillStyle=WHT;x.fill(GL[g.c].p);x.restore()})}
  // punto: cresce a ogni battuta
  let r=120;if(t>1.7){r=mix(120,150,ex(t-bt(2),12));r=mix(r,215,ex(t-2.5,16));r=mix(r,330,ex(t-bt(4),12));r=mix(r,520,ex(t-bt(5),12));r=mix(r,800,ex(t-bt(6),12));r+=inn(t,4.42,4.84)*1500}
  // CERTI -> GUAI
  if(t>1.7&&t<2.75){const e1=ex(t-1.72,24),e2=ex(t-2.5,24),c=fitCap('CERTI',1200,330);T('CERTI',1175+(1-e1)*1500,H/2-e2*1000,c*(1+.05*(t-1.72)),WHT)}
  if(t>=2.5){const w='GUAI',c=380,k=c/cap,L=lay(w),e1=ex(t-2.5,24);const fr=[bt(6)+.12,bt(5)+.16,bt(5)-.02,bt(4)+.12];
    const push=70*ex(t-bt(4),12)+0*t;for(let i=3;i>=0;i--){const g=L.o[i],lv=t-fr[i];const fly=lv>0?(Math.exp(6.5*Math.min(lv,1))-1)*120:0;const sh=[[bt(4),110],[bt(5),150]].reduce((a,[b,q])=>a+q*ex(t-b,12),0)*(i+1)/4;const X=560+g.x*k+push+sh+fly+30*(t-2.5),sc=1;x.save();x.translate(X,H/2+c/2+(1-e1)*900);x.translate(GL[g.c].a*k/2,-c/2);x.rotate(cl(fly/1600,0,1)*.9*(i%2?1:-1));x.scale(sc*k,sc*k);x.translate(-GL[g.c].a/2,cap/2);x.fillStyle=WHT;x.fill(GL[g.c].p);x.restore()}}
  // il punto: nero di contorno zero, bianco pieno
  if(t<1.66||m>.02)dotO(ox,H/2,120,oc,m,WHT);else circ(mix(ox-Math.max(0,r-215)*.55,W/2,inn(t,4.42,4.84)),H/2,r,WHT)}

// 1 — il campo bianco e' un fumetto che si rimodella su ogni parola
const W1=[[4.9,'DIMMI',360],[5.18,'SE',470],[5.52,'TU',470],[5.98,"L'AVRESTI",260],[6.92,'DETTO',360],[7.34,'MAI',520]];
function s1(t){bg(BLU);let i=0;while(i+1<W1.length&&t>=W1[i+1][0])i++;
  const sz=j=>{const [s,w,c]=W1[j],q=fitCap(w,1450,c);return[lay(w).w*q/cap+260,q+260,q]};
  const a=i?sz(i-1):[W+1400,H+1400,0],b=sz(i),e=i?ex(t-W1[i][0],26):ex(t-4.87,13);
  const age=t-W1[i][0];let w=mix(a[0],b[0]*(1+.05*age),e),h=mix(a[1],b[1]*(1+.05*age),e),cy=500;
  const sh=[0,-120,120,0,-60,60];let cx=W/2+mix(i?sh[i-1]:0,sh[i],e);
  const pl=pulse(t,9)*18;w+=pl;h+=pl;
  const sq=io(t,8.1,8.62),ln=inn(t,8.55,9.1);  // la bocca si chiude: resta una linea
  h=mix(h,16,sq);cy=mix(cy,880,io(t,8.45,9.05));w=mix(w,W+400,ln);cx=mix(cx,W/2,sq);
  const tail=(i?1:ex(t-4.95,18))*(1-io(t,8.0,8.4));
  if(tail>0.01){const s=i%2?1:-1,tx=cx+s*w*.28;poly([[tx-80,cy+h/2-40],[tx+80,cy+h/2-40],[tx+s*70,cy+h/2+130*tail]],WHT)}
  x.save();x.beginPath();x.roundRect(cx-w/2,cy-h/2,w,h,Math.min(110,h/2));x.fillStyle=WHT;x.fill();x.clip();
  const c=b[2]*(1+.05*age);if(i&&e<.98)T(W1[i-1][1],cx-e*w*1.0,cy,a[2],BLK);
  x.translate(cx+(i?(1-e)*w:0),cy);x.scale(1,1-sq);if(sq<.98)T(W1[i][1],0,0,c*(i?1:mix(1.25,1,e)),i===5?RED:BLK);x.restore()}

// 2 — dalla linea spunta la gente, che si mette comoda
const NP=9,W2=[[9.2,'LA GENTE'],[9.62,'SI SENTIRÀ'],[10.38,'A SUO'],[10.74,'AGIO']];
function person(X,g,h,lean,col,hd=1){x.save();x.translate(X,g);x.rotate(lean);const w=130;x.fillStyle=col;const bh=h*.62;if(bh>2){x.beginPath();x.moveTo(-w/2,20);x.lineTo(-w/2,-bh+Math.min(65,bh));x.arc(0,-bh+Math.min(65,bh),w/2,Math.PI,0);x.lineTo(w/2,20);x.fill()}circ(0,-h+50*Math.min(1,h/200),50*cl(h/120)*hd,col);x.restore()}
const crowd=(t,i)=>{const d=Math.abs(i-4)*.035;return 340*sp(t-9.14-d,17)+ (i===4?70:0)*sp(t-9.62,16)+14*Math.sin((t-B0)/P*Math.PI+i*1.9)*ex(t-9.4,6)};
function s2(t){bg(BLU);const g=880;
  for(let i=0;i<NP;i++){const X=W/2+(i-4)*205,lean=-.30*sp(t-10.76-i*.025,15)+.06*Math.sin((t)/P*Math.PI+i)*(1-ex(t-10.7,9));person(X,g,crowd(t,i),i===4?0:lean,i===4?RED:WHT)}
  x.fillStyle=BLU;x.fillRect(0,g+8,W,H);x.fillStyle=WHT;x.fillRect(0,g-8,W,16);
  roll(W2,t,W/2,250,1500,270,WHT,{band:400})}

// 3 — la testa rossa diventa un dado (2D -> 3D)
const mm=(A,B)=>A.map((r,i)=>[0,1,2].map(j=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j]));
const mv=(A,v)=>A.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const Rx=a=>[[1,0,0],[0,Math.cos(a),-Math.sin(a)],[0,Math.sin(a),Math.cos(a)]],Ry=a=>[[Math.cos(a),0,Math.sin(a)],[0,1,0],[-Math.sin(a),0,Math.cos(a)]];
const tr3=A=>[0,1,2].map(i=>[0,1,2].map(j=>A[j][i]));
const Q=Math.PI/2,ST=[[12.24,Ry,Q],[12.52,Rx,Q],[13.0,Ry,Q],[bt(21)-.04,Rx,Q]];
const FC=[{c:RED},{c:WHT,t:['A','DARE']},{c:AMB,t:['IL','MERITO']},{c:WHT,t:['AL','CASO']},{c:RED,pip:1}];
{let M=[[1,0,0],[0,1,0],[0,0,1]];const set=(k)=>{const I=tr3(M);FC[k].n=mv(I,[0,0,1]);FC[k].u=mv(I,[1,0,0]);FC[k].v=mv(I,[0,1,0])};set(0);ST.forEach((s,i)=>{M=mm(s[1](s[2]),M);set(i+1)});
 const used=FC.map(f=>f.n.map(Math.round).join());for(const n of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])if(!used.includes(n.join())){const u=Math.abs(n[1])?[1,0,0]:[0,1,0];FC.push({c:AMB,n,u,v:[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]})}}
const W3='A SCREDITARTI';
function s3(t){bg(BLU);const g=880,z=sp(t-11.34,15),go=inn(t,11.36,12.1);
  const lf=sp(t-11.88,26); // la linea sale e cancella la parola
  for(let i=0;i<NP;i++)if(i!==4){const s=i<4?-1:1;person(W/2+(i-4)*205+s*go*1500+s*60*z,g,crowd(t,i)*(1-go*.2),mix(-.30,s*.5,z),WHT)}
  x.fillStyle=BLU;x.fillRect(0,g+8,W,H);const c3=fitCap(W3,1720,300);const wy=250-ex(t-12.24,20)*700;
  T(W3,W/2+(1-ex(t-11.34,30))*W,wy,c3,WHT);
  const ly=mix(g,250,lf),lw=mix(W*1.2,W*1.02,lf);if(t<12.7){x.fillStyle=lf>.5?RED:WHT;x.fillRect(W/2-lw/2,ly-mix(8,13,lf)-ex(t-12.24,20)*700,lw,mix(16,26,lf))}
  // corpo rosso che rientra, testa che diventa quadrato
  const h0=crowd(t,4);if(z<.97){const bh=h0*.62*(1-z);rr(W/2-65,g-bh,130,bh,65,RED)}
  const grow=sp(t-11.45,13),toC=sp(t-12.2,14),zoom=inn(t,13.68,14.05);
  let half=mix(50,mix(235,360,toC),grow),cy=mix(g-h0+50,mix(660,560,toC),grow),cx=W/2;half*=1+.03*pulse(t,9);
  half=mix(half,1150,zoom);cy=mix(cy,H/2,zoom);
  if(t<12.2){rr(cx-half,cy-half,half*2,half*2,mix(half,0,sp(t-11.55,14)),RED);return}
  let M=[[1,0,0],[0,1,0],[0,0,1]];for(const s of ST)M=mm(s[1](s[2]*ex(t-s[0],15)),M);
  const tl=sp(t-12.24,16)*(1-io(t,13.45,13.85));M=mm(mm(Rx(.34*tl),Ry(-.5*tl+.15*(t-13)*tl)),M);
  const d=2600,pr=v=>{const k=d/(d-(v[2]-half));return[cx+v[0]*k,cy+v[1]*k]};
  const fs=FC.map(f=>({f,n:mv(M,f.n),u:mv(M,f.u),v:mv(M,f.v)})).filter(q=>{const c=q.n.map(a=>a*half);return q.n[0]*(0-c[0])+q.n[1]*(0-c[1])+q.n[2]*(d+half-c[2])>0}).sort((a,b)=>a.n[2]-b.n[2]);
  for(const {f,n,u,v} of fs){const at=(a,b)=>pr([0,1,2].map(i=>(n[i]+u[i]*a+v[i]*b)*half));
    const p=[at(-1,-1),at(1,-1),at(1,1),at(-1,1)];poly(p,f.c);x.strokeStyle=BLU;x.lineWidth=5*(1-zoom)*tl;if(x.lineWidth>.1&&tl>.02){x.lineJoin='round';x.stroke()}
    if(f.t){const two=f.t;two.forEach((s,r)=>{const cc=Math.min(.58,1.62/(lay(s).w/cap));const L=lay(s),k=cc/cap;const yy=r?cc*.5+.10:-(cc*.5+.10);const oy=two.length>1?(r?0:0):0;x.fillStyle=BLK;x.beginPath();for(const g of L.o)for(const pl of GL[g.c].polys){pl.forEach((q,i)=>{const s2=at((g.x+q[0]-L.w/2)*k,yy+(q[1]+cap/2)*k+oy);i?x.lineTo(s2[0],s2[1]):x.moveTo(s2[0],s2[1])});x.closePath()}x.fill()})}
    if(f.pip){const px=mix(.42,760/half,zoom),py=mix(.56,360/half,zoom),r=mix(.17,115/half,zoom);for(const a of[-1,1])for(const b of[-1,0,1]){const ps=[];for(let i=0;i<40;i++){const q=i/40*Math.PI*2;ps.push(at(a*px+Math.cos(q)*r,b*py+Math.sin(q)*r))}poly(ps,WHT)}}}}

// 4/5 — i punti del dado diventano tentativi: barre che non arrivano mai, poi una arriva
const W4=[[14.1,'QUESTI'],[14.38,'INFAMI'],[14.68,'MORIRANNO'],[15.34,'PROVANDO'],[16.52,'CHI CI'],[16.96,'RIESCE'],[17.24,'LO VOLEVA'],[17.92,'SOLTANTO']];
const TX=1720,BX=200,BR=115,AT=[[.62,.83,.97],[.48,.70,.90],[.74,.58,.94]];
function bar(t,r){let v=0;for(let k=0;k<3;k++){const s=bt(22+k)-.14+r*.05,dt=t-s;if(dt>0)v=AT[r][k]*ex(dt,9)*Math.exp(-Math.max(0,dt-.24)*(k===2?5:7))}return v}
function race(t){bg(RED);const win=t>16.4?mix(0,1,io(t,16.42,16.98)):0,full=io(t,16.94,17.3);
  const bars=[0,1,2].map(r=>{const v=(r===1?Math.max(bar(t,1),win):bar(t,r));return{v,y:180+360*r,tip:BX+(TX-BX)*v}});
  const amb=t>16.42;
  const paths=()=>{x.beginPath();bars.forEach((b,r)=>{if(r===1&&amb)return;x.roundRect(BX-BR,b.y-BR,b.tip-BX+2*BR,2*BR,BR);});
     const s=1;for(const r of[0,1,2]){x.moveTo(TX+BR,180+360*r);x.arc(TX,180+360*r,BR,0,7)}};
  // bersagli e barre
  paths();x.fillStyle=WHT;x.fill();
  bars.forEach((b,r)=>{if(r!==1&&b.v>.12){const s=Math.round(b.v*100)+'%';const c=112,w=lay(s).w*c/cap;x.save();x.beginPath();x.roundRect(BX-BR,b.y-BR,b.tip-BX+2*BR,2*BR,BR);x.clip();T(s,b.tip+BR-70-w/2,b.y,c,RED);x.restore()}});
  const word=(c)=>roll(W4,t,t<16.5?910:W/2,540,t<16.5?1330:1560,310,c,{band:H+200,k:30,ax:'y'});
  const mid=()=>{const b=bars[1],hh=mix(BR,H/2+140,full),lx=mix(BX-BR,-140,full),rx=mix(b.tip+BR,W+140,full);x.beginPath();x.roundRect(lx,540-hh,rx-lx,2*hh,mix(BR,0,full))};
  if(t<17.6){word(WHT);
   // inversione dentro le forme bianche
   x.save();paths();x.clip();word(RED);x.restore()}
  if(amb){x.save();mid();x.fillStyle=AMB;x.fill();x.clip();if(t<17.9)word(BLK);else solt(t);x.restore()}}
function solt(t){ // SOLTANTO: a tutta altezza, poi resta soltanto la O, che si allarga in una fascia
  const s='SOLTANTO',s0=17.92,L=lay(s),e=ex(t-s0,28),kx=1780/L.w,ky=mix(310,820,sp(t-s0,15))*(1+.02*pulse(t,8))/cap;
  const lv=roll_prev(t,s0);
  L.o.forEach((g,i)=>{const last=i===7;const fall=last?0:inn(t,bt(29)-.16+i*.075,bt(29)+.18+i*.075);
    const gw=GL[g.c].a;let X=W/2-1780/2+(g.x+gw/2)*kx,sx=kx,sy=ky;
    if(last){const c=sp(t-19.2,13);X=mix(X,W/2,c);const st=inn(t,19.55,20.22);sx=mix(kx,1.05*ky,c)*(1+st*26);sy=ky*(1+st*.6);}
    x.save();x.translate(X,H/2+(1-e)*1100+(i%2?-1:1)*fall*1300);x.scale(sx,sy);x.translate(-gw/2,cap/2);x.fillStyle=BLK;
    if(!last)x.fill(GL[g.c].p);else{const h=1-inn(t,19.6,20.0);x.beginPath();Opo.forEach((pl,j)=>{pl.forEach((q,i)=>{const X=j?Ocx+(q[0]-Ocx)*h:q[0],Y=j?Ocy+(q[1]-Ocy)*h:q[1];i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath()});x.fill('evenodd')}
    x.restore()})}
function roll_prev(t,s){const e=ex(t-s,28);if(e<.99)T('LO VOLEVA',W/2,540-e*1100,fitCap('LO VOLEVA',1560,310),BLK)}
const s4=race,s5=race;

// 6 — drop: la promessa si moltiplica a ogni colpo
const R6=[[20.24,BLK,AMB],[21.1,RED,WHT],[21.68,WHT,BLK],[22.26,BLU,WHT]];
function s6(t){bg(BLK);const out=io(t,22.5,22.98);
  const es=R6.map((r,i)=>i?ex(t-r[0],17):1),tot=es.reduce((a,b)=>a+b,0);let y=0;const s='CI SARÒ',L=lay(s);
  const rows=es.map((e,i)=>{const h=H*e/tot,q={y,h,i};y+=h;return q});
  if(out>0)bg(BLU);
  for(const {y,h,i} of rows){if(h<2)continue;
    let yy=y,hh=h,X=0,ww=W,rad=0,col=R6[i][1];
    if(out>0){if(i===0){hh=h*(1-out);}else if(i===3)continue;else{const k=out;X=mix(0,(i===1?700:1220)-300,k);ww=mix(W,600,k);yy=mix(y,H/2-300,k);hh=mix(h,600,k);rad=mix(0,300,k)}}
    x.save();x.beginPath();x.roundRect(X,yy,ww,hh,rad);x.fillStyle=col;x.fill();x.clip();
    const en=i?1:ex(t-20.24,24),ch=hh*(i?.66:.66)*(1+.05*pulse(t,8)),kx=(W-220)/L.w,ky=ch/cap;
    const sl=(i%2?-1:1)*(1-out)*(30*Math.sin((t-20.7)/P*Math.PI)*ex(t-20.7,5))+(i%2?-1:1)*out*2100;
    x.translate(W/2+sl,yy+hh*.575);x.scale(kx*mix(2.2,1,en),ky);x.translate(-L.w/2,cap/2);x.fillStyle=R6[i][2];if(out<.98)for(const g of L.o){x.save();x.translate(g.x,0);x.fill(GL[g.c].p);x.restore()}x.restore()}}

// 7 — due cerchi, un bro; insieme fanno le corna
const W7=[[22.88,'PER UN'],[23.28,'BRO'],[23.62,'SIAMO'],[23.86,'NATI'],[24.32,'PECCANDO']];
function s7(t){bg(BLU);const a=ex(t-22.9,14),mg=io(t,24.2,24.62),gr=inn(t,24.88,25.23);
  let d=mix(260,300,a);d=mix(d,250,ex(t-bt(37)+0,10));d=mix(d,0,mg);
  let r=mix(300,420,a);r=mix(r,400,mg)*(1+.025*pulse(t,8));r+=gr*1200;const cy=mix(540,640,mg*(1-gr)),q=(t-23)*.25*(1-mg),dx=Math.cos(q)*d,dy=Math.sin(q)*d*.35;
  const hn=sp(t-24.42,15);if(hn>0)for(const s of[-1,1]){const u=r*1;x.fillStyle=AMB;x.beginPath();x.moveTo(W/2+s*u*.30,cy-u*.86);x.quadraticCurveTo(W/2+s*u*.62,cy-u*mix(.8,1.12,hn),W/2+s*u*mix(.6,.74,hn),cy-u*mix(.7,1.52,hn));x.quadraticCurveTo(W/2+s*u*mix(.8,1.08,hn),cy-u*.95,W/2+s*u*.78,cy-u*.52);x.fill()}
  circ(W/2-dx,cy-dy,r,RED);circ(W/2+dx,cy+dy,r,WHT);
  x.save();x.beginPath();x.arc(W/2-dx,cy-dy,r,0,7);x.clip();circ(W/2+dx,cy+dy,r,AMB);x.restore();
  if(gr<.9)roll(W7,t,W/2,cy,mix(1150,740,mg),330,BLK,{band:470,ax:'y',end:25.1})}

// 8 — tuffo dentro la O, all'infinito
const W8=[25.3,26.14,26.72,27.28],C8=[[AMB,BLK],[BLK,WHT],[RED,WHT],[BLU,AMB]];
const HOc=640,HOk=HOc/cap,HOL=lay('HO'),HOx=W/2-HOL.w*HOk/2,HOy=1000,ocx=HOx+(HOL.o[1].x+Ocx)*HOk,ocy=HOy-HOc/2,Z8=13;
const holeP=new Path2D();Opo[1].forEach((q,i)=>i?holeP.lineTo(q[0],q[1]):holeP.moveTo(q[0],q[1]));holeP.closePath();
function lev(k,t){x.fillStyle=k===4?WHT:C8[k][0];x.fillRect(-W*2,-H*3,W*5,H*7);if(k===4){heartAt(W/2,H/2-5,390,RED);return}
  x.fillStyle=k===3?WHT:C8[k+1][0];x.fillRect(ocx-HOc*.3,ocy-HOc*.4,HOc*.6,HOc*.8);T('IO NON',W/2,165,235,C8[k][1]);T('HO',W/2,ocy,HOc,C8[k][1]);
  }
const hs=()=>{};
function heartAt(cx,cy,s,c){poly(heart.map(p=>[cx+p[0]*s*1.18,cy+p[1]*s*1.0]),c)}
function s8(t){ // zoom continuo: ogni frase sta nel buco della O precedente
  let z=0;for(let k=0;k<4;k++){const a=k<3?W8[k+1]:28.04;z+=io(t,a-.36,a+.05)}
  z+=.035*((t*1/P)%1)*0;const base=Math.min(3,Math.floor(z+1e-6)),f=z-base;
  const draw=(k,s)=>{ // s = scala rispetto allo schermo
    x.save();x.translate(W/2,H/2);x.scale(s,s);const u=cl(Math.log(Math.max(s,1))/Math.log(Z8));x.translate(-mix(W/2,ocx,camk(u)),-mix(H/2,ocy,camk(u)));lev(k,t);
    if(k<4){x.save();x.translate(HOx+HOL.o[1].x*HOk,HOy);x.scale(HOk,HOk);x.clip(holeP);x.scale(1/HOk,1/HOk);x.translate(-(HOx+HOL.o[1].x*HOk),-HOy);x.translate(ocx,ocy);x.scale(1/Z8,1/Z8);x.translate(-W/2,-H/2);lev(k+1,t);
      if(k<3){x.translate(HOx+HOL.o[1].x*HOk,HOy);x.scale(HOk,HOk);x.clip(holeP);x.scale(1/HOk,1/HOk);x.translate(-HOx-HOL.o[1].x*HOk,-HOy);x.translate(ocx,ocy);x.scale(1/Z8,1/Z8);x.translate(-W/2,-H/2);lev(k+2,t)}
      x.restore()}
    x.restore()};
  if(z>=3.9999){lev(4,t);return}
  draw(base,Z8**(f-(1-ex(t-25.24,22)))*(1+.03*pulse(t,8)*(f<.02?1:0)))}
const camk=u=>{const e=(1-Z8**-u)/(1-1/Z8);return e};

// 9 — la O e' un cuore che batte
const W9=[[28.0,'MAI'],[28.24,'ODIATO'],[28.62,'PER IL'],[28.98,'GUSTO'],[29.32,'DI FARLO']];
function s9(t){bg(WHT);const pl=pulse(t,6),mo=io(t,29.86,30.34);let s=390*(1+.08*pl*ex(t-28.1,8))+40*sp(t-28.05,14)+10*Math.max(0,t-28.04);
  const p=heart.map((q,i)=>{const X=W/2+q[0]*s*1.18,Y=H/2-5+q[1]*s;const a=Math.atan2(q[1]+.05,q[0]);const c=Math.cos(a),n=Math.sin(a),m=Math.max(Math.abs(c)/(W/2+200),Math.abs(n)/RH);return[mix(X,W/2+c/m,mo),mix(Y,H/2+n/m,mo)]});poly(p,RED);
  x.save();x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.clip();roll(W9,t,W/2,H/2-25,720,225,WHT,{band:430,end:30.02});x.restore()}

// 10 — una vita a ripetere: cilindri di parole
const RH=200,R=1040,D10=3000;
function ring(cy,hh,rot,txt,ch,col,tc,tilt,sx=1,q0=ch){ // cilindro ad asse verticale
  const pj=(th,yy)=>{const X=R*Math.sin(th),Z=R*Math.cos(th);const y2=yy*Math.cos(tilt)+Z*Math.sin(tilt),z2=Z*Math.cos(tilt)-yy*Math.sin(tilt);const k=D10/(D10+R-z2);return[W/2+X*k*1.12*sx,H/2+(cy-H/2)+ (y2-R*Math.sin(tilt))*k]};
  const QS=Math.acos(R/(D10+R)),p=[];for(let i=0;i<=40;i++)p.push(pj(-QS+i/20*QS,-hh));for(let i=40;i>=0;i--)p.push(pj(-QS+i/20*QS,hh));poly(p,col);x.save();x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.clip();const xs=ch/q0;
  const k=ch/cap;x.fillStyle=tc;for(const w of txt){const L=w.L;for(const g of L.o){const gx=(g.x*k+w.x*xs)/R+rot;let c0=gx,c1=gx+GL[g.c].a*k/R;if(c1<-1.62||c0>1.62)continue;x.beginPath();for(const pl of GL[g.c].polys){pl.forEach((q,i)=>{const th=cl(gx+q[0]*k/R,-QS,QS),s=pj(th,(q[1]+cap/2)*k);i?x.lineTo(...s):x.moveTo(...s)});x.closePath()}x.fill()}}x.restore()}
const W10=[[30.36,'CHE'],[30.64,'PASSI'],[31.02,'TUTTA'],[31.3,'UNA VITA'],[31.76,'A RIPETERE'],[32.42,'CAMBIO'],[32.7,'VITA']],C10=262,CR=142;
const RB=(()=>{let X=0;return W10.map(w=>{const L=lay(w[1]),k=C10/cap,o={L,x:X,c:X+L.w*k/2};X+=L.w*k+190;return o})})();
const RC=(()=>{const L=lay('CAMBIO VITA'),k=CR/cap,o=[];for(let i=-6;i<7;i++)o.push({L,x:i*(L.w*k+150)});return{o,per:L.w*k+150,w:L.w*k}})();
function rings(t,open){const wd=1+.45*(1-ex(t-30.34,7))+.45*io(t,32.95,33.2); // open: apertura finale verso il tunnel
  const sp1=sp(t-32.36,13),tilt=.20*Math.sin((t-30.34)*1.5)*ex(t-30.4,3)*(1-sp(t-33.2,20));
  let i=-1;while(i+1<W10.length&&t>=W10[i+1][0])i++;let ro=(RB[0].c-1700)/1;if(i>=0){const a=i?RB[i-1].c:RB[0].c-1900;ro=mix(a,RB[i].c,ex(t-W10[i][0],20))+30*(t-W10[i][0])}
  const cols=[[BLU,WHT],[AMB,BLK],null,[AMB,BLK],[BLU,WHT]];const h=mix(RH,108,sp1);
  for(const j of [-2,2,-1,1]){const cy=H/2+j*216*sp1+Math.sign(j)*open*900;if(sp1<.01)break;const v=(j%2?1:-1)*(j<0?1:.8);const sh=(t-32.4)*v*(900)+j*400;const m=((sh%RC.per)+RC.per)%RC.per;ring(cy,109,(m-RC.w/2)/R,RC.o,CR,cols[j+2][0],cols[j+2][1],tilt,wd)}
  const c=sp1>.5?mix(0,1,ex(t-32.42,20)):0;const cc=C10*mix(1,.6,sp1);ring(H/2,h,-ro*cc/C10/R,RB,cc,t<32.4?RED:mixc(RED,BLK,c),WHT,tilt,wd,C10)}
const mixc=(a,b,k)=>k>.5?b:a;
function s10(t){bg(WHT);rings(t,0)}

// 11 — sai gia' come finiva: tutto il film ripassa nel tunnel
const W11=[[33.22,'DI SOLITO'],[33.8,'SAI'],[33.96,'GIÀ'],[34.2,'COME'],[34.42,'FINIVA']];
const tw=480,th=270,wall=mk(tw*5,th*2),wx=wall.getContext('2d'),PICK=[[0,1.15],[1,5.2],[2,10.4],[3,12.6],[4,15.35],[6,22.2],[7,24.4],[8,25.6],[9,28.4],[10,32.6]];
const sc=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10];
function s11(t){bg(BLK);
  const keep=x;x=wx;PICK.forEach(([n,a],i)=>{x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();x.rect((i%5)*tw,(i/5|0)*th,tw,th);x.clip();x.translate((i%5)*tw,(i/5|0)*th);x.scale(tw/W,th/H);const len=.8;sc[n](a+((t-33.2)*.5)%len);x.restore()});x=keep;
  const op=sp(t-33.2,11),gap=mix(108,250,op)*(1+.05*pulse(t,8));const u=t-33.2,scroll=u*620+inn(t,34.6,35.3)*1500;
  for(let y=0;y<H/2-gap+.5;y+=1){const h=H/2-y,z=540/h,sw=W*z*1.02,dv=Math.max(1,560*540/h/h),sv0=((((z-1)*560+scroll)%(2*th))+2*th)%(2*th);
    for(const up of[1,0]){const Y=up?y:H-y-1,sv=up?sv0:2*th-1-sv0,off=(up?1:-1)*u*170;let sx=tw*2.5+off-sw/2*.8;const swn=sw*.8,tot=tw*5;let X=0,left=swn;sx=((sx%tot)+tot)%tot;while(left>.5){const n=Math.min(left,tot-sx);x.drawImage(wall,sx,cl(sv,0,2*th-dv),n,dv,X/swn*W,Y,n/swn*W+1,1.5);X+=n;left-=n;sx=0}}}
  if(u<.4)rings(t,inn(t,33.2,33.55)*1.3+ex(u,7)*.5);
  x.fillStyle=BLK;x.fillRect(0,H/2-gap,W,2*gap);
  roll(W11,t,W/2,H/2,1640,330,j=>j===4?AMB:WHT,{band:2*gap,k:30});
  // sipario rosso che chiude
  const c=inn(t,34.96,35.26);if(c>0){x.fillStyle=RED;x.fillRect(0,0,W,H/2*c);x.fillRect(0,H-H/2*c,W,H/2*c+1)}}

// 12 — firma, poi torna il punto del primo fotogramma
function s12(t){bg(RED);const s='22SIMBA',e=ex(t-35.26,17),L=lay(s,40*(t-35.26)),c=fitCap(s,1500,330),k=c/cap,q=io(t,35.92,36.36);
  if(q<.999)L.o.forEach((g,i)=>{const gw=GL[g.c].a,X=(g.x+gw/2-L.w/2)*k;const m=cl(q*1.0);x.save();x.translate(W/2+X*(1-m),H/2);x.scale(k*(1-m*.85),k*e*(1-m*.75));x.translate(-gw/2,cap/2);x.fillStyle=WHT;x.fill(GL[g.c].p);x.restore()});
  circ(W/2,H/2,120*io(t,36.0,36.36),WHT)}
const ALL=[...sc,s11,s12];
function scene(t){let i=ALL.length-1;while(i>0&&t<S[i])i--;ALL[i](t)}
// istanti veloci: piu' campioni nell'otturatore => scia nella direzione e velocita' del moto
const FAST=[0,.42,.8,1.6,2.5,4.7,...W1.map(a=>a[0]),8.3,8.9,...W2.map(a=>a[0]),11.36,11.8,...ST.map(a=>a[0]),13.9,...W4.map(a=>a[0]),17.1,19.35,19.6,20.1,...R6.map(a=>a[0]),22.7,...W7.map(a=>a[0]),25.2,...W8.map(a=>a-.15),27.9,...W9.map(a=>a[0]),30.1,...W10.map(a=>a[0]),...W11.map(a=>a[0]),35.15,35.26,36.14];
const acc=mk(W,H),ax=acc.getContext('2d');
window.DUR=DUR;
window.seek=function(t,exact){t=((t%DUR)+DUR)%DUR;let n=1;if(!exact)for(const f of FAST)if(t>f-.14&&t<f+.14)n=5;if(!exact&&t<1/60)n=1;
  mctx.setTransform(1,0,0,1,0,0);mctx.globalAlpha=1;
  if(n===1){x=mctx;x.save();scene(t);x.restore();return}
  for(let i=0;i<n;i++){x=ax;ax.setTransform(1,0,0,1,0,0);x.save();scene(Math.min(DUR-1e-4,t+i/n/180));x.restore();mctx.globalAlpha=1/(i+1);mctx.drawImage(acc,0,0)}mctx.globalAlpha=1};
window.seek(0);
