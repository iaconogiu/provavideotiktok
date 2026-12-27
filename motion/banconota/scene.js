// ================= scene
const mixr=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u)); // [cx,cy,w,h]
const box=(r,col,rad=0)=>rr(r[0]-r[2]/2,r[1]-r[3]/2,r[2],r[3],rad,col);
const NOTE=[CX,CY,440,210];
function note(x,y,w,h,d=1){rect(x-w/2,y-h/2,w,h,G);disc(x,y,h*.29*d,N)}

// ===== 1. ORA VADO DA CIRILLO / TRANQUILLO  (la banconota mette le ruote)
const CAR=[960,812,700,150],PHONE=[1510,540,470,900];
function s1(t){
  const e=sp(t,.014,20),up=io(t,1.62,.26),fx=W*io(t,1.18,.30);
  const go=30*Math.sin((t-.2)*1.7)*e;
  const L=[{s:'ORA VADO',t:.014,out:.62},{s:'DA CIRILLO',t:.62,out:1.18},{s:'TRANQUILLO',t:1.18,out:1.70}];
  fill(K);
  const tx=col=>rows(t,L,70,60,W-140,520,col,{k:32,mn:.6});
  tx(N);
  if(fx>0){rect(0,0,fx,H,P);clip(()=>{c.beginPath();c.rect(0,0,fx,H)},()=>tx(K))}
  // strada
  const ry=lerp(H+10,940,e)+200*up;rect(0,ry,W,300,U);
  const off=t*1500+500*t*t;for(let i=-1;i<8;i++){const x=(((i*300-off)%2400)+2400)%2400-300;rect(x,ry+62,150,16,N)}
  const bo=mixr(mixr(NOTE,CAR,e),PHONE,up);bo[0]+=go*(1-up);bo[1]+=8*pulse(t)*(1-up)*e;
  // cabina
  const ch=140*e*(1-up);if(ch>1){poly([[bo[0]-210,bo[1]-60],[bo[0]-140,bo[1]-70-ch],[bo[0]+90,bo[1]-70-ch],[bo[0]+200,bo[1]-60]],G);
    poly([[bo[0]-160,bo[1]-72],[bo[0]-112,bo[1]-46-ch],[bo[0]-30,bo[1]-46-ch],[bo[0]-30,bo[1]-72]],N);poly([[bo[0],bo[1]-72],[bo[0],bo[1]-46-ch],[bo[0]+76,bo[1]-46-ch],[bo[0]+140,bo[1]-72]],N)}
  box(bo,G,lerp(0,lerp(34,56,up),e));
  disc(bo[0],bo[1],61*(1-e),N);
  if(e>.05){rect(bo[0]+bo[2]/2-40,bo[1]-40,40*(1-up),34*e,N)}
  // ruote -> tasti
  for(const s of[-1,1]){const kx=PHONE[0]+s*130,ky=KEYY(3),x=lerp(bo[0]+s*215,kx,up),y=lerp(bo[1]+82,ky,up),r=lerp(76*e,KR,up);disc(x,y,r,K);
    if(up<1){disc(x,y,30*e*(1-up),N);const a=off/76;c.lineWidth=12*(1-up);c.strokeStyle=N;c.beginPath();c.moveTo(x-Math.cos(a)*56*e*(1-up),y-Math.sin(a)*56*e*(1-up));c.lineTo(x+Math.cos(a)*56*e*(1-up),y+Math.sin(a)*56*e*(1-up));c.stroke()}}
}
// ===== 2. PREFISSO LA CIFRA / E NON TREMAN LE MANI
const KR=50,KEYY=r=>470+r*140,DSP=[1510,240,400,220];
function s2(t){
  const z=io(t,2.32,.18);
  if(t<1.95)s1(t);else fill(P);
  if(z<1){
    box(PHONE,G,56);
    const SEQ=[1,9,9,9,9],tk=i=>1.80+i*.107;
    for(let i=0;i<12;i++){const r=Math.floor(i/3),k=i%3;const a=(r===3&&k!==1)?1:sp(t,1.78+.012*i,34);let hit=0;SEQ.forEach((q,j)=>{if([1,10,10,10,10][j]===i&&t>tk(j))hit=Math.max(hit,Math.exp(-(t-tk(j))*16))});
      disc(PHONE[0]+(k-1)*130,KEYY(r),KR*a*(1-.2*hit),hit>.35?N:K)}
  }
  const d=mixr(DSP,[CX,CY,W+4,H+4],z);const op=sp(t,1.74,34);d[3]*=op;box(d,K,30*(1-z));
  if(z<.6&&t>1.8){const n=Math.min(5,Math.floor((t-1.80)/.107)+1);const s='20000'.slice(0,n);clip(()=>{c.beginPath();c.rect(d[0]-d[2]/2,d[1]-d[3]/2,d[2],d[3])},()=>type(word(s,DSP[0]-170,DSP[1]-60+300*z,72*n-6,120,{al:0,mx:1.6}),G))}
  rows(t,[{s:'PREFISSO',t:1.70,out:2.32},{s:'LA CIFRA',t:2.02,out:2.32,w:1.2}],70,90,1080,H-180,K,{al:0,k:32,mn:.55});
  if(t>2.42){const A=46*sp(t,2.62,40)*(1-xo(t,3.02,.10));
    const sh=(X,Z)=>[X,Z+A*Math.sin(X*.021+t*95)+A*.5*Math.sin(X*.05-t*140)];
    rows(t,[{s:'E NON',t:2.43,out:3.02,w:.9},{s:'TREMAN LE',t:2.64,out:3.02,w:1},{s:'MANI',t:3.02}],70,60,W-140,760,N,{k:34,mn:.55,fn:sh});
    // la linea: vibra, poi è ferma
    const lw=W*io(t,2.46,.3);c.beginPath();for(let x=0;x<=lw;x+=12){const[a,b]=sh(x,925);const y=925+(b-925)*1.5;x?c.lineTo(a,y):c.moveTo(a,y)}c.lineWidth=18;c.strokeStyle=G;c.lineJoin='round';if(lw>12)c.stroke()}
}
// ===== 3. STIAMO ASPETTANDO IL PRIMO CHE MI DISSA
function s3(t){
  fill(K);
  const o=io(t,3.44,.24),pod=io(t,4.22,.24),bub=io(t,4.60,.22);
  // caricamento a scatti, uno per battito
  let f=.06;for(const[k,v]of[[8,.22],[8.5,.16],[9,.28],[9.5,.16],[10,.12]])f+=v*sp(t,beat(k)-.02,30);
  f=lerp(1,f,sp(t,3.46,26));
  const tr=[CX,lerp(925,850,o),lerp(W,1780,o),lerp(18,170,o)];
  box(tr,o>0?N:G);
  const x0=tr[0]-tr[2]/2+lerp(0,16,o),wT=tr[2]-lerp(0,32,o),hh=tr[3]-lerp(0,32,o),y1=tr[1]+hh/2;
  if(pod>0){fill(K)}
  const seg=[[0,380,P],[1,620,G],[2,260,U]];
  for(const[i,h,col]of[seg[0],seg[2],seg[1]]){
    const a=x0+wT*i/3,b=Math.min(x0+wT*(i+1)/3,x0+wT*f);if(b<=a)continue;
    let r=[(a+b)/2,y1-hh/2,b-a,hh];r=mixr(r,[CX+(i-1)*600,H-h/2,600,h],pod);
    if(i===1){r=mixr(r,[CX,480,1720,800],bub);r[3]*=1;box(r,G,40*bub);
      const q=bub*sp(t,4.78,30);poly([[420,870],[680,870],[420,870+170*q]],G);
      const one=sp(t,4.36,30)*(1-sp(t,4.66,40));type(word('1',CX-90,H-h+90+(1-one)*90,180,220*one,{mx:1.2}),K)}
    else{r[1]+=700*bub;box(r,col)}}
  rows(t,[{s:'STIAMO',t:3.46,out:4.22},{s:'ASPETTANDO',t:3.78,out:4.22,w:1.1},{s:'IL PRIMO',t:4.24,out:4.66}],70,lerp(60,50,pod),W-140,lerp(640,350,pod),N,{k:32,mn:.6});
  rows(t,[{s:'CHE MI',t:4.70,out:5.08,w:.8},{s:'DISSA',t:4.86,out:5.08,w:1.3}],170,130,W-340,700,K,{k:32,mn:.6});
}
// ===== 4. TUTTI STI FERRI / NON LI HO PRESI GRATIS
const NR=12,TAG=[1290,650,980,432];
function s4(t){
  const sp0=io(t,5.18,.22),turn=t>5.98,big=io(t,6.58,.24);
  fill(K);
  const fx=io(t,6.56,.26);if(fx>0)rect(0,H*(1-fx),W,H*fx,P);
  const cx=lerp(TAG[0],CX,big),cy=lerp(TAG[1],CY,big),s=lerp(1,1.62,big),rot=-.10*big;
  c.save();c.translate(cx,cy);c.rotate(rot);c.scale(s,s);c.translate(-TAG[0],-TAG[1]);
  for(let i=0;i<NR;i++){
    const hb=[420,520,360,560,460,600,400,540,340,580,440,500][i];
    let h=lerp(hb,hb*[.8,1.12,1.2,.85,1.1,.82,1.25,.9,1.3,.86,1.15,.95][i],sp(t,beat(13)-.02,24));h=lerp(h,[600,380,540,420,600,360,560,480,600,400,560,440][i],sp(t,beat(14)-.02,24));
    // il fumetto si divide in 12 sbarre
    const v=[lerp(100+1720*(i+.5)/NR,160*i+80,sp0),lerp(480,H-h/2+10,sp0),lerp(1720/NR+1,96,sp0),lerp(800,h,sp0)];
    const u=io(t,5.98+.014*i,.26);
    const p=[lerp(v[0],TAG[0],u),lerp(v[1],TAG[1]-TAG[3]/2+36*(i+.5),u)],a=Math.PI/2*u;
    c.save();c.translate(p[0],p[1]);c.rotate(a);const L=lerp(v[3],TAG[2],u),w=lerp(v[2],36+(u>.99?1:0),u);
    rect(-w/2,-L/2,w,L,G);
    const nk=sp0*(1-u);if(nk>.05&&L>200)for(let j=1;j<L/90;j++)rect(-w/2,-L/2+j*90,w,10*nk,K); // zigrinatura del ferro
    c.restore()}
  if(big>0){ // etichetta: angoli tagliati e foro
    const l=TAG[0]-TAG[2]/2-1,tp=TAG[1]-TAG[3]/2-1,k=110*big;poly([[l,tp],[l+k,tp],[l,tp+k]],P);poly([[l,tp+TAG[3]+2],[l+k,tp+TAG[3]+2],[l,tp+TAG[3]+2-k]],P);disc(l+95,TAG[1],30*big,P);
    const e=sp(t,6.60,32);type(word('GRATIS',l+170,TAG[1]-140*e,770,280*e,{mn:.5,wv:wave(t)}),K);
    const q=xo(t,beat(16)-.10,.16);rect(l+140,TAG[1]-22,830*q,44,U)}
  c.restore();
  const nw=io(t,6.0,.16);
  rows(t,[{s:'CHE TUTTI',t:5.20,out:5.60},{s:'STI FERRI',t:5.60,out:6.00},{s:'NON LI',t:6.02,out:6.52},{s:'HO PRESI',t:6.28,out:6.52,w:1.1}],70,lerp(50,60,nw),lerp(W-140,680,nw),lerp(400,H-120,nw),N,{al:0,k:34,mn:.55,mx:1.7});
}
// ===== motore 3D: scatole viste da una camera in orbita
function cam(o){const sy=Math.sin(o.yaw),cy=Math.cos(o.yaw),sx=Math.sin(o.pit),cx=Math.cos(o.pit);
  return(x,y,z)=>{x-=o.x;y-=o.y;z-=o.z;const X=x*cy-z*sy,Z=x*sy+z*cy;const Yy=y*cx-Z*sx,Zz=y*sx+Z*cx;const d=Math.max(60,Zz+o.d);return[CX+X*o.f/d,(o.py??CY)+Yy*o.f/d,d]}}
const area=q=>{let a=0;for(let i=0;i<q.length;i++){const p=q[i],r=q[(i+1)%q.length];a+=p[0]*r[1]-r[0]*p[1]}return a};
function boxes(L,pj){ // y verso l'alto = negativo; disegna dalla più lontana
  for(const b of L)b.q=pj(b.x,-b.h/2,b.z)[2];
  L.sort((a,b)=>b.q-a.q);
  for(const b of L){const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2,y=-b.h;
    const F=[[[x0,y,z0],[x1,y,z0],[x1,0,z0],[x0,0,z0],b.c,1],[[x1,y,z0],[x1,y,z1],[x1,0,z1],[x1,0,z0],b.s],[[x0,y,z1],[x0,y,z0],[x0,0,z0],[x0,0,z1],b.s],[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],b.t]];
    for(const f of F){const q=f.slice(0,4).map(p=>pj(...p));if(area(q)<=0)continue;poly(q,f[4]);
      if(f[5]&&b.st)for(let k=1;k<b.st;k++){const yy=y*k/b.st,g=Math.min(5,b.h*.02)*(b.sa??1);if(g>.2)poly([pj(x0,yy-g,z0),pj(x1,yy-g,z0),pj(x1,yy+g,z0),pj(x0,yy+g,z0)],K)}}
    if(b.disc>0){c.beginPath();for(let i=0;i<28;i++){const a=i/28*Math.PI*2,p=pj(b.x+Math.cos(a)*b.d*.29*b.disc,y,b.z+Math.sin(a)*b.d*.29*b.disc);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.closePath();c.fillStyle=N;c.fill()}
    if(b.top)b.top(pj)}}
// ===== 5. SON VENTIMILA IN CONTANTI : 20 mazzette
const PIL=[CX,770,900,420];
function s5(t){
  fill(P);
  const a=io(t,6.98,.40),z=io(t,7.92,.28);
  const pit=lerp(lerp(Math.PI/2,.62,a),0,z),yaw=lerp(lerp(.10,-.55+.42*(t-7),a),0,z);
  const d=lerp(lerp(274,2050,a),1400,z);
  const L=[];const oc=lerp(1,0,z);
  for(let i=0;i<20;i++){const gx=i%5-2,gz=Math.floor(i/5)-1.5;const me=i===7,o=(i*7)%20;
    const on=me?1:sp(t,7.02+.018*o,30);if(on<.01)continue;
    let h=lerp(10,90+70*hash(i),me?a:on);h=lerp(h,170+190*hash(i+5),sp(t,7.60+.008*o,24));h=lerp(h,130+330*hash(i+31),sp(t,beat(18)-.02+.006*o,26));
    h=lerp(h,420,z);const bw=lerp(300*on,900,z),bd=lerp(143*on,300,z);
    L.push({x:lerp(gx*350,0,z),z:lerp(gz*200,me?0:20,z),w:bw,d:bd,h,c:G,s:K,t:G,st:Math.max(2,Math.round(h/42)),sa:1-z,disc:(me?a:on)*(1-z)})}
  const me=[(7%5-2)*350,(1-1.5)*200];
  const pj=cam({x:lerp(lerp(me[0],0,a),0,z),y:lerp(-60,-210,z),z:lerp(lerp(me[1],0,a),-150,z),yaw,pit,d,f:1400,py:lerp(lerp(CY,760,a),770,z)});
  boxes(L,pj);
  const tb=1-sp(t,7.0,30);if(tb>.02&&t<7.2)type(word('GRATIS',CX-520,CY-225*tb,1240,450*tb,{mn:.5}),K,(X,Z)=>[X,Z-(X-CX)*.10*tb]);
  rows(t,[{s:'SON',t:6.99,out:7.62,w:.6},{s:'VENTIMILA',t:7.12,out:7.62},{s:'IN CONTANTI',t:7.62,out:8.10}],70,45,W-140,lerp(420,380,a),K,{k:32,mn:.6});
}
// ===== 6. CUSCINO / PROMO / DIVANI
function pillow(x,y,w,h,b,col){const l=x-w/2,r=x+w/2,u=y-h/2,d=y+h/2,i=b*h*.20,j=b*w*.07;c.beginPath();c.moveTo(l,u);c.bezierCurveTo(l+w*.25,u+i,r-w*.25,u+i,r,u);c.bezierCurveTo(r-j,u+h*.3,r-j,d-h*.3,r,d);c.bezierCurveTo(r-w*.25,d-i,l+w*.25,d-i,l,d);c.bezierCurveTo(l+j,d-h*.3,l+j,u+h*.3,l,u);c.closePath();c.fillStyle=col;c.fill()}
function sofa(x,y,s,u,col,cu){ // u: 0 cuscino -> 1 divano
  const q=(a,b,w,h,r,k)=>rr(x+(a-w/2)*s,y+(b-h/2)*s,w*s,h*s,r*s,k);
  if(u>0){q(-430,190,40,70*u,0,K);q(430,190,40,70*u,0,K);
    q(0,-90*u,900,320*u,50,col);q(-490*u,60,150*u,280*u,46,col);q(490*u,60,150*u,280*u,46,col)}
  if(u<1)pillow(x,y+60*u*s,lerp(900,860,u)*s,lerp(420,170,u)*s,(1-u),col);
  if(u>0){rr(x-430*s,y+(60-20)*s,860*s,150*s*u,20*s,col);
    rect(x-430*s,y+32*s,860*s,9*s*u,K);rect(x-4*s,y+36*s,9*s,150*s*u,K);
    for(const k of[-1,1])pillow(x+k*210*s,y-50*s,250*s*u,170*s*u,1,cu)}}
function s6(t){
  fill(P);
  if(t<9.16){
    const b=sp(t,8.12,22),sq=1-.30*(sp(t,8.50,40)-sp(t,8.62,16))-.07*pulse(t,19,21),w=900*(1+(1-sq)*.5),h=420*sq;
    pillow(CX,980-h/2,w,h,b,G);
    if(b>.2){disc(CX,980-h/2,24*b,K);c.strokeStyle=K;c.lineWidth=9;for(const[a,q]of[[-1,-1],[1,-1],[-1,1],[1,1]]){c.beginPath();c.moveTo(CX+a*60,980-h/2+q*24);c.lineTo(CX+a*(60+130*b),980-h/2+q*(24+50*b*sq));c.stroke()}}
    rows(t,[{s:'CHE SEMBRA',t:8.08,out:8.50},{s:'UN CUSCINO',t:8.48,out:8.94}],70,45,W-140,lerp(420,500+140*(1-sq),sp(t,8.48)),K,{k:34,mn:.6});
  }
  const y=770;
  if(t>=9.16){
    const u=sp(t,9.20,22),m=io(t,9.76,.26);
    // un divano, poi divani
    const s=lerp(1.12,.40,m);
    if(m<=0)sofa(CX,y,s,u,G,N);
    else{const col=[G,U,N,G,N,U],pan=(t-9.8)*40+110*(sp(t,beat(23),24)+sp(t,beat(24),24));
      for(let r=-1;r<=1;r++)for(let q=-2;q<=2;q++){const me=!r&&!q;const g=me?1:sp(t,9.80+.03*(Math.abs(r)+Math.abs(q)),26);if(g<.02)continue;
        const X=CX+q*520*lerp(3,1,m),Yy=lerp(y,740,m)+r*225*lerp(3,1,m);const k=me?G:col[((q+2)*2+r+1)%6];sofa(X+(r?1:-1)*pan*m,Yy,s*g,1,k,k===N?P:N)}}
    rows(t,[{s:'DA DIVANI',t:9.22,out:9.80},{s:'E DIVANI',t:9.78,out:10.52}],70,45,W-140,lerp(400,360,m),K,{k:32,mn:.6});
  }
  // fascia promo
  const a=io(t,8.86,.20),b=io(t,9.16,.20);if(a>0&&b<1){c.save();c.translate(CX,CY);c.rotate(-.11);const h=460*(1-b),L=2300;rect(-L/2,-h/2,L*a,h,U);
    c.beginPath();c.rect(-L/2,-h/2,L*a,h);c.clip();const x=-(t-9.06)*620;for(let i=-1;i<3;i++)type(word('IN PROMO',-720+x+i*1580,-150*(1-b),1440,300*(1-b),{mn:.6}),N);c.restore()}
}
// ===== 7. YEAH / PO PO : ogni colpo è un rettangolo che esplode
const HIT=[[10.50,G],[beat(25)-.02,N],[11.20,U],[11.46,P],[beat(27)-.02,N],[12.13,K],[12.38,G]];
function s7(t){
  if(t<10.8)s6(Math.min(t,10.62));
  for(const[a,col]of HIT){if(t<a)continue;const u=xo(t,a,.26);box([CX,CY,(W+4)*u,(H+4)*u],col)}
  if(t<11.24)rows(t,[{s:'YEAH',t:10.52,out:11.18},{s:'YEAH',t:beat(25)-.02,out:11.18,w:1}],70,60,W-140,H-120,K,{k:34,mn:.6});
  const po=(a,o,x,y,w,h,col)=>{if(t<a||t>o+.2)return;const e=sp(t,a,34)*(1-sp(t,o,40));if(e<.02)return;type(word('PO',x,y+h/2*(1-e),w,h*e,{mn:.5,wv:wave(t)}),col)};
  const c1=t<11.46?N:K;po(11.20,12.10,80,90,840,900,c1);po(11.46,12.10,1000,90,840,900,K);
  const c2=t<12.38?P:K;po(12.13,12.86,80,70,W-160,450,c2);po(12.38,12.86,80,560,W-160,450,K);
}
// ===== 8. PER CAMBIARE VITA NE HO VISSUTE UN PO'
// pannelli che girano: metà giro vecchio colore, metà nuovo
function flap(t,a,from,col,n=10){for(let i=0;i<n;i++){const u=cl((t-a-.012*i)/.13);if(u<=0)continue;const s=Math.abs(Math.cos(Math.PI*u)),x=W*i/n,w=W/n;
  if(u<1)rect(x-1,0,w+2,H,K);rect(x+w/2*(1-s)-(u<1?0:1),0,w*s+(u<1?0:2),H,u<.5?from:col)}}
const FAN=[1450,930];
function s8(t){
  if(t<13.0)s7(t);else fill(N);
  flap(t,12.84,G,N);if(t>13.34)flap(t,13.35,N,P);
  // ventaglio: le vite
  const n=7,op=sp(t,13.78,18),cl2=io(t,14.24,.22),out=io(t,14.60,.16);
  if(t>13.4){const col=[U,N,K,G,U,N,G];
    for(let i=0;i<n;i++){const r=(i-3)/3,ang=r*.66*op*(1-.72*cl2)+.10*Math.sin((t-13.8)*3)*op,en=sp(t,13.42+.02*i,28);
      c.save();c.translate(FAN[0],FAN[1]+(1-en)*900+out*900);c.rotate(ang);rr(-150,-700,300,480,0,col[i]);
      c.fillStyle=P;c.fillRect(-150,-700,300,0);c.strokeStyle=P;c.lineWidth=8;c.strokeRect(-150,-700,300,480);
      disc(0,-460,68,col[i]===N?G:col[i]===G?N:P);c.restore()}}
  rows(t,[{s:'PER',t:12.90,out:13.36,w:.7},{s:'CAMBIARE',t:12.98,out:13.36}],70,60,W-140,H-120,K,{k:34,mn:.6});
  rows(t,[{s:'VITA NE',t:13.38,out:14.24},{s:'HO',t:13.78,out:14.24,w:.8},{s:'VISSUTE',t:13.88,out:14.24},{s:"UN PO'",t:14.24,out:14.68}],70,70,780,H-140,K,{al:0,k:32,mn:.5,mx:1.7});
}
// ===== 9. PO PO PO PO : gradini
const ST=[[14.70,300,G,K],[14.90,510,U,N],[15.54,720,P,K],[15.76,930,N,K]];
function s9(t){
  if(t<14.95)s8(t);
  const u=xo(t,14.68,.22);if(u>0)rect(0,H*(1-u),W,H*u+1,K);
  const m=io(t,15.46,.18),cw=lerp(960,480,m),H0=[560,960];
  ST.forEach(([a,h,col,tc],i)=>{if(t<a)return;const hh=i<2?lerp(H0[i],h,m):h,e=xo(t,a,.20),y=H-hh*e*(1+.03*pulse(t));rect(cw*i,y,cw+1,H-y+2,col);
    type(word('PO',cw*i+40,y+36,cw-80,Math.min(lerp(720,330,m),hh-70)*Math.min(1,e),{mn:.4,mx:1.5,wv:wave(t)}),tc)});
}
// ===== 10. OSSERVO DALLA CIMA TUTTO CIÒ CHE HO : la scala diventa una città
function s10(t){
  const g=io(t,16.14,.42),dn=io(t,16.62,.46),far=io(t,17.06,.44),end=io(t,17.62,.40);
  fill(K);
  const pit=lerp(lerp(.0,.55,g),Math.PI/2,Math.max(dn*.62,end)),yaw=(.46*g-.22*(t-16.1)*g)*(1-end);
  let d=lerp(1400,4300,g);d=lerp(d,4700,dn);d=lerp(d,6400,far);d=lerp(d,3840*1400/440,end);
  const L=[];const gap=lerp(0,70,g)*(1-end);
  for(let ix=0;ix<8;ix++)for(let iz=0;iz<4;iz++){
    const id=iz*8+ix,st=iz===0&&ix>=2&&ix<6?ST[ix-2]:null;
    const en=st?1:sp(t,16.16+.012*((id*5)%32),18);if(en<.01)continue;
    let h=st?st[1]:(260+900*hash(id+3))*en;h*=1+.05*pulse(t,37,41)*(hash(id)-.3);if(st)h*=1-.28*g;
    h=lerp(h,30,end);const col=st?st[2]:[G,U,P,N,G,N,U,P][(id*3+iz)%8];
    L.push({x:-1920+480*(ix+.5),z:1829/4*(iz+.5),w:480-gap,d:1829/4-gap,h,c:end>.6?G:col,s:end>.6?G:(col===U?N:U),t:G,disc:(st?g:en)*(1-end)})}
  const pj=cam({x:0,y:lerp(-540,lerp(-300,0,far),g),z:lerp(0,914,g),yaw,pit,d,f:1400,py:lerp(lerp(CY,lerp(790,760,dn),g),CY,end)});
  // piazza
  if(g>0&&end<.98){const m=140*g*(1-end),q=[[-1920-m,0,-m],[1920+m,0,-m],[1920+m,0,1829+m],[-1920-m,0,1829+m]].map(p=>pj(...p));if(area(q.slice().reverse())>0)poly(q,N)}
  boxes(L,pj);
  if(end>.3)disc(CX,lerp(770,CY,end),61*io(t,17.80,.2),N);
  if(t<16.5){const f=1-sp(t,16.14,34);ST.forEach(([a,h,col,tc],i)=>{if(f>.02)type(word('PO',480*i+40,H-h+36,400,Math.min(330,h-70)*f,{mn:.4,mx:1.5}),tc)})}
  rows(t,[{s:'OSSERVO',t:16.18,out:16.60},{s:'DALLA CIMA',t:16.60,out:17.08},{s:'TUTTO CIÒ',t:17.08,out:17.62},{s:'CHE HO',t:17.62,out:17.99}],70,40,W-140,340,N,{k:32,mn:.6});
}
// ===== 11. 22 ▭ SIMBA -> banconota
function s11(t){
  fill(K);const a=sp(t,18.06,30),z=io(t,18.58,.26);
  const f=a*(1-z),tot=360+40+440+40+860,x0=(W-tot)/2,nx=lerp(CX,x0+360+40+220,f);
  const A=word('22',0,CY-105,360,210,{al:1,mx:1.6,wv:wave(t)}),S=word('SIMBA',0,CY-105,860,210,{al:0,mx:1.6,wv:wave(t)});
  if(f>.01){type(A,N,(X,Z)=>[lerp(nx,x0+X,f),CY+(Z-CY)*f]);type(S,N,(X,Z)=>[lerp(nx,x0+880+X,f),CY+(Z-CY)*f])}
  const k=1+.06*pulse(t,42,42)*(1-z);note(nx,CY,440*k,210*k)}
// ---------- regia
function draw(t){t=cl(t,0,DUR);
  if(t<1.74)s1(t);else if(t<3.44)s2(t);else if(t<5.18)s3(t);else if(t<6.98)s4(t);else if(t<8.18)s5(t);else if(t<10.5)s6(t);else if(t<12.84)s7(t);else if(t<14.68)s8(t);else if(t<16.14)s9(t);else if(t<18.06)s10(t);else s11(t)}
const cv=document.getElementById('c'),main=cv.getContext('2d',{alpha:false}),off=new OffscreenCanvas(W,H),oc=off.getContext('2d',{alpha:false});
// sotto-campioni reali del movimento: la sfocatura segue velocità e direzione
window.seek=(t,n=1,span=0)=>{for(let i=0;i<n;i++){c=oc;c.setTransform(1,0,0,1,0,0);c.lineCap='butt';draw(t+span*(n>1?i/n:0));main.globalAlpha=1/(i+1);main.drawImage(off,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
