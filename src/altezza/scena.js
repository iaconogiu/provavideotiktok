const F=__GLYPHS__;
const W=1920,H=1080,DUR=31.6;
const PNK='#FFB0C8',ORG='#FF5A1F',TEA='#00545C',WHT='#FFFFFF',INK='#0B0B0D';
const main=document.getElementById('c'),mctx=main.getContext('2d');let x;
/* ---------- tempo ---------- */
const P=60/119.5,B0=.04,bt=n=>B0+n*P,bar=n=>B0+n*4*P;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const ex=(t,k=18)=>t<=0?0:1-Math.exp(-k*t);
const sp=(t,w=20)=>t<=0?0:1-(1+w*t)*Math.exp(-w*t);
const inn=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:(2**(9*u)-1)/511};
const io=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:u<.5?2**(16*u-9):1-2**(7-16*u)};
const pulse=(t,k=7)=>{const p=(((t-B0)/P)%1+1)%1*P;return Math.exp(-k*p)};
/* ---------- lettere ---------- */
const cap=F.cap,GL={};
for(const c in F.G){const g=F.G[c],p=new Path2D();for(const [k,...v] of g.p){if(k==='M')p.moveTo(...v);else if(k==='L')p.lineTo(...v);else if(k==='C')p.bezierCurveTo(...v);else if(k==='Q')p.quadraticCurveTo(...v);else p.closePath()}GL[c]={a:g.a,p}}
const TR=14;
function lay(s){const o=[];let X=0;for(let i=0;i<s.length;i++){o.push([s[i],X]);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return{o,w:X}}
// testo in un riquadro: riempie la larghezza, con stiramento limitato (lo/hi)
function B(s,X,Y,w,h,col,o={}){if(h<2||w<2)return;const L=lay(s),ky=h/cap;let kx=w/L.w,k2=ky;const hi=o.hi||1.3,lo=o.lo||.8;if(kx>ky*hi)kx=ky*hi;if(kx<ky*lo)k2=kx/lo;
  const rw=L.w*kx,rh=cap*k2,al=o.al===undefined?.5:o.al,va=o.va===undefined?.5:o.va;x.save();x.translate(X+(w-rw)*al,Y+(h-rh)*va+rh);x.scale(kx,k2);x.fillStyle=col;for(const [c,gx] of L.o){x.save();x.translate(gx,0);x.fill(GL[c].p);x.restore()}x.restore()}
// parole: ognuna arriva dal basso e spinge in alto la precedente (la torre sale sempre)
function say(l,t,X,Y,w,h,col,o={}){let i=-1;while(i+1<l.length&&t>=l[i+1][0])i++;if(i<0)return;const e=ex(t-l[i][0],o.k||32),D=h*1.32;x.save();x.beginPath();x.rect(X-40,Y-h*.24,w+80,h*1.3);x.clip();
  const c=j=>typeof col==='function'?col(j):col,gr=1+.035*ex(t-l[i][0]-.05,4);
  if(i>0&&e<.995)B(l[i-1][1],X,Y-e*D,w,h,c(i-1),o);const g=o.still?1:gr;B(l[i][1],X-(g-1)*w*.5*(o.al===0?0:1),Y+(1-e)*D-(g-1)*h*.5,w*g,h*g,c(i),o);x.restore()}
const box=(a,b,w,h,c,r=0)=>{if(w<=0||h<=0)return;x.fillStyle=c;if(!r){x.fillRect(a,b,w,h);return}x.beginPath();x.roundRect(a,b,w,h,Math.max(0,Math.min(r,w/2,h/2)));x.fill()};
const circ=(a,b,r,c)=>{if(r<=0)return;x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
const arc=(a,b,r,s,e,w,c)=>{if(r<=0||w<=0)return;x.strokeStyle=c;x.lineWidth=w;x.lineCap='butt';x.beginPath();x.arc(a,b,r,s,e);x.stroke()};
const at=(X,Y,s,r,f,sy)=>{if(s<=.001)return;x.save();x.translate(X,Y);if(r)x.rotate(r);x.scale(s,sy===undefined?s:sy);f();x.restore()};
const hexmix=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const p=q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16)),u=p(a),v=p(b);return`rgb(${u.map((n,i)=>Math.round(mix(n,v[i],k)))})`};
/* ---------- il mattone: una sola forma che cambia per tutto il film ---------- */
const N=160;
function res(pts){ // ricampiona per lunghezza partendo dal punto piu' in alto al centro, in senso orario
  let A=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];A+=p[0]*q[1]-q[0]*p[1]});if(A<0)pts=pts.slice().reverse();
  const d=[];let T=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);d.push(l);T+=l});
  const o=[];let i=0,ac=0;for(let n=0;n<N*4;n++){const s=n/(N*4)*T;while(i<pts.length-1&&ac+d[i]<s){ac+=d[i];i++}const p=pts[i],q=pts[(i+1)%pts.length],u=d[i]?(s-ac)/d[i]:0;o.push([mix(p[0],q[0],u),mix(p[1],q[1],u)])}
  let b=0,bv=1e9;o.forEach((p,j)=>{const v=p[1]+Math.abs(p[0])*.6;if(v<bv){bv=v;b=j}});const r=[];for(let n=0;n<N;n++)r.push(o[(b+n*4)%(N*4)]);return r}
const RRp=(w,h,r)=>{const p=[];r=Math.min(r,w/2,h/2);for(const [cx,cy,a] of[[w/2-r,-h/2+r,-1],[w/2-r,h/2-r,0],[-w/2+r,h/2-r,1],[-w/2+r,-h/2+r,2]])for(let i=0;i<=12;i++){const q=(a+i/12)*Math.PI/2;p.push([cx+Math.cos(q)*r,cy+Math.sin(q)*r])}return p};
const path2=(d)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',d);const L=e.getTotalLength(),p=[];for(let i=0;i<700;i++){const q=e.getPointAtLength(L*i/700);p.push([q.x,q.y])}return p};
const SH={
 brick:res(RRp(420,190,0)),slab:res(RRp(1500,80,0)),dot:res(RRp(60,60,0)),
 cup:res(path2('M-190,-150 L190,-150 L165,60 Q150,150 60,150 L-60,150 Q-150,150 -165,60 Z')),
 disc:res(RRp(460,460,230)),
 bag:res(path2('M-330,-190 L330,-190 L400,250 Q402,300 350,300 L-350,300 Q-402,300 -400,250 Z')),
 dial:res(path2('M-430,200 A430,430 0 0 1 430,200 Z')),
 pill:res(RRp(1180,440,220)),win:res(RRp(190,210,0)),face:res(RRp(860,860,430)),
 house:res(path2('M0,-330 L400,-40 L320,-40 L320,300 L-320,300 L-320,-40 L-400,-40 Z')),
 dog:res(path2('M-470,-190 L-330,-260 L-300,-330 L-235,-255 L-190,-215 L-170,-110 L300,-110 Q400,-120 440,-260 L490,-245 Q480,-90 400,-30 L400,300 L300,300 L300,120 L-110,120 L-110,300 L-210,300 L-210,20 L-250,-90 L-450,-100 Z')),
 pad:res(path2('M-250,-190 Q0,-150 250,-190 Q400,-200 450,-20 L500,190 Q510,310 410,300 Q350,290 270,150 Q0,120 -270,150 Q-350,290 -410,300 Q-510,310 -500,190 L-450,-20 Q-400,-200 -250,-190 Z')),
 book:res(RRp(1300,300,14)),cal:res(RRp(1640,330,0)),
 tocco:res(path2('M0,-190 L520,-10 L300,66 L300,200 Q0,300 -300,200 L-300,66 L-520,-10 Z')),
 head:res(RRp(200,200,100)),O:res(RRp(250,300,125))};
const drawP=(p,X,Y,s,c,r=0,sy)=>{x.save();x.translate(X,Y);if(r)x.rotate(r);x.scale(s,sy===undefined?s:sy);x.fillStyle=c;x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill();x.restore()};
// [inizio, durata, piano, forma, x, y, scala, colore]
const HK=[
 [-9,.1,0,'brick',960,135,1.42,ORG],
 [bar(1)-.25,.38,1,'slab',960,800,1,ORG],
 [2.74,.24,1,'dot',1800,150,1,ORG],
 [bar(2)-.25,.38,2,'cup',1500,910,1,ORG],
 [4.42,.22,2,'cup',1500,610,1,ORG],[4.70,.22,2,'cup',1500,310,1,ORG],
 [bar(3)-.25,.38,3,'disc',790,330,1,TEA],[7.38,.30,3,'disc',420,330,1,TEA],
 [bar(4)-.25,.38,4,'bag',1430,640,1,PNK],[9.34,.34,4,'dial',1430,640,1,PNK],
 [bar(5)-.25,.38,5,'pill',960,350,1,INK],
 [bar(6)-.25,.38,6,'win',1085,930,1,ORG],
 [bar(7)-.25,.38,7,'face',500,560,1,ORG],
 [bar(8)-.25,.38,8,'house',960,390,1,PNK],[16.98,.30,8,'dog',960,390,1,PNK],[17.34,.30,8,'pad',960,380,1,PNK],
 [bar(9)-.25,.38,9,'book',960,930,1,WHT],[19.86,.005,9,'book',960,270,1,INK],
 [bar(10)-.25,.38,10,'cal',960,260,1,INK],[20.96,.36,10,'tocco',960,330,1.15,INK],
 [bar(11)-.25,.38,11,'head',1480,640,1,ORG],[23.12,.40,11,'head',1480,250,1,ORG],
 [bar(12)-.25,.38,12,'O',1650,420,1,INK]];
let _c={};
function hero(t){let i=0;while(i+1<HK.length&&t>=HK[i+1][0])i++;const b=HK[i],a=i?HK[i-1]:b,k=i?io(t,b[0],b[0]+b[1]):1;
  // due fasi: prima parte la forma, poi arriva la posizione
  const pt=SH[a[3]].map((p,j)=>[mix(p[0]*a[6],SH[b[3]][j][0]*b[6],k),mix(p[1]*a[6],SH[b[3]][j][1]*b[6],k)]);
  return{i,k,pt,X:mix(a[4],b[4],k),Y:mix(a[5]-a[2]*H,b[5]-b[2]*H,k),c:hexmix(a[7],b[7],cl(k*1.6-.3)),n:b[3],f:b[2]}}
const HX=(n,f)=>HK.find(h=>h[3]===n&&h[2]===f);
/* ---------- PIANI ---------- */
const BG=[PNK,INK,WHT,ORG,TEA,WHT,INK,WHT,TEA,ORG,WHT,TEA,ORG];
const FL=[];
// 1: parole = mattoni
const W0=[[-.02,'POSSO',ORG,INK],[.24,'VIVERE',INK,WHT],[.62,'SOLO DI',WHT,INK],[1.06,'TE',TEA,PNK]],E0=[1.31,1.54,1.76];
FL[0]={back(t){const e0=ex(t-.0,20);
   const hs=W0.map((w,i)=>i?ex(t-w[0],20):1),tot=Math.max(1,hs.reduce((a,b)=>a+b,0));
   const y1=mix(635,H,e0),wd=mix(420,W,e0);let y=y1;
   W0.forEach((w,i)=>{const full=mix(190,H,e0);const h=full*hs[i]/tot*(i===0&&t<=0?1:1);if(h<1)return;y-=h;box(W/2-wd/2,y,wd,h+1,w[2]);
     if(i===3&&t>E0[0]){for(let j=0;j<3;j++){const q=ex(t-E0[j],26);if(q<=0)continue;const cw=W/3;x.save();x.beginPath();x.rect(j*cw,y,cw+1,h+1);x.clip();box(j*cw,y+h*(1-q),cw+1,h+1,[PNK,ORG,PNK][j]);B('EH',j*cw+60,y+h*(1-q)+h*.12,cw-120,h*.76,INK);x.restore()}if(t<E0[2])for(let j=0;j<3;j++)if(t<E0[j]){}}
     x.save();x.beginPath();x.rect(0,y,W,h);x.clip();if(!(i===3&&t>E0[0]))B(w[1],W/2-wd/2+wd*.03,y+h*.12,wd*.94,h*.76*(i?1:e0),w[3],{hi:9,lo:.5});x.restore()})},front(){}};
// 2: senza appoggio si cade
const W1=[[2.06,'MA NON SO'],[2.36,'VIVERE'],[2.75,'SENZA']];
FL[1]={back(t){const a=ex(t-3.24,22),g=t-2.98,fall=g>0?1700*g*g*2.6:0;
   if(t<3.6){if(t<2.98)say(W1,t,210,230,1500,530,WHT,{hi:1.5,lo:.6});else at(960,495+fall,1,g*.55,()=>B('SENZA',-750,-265,1500,530,WHT,{hi:1.5}))}
   if(a>0){const st=mix(.12,1,a)*(1+.03*pulse(t,6));B('AH',110,H-60-930*st,1500,930*st,PNK,{hi:2.6,lo:.3,al:0,va:1})}},front(){}};
// 3: tre caffe'
const W2=[[4.0,'LA MATTINA'],[4.5,'PRENDI'],[4.75,'TRE'],[4.9,'CAFFÈ'],[5.38,'EH'],[5.57,'EH EH'],[5.77,'EH EH EH']];
const EHc=[5.77,5.57,5.38];
function cupDeco(X,Y,j,t,h){const lv=1-ex(t-EHc[j],10),r=.0;arc(X+205,Y-35,62,-Math.PI/2,Math.PI/2,34,ORG);x.save();x.translate(X,Y);x.fillStyle=INK;const top=mix(118,-110,lv);x.beginPath();const wa=q=>mix(152,176,cl((60-q)/200));if(lv>.02){x.moveTo(-wa(top),top);x.lineTo(wa(top),top+10*Math.sin(t*9+j)*lv);x.lineTo(145,60);x.quadraticCurveTo(132,128,56,128);x.lineTo(-56,128);x.quadraticCurveTo(-132,128,-145,60);x.fill()}x.restore()}
FL[2]={back(t){box(0,H-20,W,20,INK);say(W2,t,70,330,1090,500,INK,{hi:1.9,lo:.6,al:0});
   // le tazze gia' posate
   if(t>4.42)drawP(SH.cup,1500,910,1,ORG);if(t>4.70)drawP(SH.cup,1500,610,1,ORG);if(t>5.68)drawP(SH.cup,1500,310,1,ORG)},
 front(t){const s=[4.18,4.6,4.88];[910,610,310].forEach((y,j)=>{if(t>s[j]&&(j<2||true)){if(j===2&&t<4.88)return;cupDeco(1500,y,j,t)}})}};
// 4: dipendenza / indipendenza
const W3=[[6.08,'AMO OGNI'],[6.34,'TUA'],[6.48,'DIPENDENZA'],[7.3,'LA TUA']];
FL[3]={back(t){const fr=sp(t-7.44,16),a=ex(t-6.12,16);
   if(t>7.72)drawP(SH.disc,420,330,1,TEA);
   },
 front(t){const fr=io(t,7.38,7.68),a=ex(t-6.1,16);if(t<5.95)return;const x1=mix(790,420,fr),x2=mix(mix(2400,1130,a),1500,fr),y=330,ro=pulse(t,8)*10;
   circ(x1,y,140-ro*.4,ORG);
   arc(x2,y,185+ro*.5,0,7,90,WHT);
   if(fr<.6){const m=(x1+x2)/2;x.save();x.beginPath();x.rect(m-160,60,320,y-60);x.clip();arc(x1,y,185,0,7,90,TEA);x.restore()}
   const q=ex(t-7.44,26);
   if(t<7.44)say(W3,t,70,660,1780,330,INK,{hi:1.7});else{const L1=lay('DIPENDENZA').w,L2=lay('IN').w+TR,k=1780/(L1+L2),xx=70+mix(-0,L2*k,q);const w1=L1*mix(1780/L1,k,q);
     x.save();x.beginPath();x.rect(0,560,W,500);x.clip();B('DIPENDENZA',W-70-w1,660+(1-ex(t-7.40,34))*430,w1,330,INK,{hi:9,lo:.1});B('IN',70-(1-q)*600,660,L2*k-TR*k,330,WHT,{hi:9,lo:.1});x.restore()}}};
// 5: borsa -> indicatore benzina
const W4=[[8.24,'TI LASCIO'],[8.53,'NELLA'],[8.72,'BORSA'],[9.0,'I SOLDI'],[9.24,'PER LA'],[9.56,'BENZA']];
FL[4]={back(t){const hb=ex(t-8.24,18)*(1-io(t,9.34,9.6));if(hb>.01)at(1430,455,1,0,()=>{x.beginPath();x.strokeStyle=ORG;x.lineWidth=46;x.moveTo(-190,20);x.bezierCurveTo(-190,-330*hb,190,-330*hb,190,20);x.stroke()});
   [8.96,9.08,9.2].forEach((s,j)=>{const u=t-s;if(u<0||t>9.6)return;const y=-160+Math.min(1,ex(u,9))*720;at(1430+(j-1)*150,y,1,(j-1)*.16,()=>{box(-150,-80,300,160,WHT);box(-132,-62,264,124,ORG);circ(0,0,42,WHT)})});
   say(W4,t,70,330,850,480,WHT,{hi:1.7,lo:.6,al:0});if(t>9.76)drawP(SH.dial,1430,640,1,PNK)},
 front(t){if(t<9.36){const c=ex(t-8.3,18);box(1430-46*c,455,92*c,76*c,INK)}
   const d=ex(t-9.56,16);if(d>0){const cx=1430,cy=840;for(let i=0;i<=8;i++){const a=Math.PI*(1+i/8);at(cx+Math.cos(a)*365,cy+Math.sin(a)*365,1,a+Math.PI/2,()=>box(-9,-40*d,18,80*d,i>5?ORG:INK))}
     const n=Math.PI*(1.04+.86*sp(t-9.6,11))+.02*Math.sin(t*30)*Math.exp(-(t-9.6)*3);at(cx,cy,1,n,()=>{x.fillStyle=INK;x.beginPath();x.moveTo(0,-20);x.lineTo(300*d,0);x.lineTo(0,20);x.fill()});circ(cx,cy,56*d,INK);box(cx-60,cy,120,70,TEA)}}};
// 6: interruttore
const W5=[[10.1,'MA NON HO'],[10.37,'C*NNE'],[10.62,'STASERA'],[11.03,'COL CONTATTO'],[11.53,'DENTRO']];
FL[5]={on:t=>io(t,11.34,11.64),back(t){const o=this.on(t);if(o>0){x.save();x.beginPath();x.rect(0,0,W,H);x.clip();circ(1330,350,o*1750,PNK);x.restore()}say(W5,t,110,690,1700,330,j=>j===1?ORG:INK,{hi:1.7});if(t>11.74)drawP(SH.pill,960,350,1,ORG)},
 front(t){if(t<10.05)return;const o=this.on(t),a=ex(t-10.06,18);if(o>0&&t<12.4){x.save();x.beginPath();x.roundRect(370,130,1180,440,220);x.clip();circ(1330,350,o*1200,ORG);x.restore()}
   const n=.0,w=pulse(t,9)*8,tr=t<11.3?14*Math.sin((t-10)*Math.PI/P):0;circ(mix(590,1330,o)+tr*(1-o),350,(172+w)*a,WHT)}};
// 7: palazzo
const W6=[[12.14,'LO SO'],[12.3,'CHE STIAMO'],[12.66,'SUL C*ZZO'],[13.06,'NEL MIO'],[13.33,'APPARTAMENTO']];
FL[6]={back(t){for(let r=0;r<2;r++)for(let c=0;c<8;c++){const X=5+c*240+25,Y=r?825:45;if(r&&c===4)continue;const o=((c*5+r*3)%8),s=12.04+o*P/3,a=ex(t-s,22),an=ex(t-12.68-c*.02,18);box(X,Y,190,210,TEA);box(X,Y+210*(1-a),190,210*a,(c+r)%3?PNK:WHT);
     // vicini affacciati
     if(an>0&&a>.5){x.save();x.beginPath();x.rect(X,Y,190,210);x.clip();const b=(1-an)*170+10*Math.sin(t*Math.PI/P*2+c);circ(X+95,Y+100+b,42,INK);box(X+35,Y+150+b,120,120,INK,50);x.restore()}}
   say(W6,t,90,400,1740,290,j=>j===4?ORG:WHT,{hi:1.8});if(t>13.76)drawP(SH.win,1085,930,1,ORG)},
 front(t){const a=ex(t-13.06,18);if(t>12.3){box(1085-3,825,6,210,INK);box(990,928,190,6,INK)}
   if(a>0){x.save();x.beginPath();x.rect(990,825,190,210);x.clip();const b=(1-a)*170;circ(1052,935+b,38,INK);circ(1118,945+b,34,WHT);box(1005,980+b,85,100,INK,40);box(1086,985+b,72,100,WHT,36);x.restore()}}};
// 8: sorridi
const W7=[[14.1,'MA SORRIDI'],[14.51,'È TUTTO'],[14.76,'APPOSTO'],[15.1,'LORO'],[15.24,'STARANNO'],[15.58,'MEGLIO']];
FL[7]={back(t){say(W7,t,1010,330,850,480,INK,{hi:1.8,lo:.6,al:0});if(t>15.78)drawP(SH.face,500,560,1,ORG)},
 front(t){if(t<14.12)return;const a=ex(t-14.12,18),s=mix(-1,1,io(t,14.18,14.5)),bl=1-.92*Math.exp(-(((t-15.12)/.05)**2)),dx=26*Math.sin((t-14.1)*Math.PI/P/2);
   for(const q of[-1,1])box(500+q*150-38+dx,430-75*a*bl,76,150*a*bl,INK,38);
   x.strokeStyle=INK;x.lineWidth=54*a;x.lineCap='round';x.beginPath();x.moveTo(500-210+dx,660-20*s);x.quadraticCurveTo(500+dx,660+210*s*(1+.12*pulse(t,7)),500+210+dx,660-20*s);x.stroke()}};
// 9: casa -> cane -> joypad
const W8=[[16.1,'CI VEDO'],[16.48,'CON UNA'],[16.76,'CASA'],[17.03,'UN CANE'],[17.23,'E UNA'],[17.38,'PLAYSTATION']];
FL[8]={back(t){say(W8,t,110,735,1700,280,WHT,{hi:1.8});if(t>17.70)drawP(SH.pad,960,380,1,PNK)},
 front(t){const h=ex(t-16.26,18)*(1-io(t,16.94,17.1));if(h>0){box(960-65*h,690-190*h,130*h,190*h,TEA);for(const q of[-1,1])box(960+q*200-55*h,430-55*h,110*h,110*h,WHT);box(1180,130,70,170*h,PNK)}
   const d=ex(t-17.2,24)*(1-io(t,17.34,17.5));if(d>0){circ(640,190,17*d,INK);circ(496,205,20*d,INK)}
   const p=ex(t-17.56,20);if(p>0){const Y=350;box(960-300-75*p,Y-24,150*p,48,INK);box(960-300-24,Y-75*p,48,150*p,INK);[[0,-70],[70,0],[0,70],[-70,0]].forEach(([a,b],i)=>circ(1260+a,Y+b,30*p*(1+.5*Math.exp(-14*Math.max(0,t-17.5-i*P/4))),[ORG,WHT,TEA,INK][i]));circ(960-120,Y+80,46*p,TEA);circ(960+120,Y+80,46*p,TEA)}}};
// 10: libri sotto pressione
const W9=[[18.12,'TU CHE',WHT,INK],[18.31,'STUDI',INK,WHT],[18.54,"PER L'ESAME",PNK,INK],[19.0,'FINO A CHE',TEA,WHT],[19.38,'TI',WHT,INK],[19.6,'STRESSA',INK,ORG]];
FL[9]={back(t){let y=H;const st=ex(t-19.6,14);let k=-1;while(k+1<6&&t>=W9[k+1][0])k++;
   const hh=W9.map((w,i)=>{if(i>k)return 0;const nx=i<5?ex(t-W9[i+1][0],18):0,ol=mix(150,112,st);return mix(380,ol,nx)*ex(t-w[0],30)});
   W9.forEach((w,i)=>{if(hh[i]<1)return;const off=[0,70,-60,40,-90,0][i]*(1-.0*st),jit=i<5?st*(26*Math.sin(t*17+i*2.1))*Math.exp(-2.2*(t-19.6)):0,wd=[1300,1220,1380,1280,1180,1420][i]*(1+(i<5?.10*st:0));y-=hh[i];const X=960+off+jit-wd/2;const dr=(1-ex(t-w[0],30))*-900;
     box(X,y+dr,wd,hh[i]-6,w[2],14);box(X+36,y+dr,14,hh[i]-6,w[3]===WHT?ORG:w[3]===ORG?PNK:ORG);B(w[1],X+90,y+dr+hh[i]*.14,wd-150,hh[i]*.70,w[3],{hi:2.4,lo:.5})})},front(){}};
// 11: 24 mesi -> tocco
const W10=[[20.18,'RICORDA'],[20.43,'CHE TRA'],[20.68,'DUE ANNI'],[20.98,'TI CHIAMO'],[21.28,'DOTTORESSA']];
FL[10]={back(t){say(W10,t,90,mix(560,640,io(t,20.9,21.2)),1740,mix(440,380,io(t,20.9,21.2)),j=>j===4?ORG:INK,{hi:1.8});if(t>21.78){drawP(SH.tocco,960,330,1.15,INK)}},
 front(t){if(t>20.2&&t<21.05){const o=1-io(t,20.84,21.04);for(let i=0;i<24;i++){const c=i%12,r=i/12|0,a=ex(t-20.2-.004*i,24)*o,f=ex(t-20.22-i*.026,24);const X=140+12+c*135.3+63,Y=95+12+r*157+75;box(X-58*a,Y-68*a,116*a,136*a,WHT);box(X-58*a,Y+68*a-136*a*f,116*a,136*a*f,i>=12?ORG:PNK)}}
   const k=ex(t-21.26,14);if(k>0){const s=1.15,sw=.16*Math.sin((t-21.3)*Math.PI/P)*Math.exp(-1*(t-21.3));x.save();x.translate(960,330);x.scale(s,s);x.fillStyle=TEA;x.beginPath();x.moveTo(0,-190);x.lineTo(520,-10);x.lineTo(0,170);x.lineTo(-520,-10);x.fill();x.strokeStyle=ORG;x.lineWidth=16;x.lineCap='round';x.beginPath();x.moveTo(0,-14);x.lineTo(430*k,18*k);x.stroke();if(k>.6){x.translate(430,18);x.rotate(sw);box(-8,0,16,140*(k-.6)/.4,ORG);box(-26,120*(k-.6)/.4,52,80*(k-.6)/.4,ORG,10)}x.restore()}}};
// 12: piedi a terra, testa alta
const W11=[[22.1,'QUINDI'],[22.26,'TIENI'],[22.52,'I PIEDI'],[22.76,'A TERRA'],[23.14,'MA ALZA'],[23.31,'QUELLA'],[23.54,'TESTA']];
FL[11]={back(t){const up=io(t,23.12,23.52),hy=mix(640,250,up),a=ex(t-22.02,18);
   // gambe, corpo, scarpe
   if(a>0){const top=hy+130,hip=mix(top+190,top+330,up);const br=8*Math.sin((t-22)*Math.PI/P);
     box(1480-105,mix(H,hip,a),84,H-hip,INK);box(1480+21,mix(H,hip,a),84,H-hip,INK);box(1480-130,mix(H,top,a),260,hip-top+20,PNK,70);
     const ar=mix(.18,2.75,up);for(const q of[-1,1])at(1480+q*112,top+56,a,-q*ar+q*.02*br,()=>box(-30,0,60,mix(190,260,up),PNK,30));
     const st=1+.25*Math.exp(-10*Math.max(0,t-22.78))*(t>22.78?1:0);for(const q of[-1,1])at(1480+q*63+q*26,H,1,0,()=>box(-95*st,-62*a,190*st,64,WHT,30))}
   say(W11,t,70,mix(560,70,io(t,23.1,23.42)),1050,440,j=>j===6?ORG:WHT,{hi:1.8,lo:.6,al:0});
   if(t>23.80)drawP(SH.head,1480,250,1,ORG)},
 front(t){const a=ex(t-22.16,18),up=io(t,23.12,23.52),hy=mix(640,250,up);if(a>0)at(1480,hy-92-(1-a)*420,.30,-.05,()=>{drawP(SH.tocco,0,0,1,INK);x.fillStyle=WHT;x.beginPath();x.moveTo(0,-190);x.lineTo(520,-10);x.lineTo(0,170);x.lineTo(-520,-10);x.fill()})}};
// 13: IO = una persona. ALL'ALTEZZA cresce.
const W12=[[24.26,'HAI MAI'],[24.62,'DETTO'],[25.16,'IO'],[25.35,'SONO'],[25.56,"ALL'ALTEZZA"]];
const ioH=t=>mix(300,560,io(t,25.5,25.95));
FL[12]={back(t){const a=ex(t-25.14,20);let i=-1;while(i+1<5&&t>=W12[i+1][0])i++;
   const g=i===4?mix(400,960,sp(t-25.6,11)):0;
   if(i>=0&&i<4)say(W12.slice(0,4),t,70,300,1340,500,j=>j===2?WHT:INK,{hi:2.2,lo:.6,al:0});
   if(i===4)B("ALL'ALTEZZA",70,H-55-g+(1-ex(t-25.56,32))*700,1340,g,WHT,{hi:4,lo:.1,al:0,va:1});
   const ih=ioH(t);if(a>0)box(1650-70,H-ih*a,140,ih*a,INK)},
 front(t){if(t<24.4)return;}};
const heroY12=t=>H-ioH(t)*ex(t-25.14,20)-mix(260,175,ex(t-25.14,20));
function ioHead(t){const h=heroY12(t),e=ex(t-24.38,20);return{Y:h,hole:e}}
/* ---------- camera ---------- */
const NF=13;
function camF(t){let c=0;for(let k=1;k<NF;k++)c+=io(t,bar(k)-.25,bar(k)+.13);return c}
function floorDraw(k,t,h){x.save();x.beginPath();x.rect(0,0,W,H);x.clip();box(0,0,W,H,BG[k]);FL[k].back(t);
  x.restore()}
function flat(t){const c=camF(t),lc=(t-B0)/(4*P),z=1+.022*((lc%1+1)%1)*(1-io(t,Math.ceil(lc)*4*P+B0-.25,Math.ceil(lc)*4*P+B0));
  x.save();x.translate(W/2,H/2);x.scale(z,z);x.translate(-W/2,-H/2+c*H);
  const a=Math.max(0,Math.floor(c-.05)),b=Math.min(NF-1,Math.ceil(c+.05));
  for(let k=a;k<=b;k++){x.save();x.translate(0,-k*H);floorDraw(k,t);x.restore()}
  if(t>1.88&&!(t>18.12&&t<19.866)){const h=hero(t);let Y=h.Y;if(h.f===12)Y=mix(h.Y,heroY12(t)-12*H,ex(t-25.0,14));drawP(h.pt,h.X,Y,1,h.c);
    if(h.f===12&&t>24.38){const e=ex(t-24.38,20);box(h.X-48*e,Y-82*e,96*e,164*e,ORG,48)}}
  for(let k=a;k<=b;k++){x.save();x.translate(0,-k*H);x.beginPath();x.rect(0,0,W,H);x.clip();FL[k].front(t);x.restore()}
  x.restore()}
/* ---------- torre 3D: ogni scena era un piano ---------- */
const ST=[0,1.15,3.7,5.33,7.2,9.88,11.8,13.8,15.85,17.85,19.85,21.85,23.85,26.2];
const endT=[1.95,3.62,5.7,7.8,9.88,11.85,13.85,15.9,17.9,19.9,21.9,23.92,26.2];
function face(k,t){floorDraw(k,endT[k]);x.save();x.beginPath();x.rect(0,0,W,H);x.clip();
  if(k===12){const Y=heroY12(26.2);drawP(SH.O,1650,Y,1,INK);box(1650-48,Y-82,96,164,ORG,48)}
  else{const o={2:'cup',3:'disc',4:'dial',5:'pill',6:'win',7:'face',8:'pad',10:'tocco',11:'head'}[k];if(o){const q=HK.filter(h=>h[2]===k).pop();drawP(SH[o],q[4],q[5],q[6],k===5?ORG:q[7])}}
  FL[k].front(endT[k]);x.restore()}
function tower(t){
  box(0,0,W,H,PNK);const u=t-26.2;
  // prima rivelazione: tutta la torre; poi si risale dalla base alla cima
  const o1=io(t,26.2,27.0),dn=io(t,27.52,28.12),up=io(t,28.3,30.0);
  const lin=cl((t-28.1)/1.55),climb=lin*lin*(3-2*lin);
  let s=mix(1,.0705,o1);s=mix(s,.36,dn);
  let fy=mix(12.5,6.45,o1);fy=mix(fy,.9,dn);fy=mix(fy,12.78,climb*(t>27.8?1:0));
  let cx=mix(960,960,o1);cx=mix(cx,1455,dn);
  const set=io(t,29.86,30.13),pitch=.20*o1*(1-.25*dn)*(1-set),yaw=1.9*sp(u-.1,3.0)+.42*Math.max(0,u-.25)*ex(u-.25,3)*1.35,tw=mix(0,.19,io(t,26.75,27.5))*(1-.35*dn);
  // suolo
  const cp=Math.cos(pitch),sn=Math.sin(pitch);
  const scrY=(f,z)=>H/2-(f-fy)*H*s*cp+z*s*sn;
  const fall=t>30.14?inn(t,30.13,30.44):0;
  const gy=scrY(0,0)+fall*2000;if(gy<H+400)box(0,gy,W,H*3,TEA);
  for(let k=0;k<NF;k++){const top=k===NF-1;if(scrY(k+1,-1400)>H+60||scrY(k,1400)<-60)continue;const fo=top?0:fall*2400;
    let y0=yaw+k*tw;if(top&&t>30.13)continue;if(top)y0=mix(y0,Math.round(y0/(Math.PI/2)-.15)*Math.PI/2,set);
    const c4=[];for(let m=0;m<4;m++){const ph=y0-m*Math.PI/2,co=Math.cos(ph),si=Math.sin(ph);c4.push([ph,co,si])}
    const R=W/2;
    for(const [ph,co,si] of c4){if(co<=.004)continue;x.save();
      // punto locale (X,Y): X in [0,W], centrato; z verso camera
      const a=co*s,b=-si*s*sn,d=s*cp,e=cx+si*R*s-co*R*s,f=scrY(k+1,0)+co*R*s*sn+si*R*s*sn+fo;
      x.transform(a,b,0,d,e,f);if(s*co>.004)face(k,t);x.globalAlpha=Math.min(.42,(1-co)*.55)*o1;box(-1,-1,W+2,H+2,INK);x.globalAlpha=1;x.restore()}
    // tetto del piano
    const q=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([p,r])=>{const X=p*R,Z=r*R,co=Math.cos(y0),si=Math.sin(y0);return[cx+(X*co+Z*si)*s,scrY(k+1,-X*si+Z*co)+fo]});
    if(o1>.001){x.fillStyle=k%2?INK:WHT;if(top)x.fillStyle=WHT;x.beginPath();q.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.fill()}
  }
  // IO in cima
  let io1=sp(t-29.18,14);io1*=1-io(t,30.0,30.2);if(io1>.001){const Y=scrY(NF,0),h=330*io1;box(cx-38,Y-h*.62,76,h*.62,INK);const oy=Y-h*.62-86*io1;x.save();x.translate(cx,oy);x.scale(io1*.62,io1*.62);x.restore();box(cx-66*io1,oy-76*io1,132*io1,152*io1,INK,66);box(cx-26*io1,oy-40*io1,52*io1,80*io1,PNK,26)}
  // parole finali
  if(t>28.2){let i=-1;while(i+1<5&&t>=W13[i+1][0])i++;const ou=inn(t,30.12,30.34)*1300;x.save();x.translate(0,-ou);
    if(i>=0&&i<4)say(W13.slice(0,4),t,70,250,810,600,j=>j===2?ORG:INK,{hi:2.2,lo:.5,al:0});
    if(i===4){const g=mix(300,960,sp(t-29.6,9));B("ALL'ALTEZZA",70,H-60-g+(1-ex(t-29.58,32))*800,830,g,INK,{hi:4,lo:.05,al:0,va:1})}x.restore()}
}
const W13=[[28.28,'HAI MAI'],[28.64,'DETTO'],[29.18,'IO'],[29.37,'SONO'],[29.58,"ALL'ALTEZZA"]];
/* ---------- firma: l'ultimo piano torna mattone ---------- */
function title(t){tower(Math.min(t,30.6));
  const a=t<30.13?0:Math.max(1e-6,io(t,30.13,30.46)),b=io(t,31.18,31.56);
  const fall=inn(t,30.14,30.52);
  if(a>0){ // l'attico si gira di fronte e diventa la targa
        const w=mix(mix(691,1500,a),420,b),h=mix(mix(389,430,a),190,b),X=mix(1455,960,a),Y=mix(H/2+(12.78-12.5)*H*.36,540,a);box(X-w/2,Y-h/2,w,h,ORG);
    const v=ex(t-30.17,15);if(v<.995){x.save();x.beginPath();x.rect(X-w/2,Y-h/2,w,h);x.clip();x.translate(X-w/2,Y-h/2-v*h);x.scale(w/W,h/H);B("ALL'ALTEZZA",70,H-55-960,1340,960,WHT,{hi:4,lo:.1,al:0,va:1});const Z=heroY12(26.2);box(1580,H-560,140,560,INK);drawP(SH.O,1650,Z,1,INK);box(1602,Z-82,96,164,ORG,48);x.restore()}
    const q=ex(t-30.24,16)*(1-b);if(q>0){x.save();x.beginPath();x.rect(X-w/2,Y-h/2,w,h);x.clip();B('22SIMBA',X-w/2+w*.06,Y-h/2+h*.14+(1-ex(t-30.24,16))*h,w*.88*(1+.02*(t-30.4)),h*.72*(1-b),INK,{hi:3,lo:.2});x.restore()}}}
function scene(t){if(t<26.2)flat(t);else if(t<30.13)tower(t);else title(t)}
/* ---------- scia: piu' campioni quando il moto e' veloce ---------- */
const FAST=[0,...Array.from({length:12},(_,i)=>bar(i+1)-.05),...HK.map(h=>h[0]+.15),...[W0,W1,W2,W3,W4,W5,W6,W7,W8,W9,W10,W11,W12,W13].flat().map(a=>a[0]),3.1,3.24,7.44,11.45,23.3,26.5,26.7,27.9,28.1,29.0,30.2,30.4,31.35];
const acc=document.createElement('canvas');acc.width=W;acc.height=H;const ax=acc.getContext('2d');
window.DUR=DUR;
window.seek=function(t,exact){t=((t%DUR)+DUR)%DUR;let n=1;if(!exact&&t>1/60)for(const f of FAST)if(t>f-.13&&t<f+.13)n=4;
  mctx.setTransform(1,0,0,1,0,0);mctx.globalAlpha=1;if(n===1){x=mctx;x.save();scene(t);x.restore();return}
  for(let i=0;i<n;i++){x=ax;ax.setTransform(1,0,0,1,0,0);ax.globalAlpha=1;x.save();scene(Math.min(DUR-1e-4,t+i/n/180));x.restore();mctx.globalAlpha=1/(i+1);mctx.drawImage(acc,0,0)}mctx.globalAlpha=1};
window.seek(0);
