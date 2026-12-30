const F=__GLYPHS__;
/* NASTRO: un solo nastro di stoffa, mai tagliato, si piega in ogni figura */
const W=1920,H=1080,DUR=20.7;
const G='#0C4A34',V='#B79CFF',T='#D9893B',K='#0B0B0C',O='#FFFFFF';
const mctx=document.getElementById('c').getContext('2d');let x;
const P=.6,B0=.03;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const ex=(t,k=18)=>t<=0?0:1-Math.exp(-k*t);
const sp=(t,w=20)=>t<=0?0:1-(1+w*t)*Math.exp(-w*t);
const inn=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:(2**(9*u)-1)/511};
const io=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:u<.5?2**(16*u-9):1-2**(7-16*u)};
const pulse=(t,k=7)=>{const p=(((t-B0)/P)%1+1)%1*P;return Math.exp(-k*p)};
const cap=F.cap,GL={};
for(const c in F.G){const g=F.G[c],p=new Path2D();for(const [k,...v] of g.p){if(k==='M')p.moveTo(...v);else if(k==='L')p.lineTo(...v);else if(k==='C')p.bezierCurveTo(...v);else if(k==='Q')p.quadraticCurveTo(...v);else p.closePath()}GL[c]={a:g.a,p}}
const beat=t=>Math.floor((t-B0)/P+1e-6),bt=n=>B0+n*P,hit=(t,a,k=9)=>t<a?0:Math.exp(-k*(t-a));
const TAU=Math.PI*2,{sin,cos,PI,abs,hypot}=Math;
/* ---------- parole: si aprono a fisarmonica come stoffa piegata ---------- */
const TR=4;
function lay(s){const o=[];let X=0;for(let i=0;i<s.length;i++){o.push([s[i],X]);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return{o,w:X}}
function line(s,X,Y,w,h,al){const L=lay(s);let k=h/cap,kx=Math.min(w/L.w,k*1.08);if(kx<k*.74)k=kx/.74;const rw=L.w*kx,rh=cap*k;x.save();x.translate(X+(w-rw)*al,Y+(h-rh)/2+rh);x.scale(kx,k);for(const [c,g] of L.o){x.save();x.translate(g,0);x.fill(GL[c].p);x.restore()}x.restore()}
function word(s,b,col,e,from){ // e: 0 piegata, 1 aperta. from: 1 nasce dal basso, 0 si chiude in alto
  if(e<=.004)return;const [X,Y,w,h,al]=b,ls=s.split('|'),n=ls.length,gp=n>1?h*.10:0,lh=(h-gp*(n-1))/n,B=4,H2=h+40,bh=H2/B,th=(1-e)*PI/2,sy=cos(th),sk=sin(th)*110;
  x.fillStyle=col;const tot=H2*sy,y0=from?Y-20+H2-tot:Y-20;
  if(e>.995){ls.forEach((l,i)=>line(l,X,Y+i*(lh+gp),w,lh,al));return}
  for(let j=0;j<B;j++){x.save();const d=j%2?-1:1;x.transform(1,0,d*sk/bh,sy,-d*sk/2,y0+j*bh*sy);x.beginPath();x.rect(X-160,-.6,w+320,bh+1.2);x.clip();x.translate(0,-j*bh-(Y-20));ls.forEach((l,i)=>line(l,X,Y+i*(lh+gp),w,lh,al));x.restore()}}
/* ---------- nastro ---------- */
const N=240;
const samp=(p,m,w)=>{ // punti a distanza uguale
  const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=d[d.length-1]||1,o=[];let j=0;for(let i=0;i<m;i++){const q=L*i/(m-1);while(j<p.length-2&&d[j+1]<q)j++;const k=(q-d[j])/((d[j+1]-d[j])||1);o.push([mix(p[j][0],p[j+1][0],k),mix(p[j][1],p[j+1][1],k),w])}return o};
const sm=(p,cl2)=>{const o=[],n=p.length,g=i=>cl2?p[(i+n)%n]:p[i<0?0:i>=n?n-1:i];for(let i=0;i<(cl2?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let k=0;k<14;k++){const t=k/14,u=t*t,v=u*t;o.push([0,1].map(z=>.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*u+(3*b[z]-a[z]-3*c[z]+d[z])*v)))}}o.push(g(cl2?0:n-1).slice(0,2));return o};
// pezzi: [[punti,larghezza,quota],...] ; tra un pezzo e l'altro il nastro passa dietro
const segs=l=>{const o=[],J=new Set();let s=l.reduce((a,b)=>a+b[2],0),left=N;l.forEach((q,i)=>{const m=i===l.length-1?left:Math.round(N*q[2]/s);left-=m;o.push(...samp(q[0],m,q[1]));if(i<l.length-1)J.add(o.length-1)});return{p:o,J}};
const one=(p,w)=>segs([[p,w,1]]);
const arc=(cx,cy,rx,ry,a,b,n=60)=>[...Array(n+1)].map((_,i)=>{const q=mix(a,b,i/n);return[cx+cos(q)*rx,cy+sin(q)*ry]});
const fn=(f,n=N)=>[...Array(n)].map((_,i)=>f(i/(n-1)));
const mv=(p,dx,dy,s=1,cx=0,cy=0)=>p.map(q=>[cx+(q[0]-cx)*s+dx,cy+(q[1]-cy)*s+dy]);
const rot=(p,a,cx,cy)=>p.map(q=>[cx+(q[0]-cx)*cos(a)-(q[1]-cy)*sin(a),cy+(q[0]-cx)*sin(a)+(q[1]-cy)*cos(a)]);
const mixP=(a,b,k)=>a.map((q,i)=>[mix(q[0],b[i][0],k),mix(q[1],b[i][1],k),mix(q[2],b[i][2],k)]);
// bordi: dal centro ai due lati, con la giravolta che corre a ogni battito
function edges(fig,t,tw=1){if(fig.E)return fig;const p=fig.p,J=fig.J,E=[],u0=((t-B0)/P%1+1)%1*1.25-.12,on=fig.tw===undefined?tw:fig.tw;for(let i=0;i<N;i++){let a=i>0&&!J.has(i-1)?i-1:i,b=i<N-1&&!J.has(i)?i+1:i;let dx=p[b][0]-p[a][0],dy=p[b][1]-p[a][1],l=hypot(dx,dy)||1;const d=(i/(N-1)-u0)/.05,c=1-2*Math.exp(-d*d)*on,w=p[i][2]/2*c*(1+(fig.np?0:.07)*pulse(t,6));E.push([p[i][0]-dy/l*w,p[i][1]+dx/l*w,p[i][0]+dy/l*w,p[i][1]-dx/l*w,0,c])}return{E,J}}
const flat=()=>one([[-60,540],[1980,540]],360);
/* ---------- scene: T inizio, bg, c=[dritto,riga,rovescio], tx colore parole, box, f figura ---------- */
const R=[960,300,880,480,.5],Lf=[80,300,880,480,.5],BT=[80,770,1760,240,.5],TP=[80,70,1760,240,.5];
const SC=[];const sc=o=>SC.push(o);
sc({T:-1,bg:G,c:[O,T,V],tx:O,box:R,f:t=>{const s=1+.05*pulse(t),d=sm([[480,130],[590,330],[720,560],[690,800],[480,900],[270,800],[240,560],[370,330]],1);const g={p:mixP(flat().p,one(mv(d,0,0,s,480,560),86).p,io(t,0,.23)),J:new Set()};g.tw=ex(t-.3,12);return g},
 W:[[.03,'LASCIO'],[.31,'IL MIO|SANGUE']]});
sc({T:.63,bg:V,c:[G,T,O],tx:K,box:R,f:t=>{const o=.35+.65*Math.max(hit(t,.72,3.5),hit(t,1.0,3),hit(t,1.52,3),hit(t,1.80,3),.35),L=arc(480,360,340,130+90*o,0,TAU,80),tg=fn(u=>[480+46*sin(u*4-t*7)*u,400+(290+240*o)*u],50);return segs([[L,84,.62],[[...tg],250,.38]])},bk:t=>{const o=.35+.65*Math.max(hit(t,.72,3.5),hit(t,1.0,3),hit(t,1.52,3),hit(t,1.80,3),.35);x.fillStyle=K;x.beginPath();x.ellipse(480,360,340,130+90*o,0,0,7);x.fill()},
 W:[[.64,'PARLI'],[.94,'LA|LINGUA'],[1.49,'CHE|CONOSCE']]});
sc({T:2.27,bg:T,c:[K,O,G],tx:K,box:Lf,f:t=>{const n=beat(t*1),h=sp(t-bt(n),26),a=-PI/2+(n-1+h)*PI/2*.5,b=a*1+PI*.72+(t-2.3)*.5,C=[1430,540],R0=370;const p=[...arc(...C,R0,R0,a-TAU,a,100)];return segs([[p,80,.66],[[[C[0]+cos(a)*(R0-36),C[1]+sin(a)*(R0-36)],C,[C[0]+cos(b)*215,C[1]+sin(b)*215]],62,.34]])},
 fr:t=>{x.fillStyle=G;for(let i=0;i<12;i++){x.save();x.translate(1430,540);x.rotate(i*PI/6);x.fillRect(-7,-302,14,i%3?26:50);x.restore()}},
 W:[[2.25,'STO|ASPETTANDO'],[2.79,"L'IMPORTANTE"],[3.45,"DI 'STA|VITA"]]});
sc({T:3.97,bg:G,c:[T,O,V],tx:O,box:Lf,f:t=>{const cx=1430,ho=[[cx-44,100],[cx,66],[cx+46,96],[cx+40,140],[cx,180]],r=[],f=1-ex(t-4.56,14),rows=9,sw=22*sin(t*TAU/P/2)*(.4+.6*f),q=[];
  for(let i=0;i<rows;i++){const y=240+i*80,hw=165+i*9,s=i%2?-1:1;for(let j=0;j<=10;j++)r.push([cx-s*hw+s*2*hw*j/10+sw*i*.06,y])}
  const L=[[cx-170,250],[cx-265,330],[cx-330,560],[cx-345,770]],Q=[[cx+170,250],[cx+265,330],[cx+330,560],[cx+345,770]];
  const g=segs([[sm(ho),26,.06],[sm(L),128,.14],[sm(Q),128,.14],[r,82,.66]]);let i=0;for(const p of g.p){if(p[2]>30){p[2]*=1+f*(i%2?.34:-.10)+.02*sin(i*3+t*20)*f}i++}return g},tw:0,
 fr:t=>{const e=ex(t-4.60,16);x.fillStyle=G;x.beginPath();x.moveTo(1430-95*e,170);x.lineTo(1430,470*e+170*(1-e));x.lineTo(1430+95*e,170);x.fill();x.fillRect(1425,460,10,480*e);x.fillStyle=O;for(let i=0;i<3;i++){x.beginPath();x.arc(1476,560+i*120,20*ex(t-4.64-i*.1,22),0,7);x.fill()}},
 W:[[3.95,'IN|PELLICCIA'],[4.54,'DI|CAMOSCIO']]});
const XX=(()=>{const X=c=>[[[c-190,130],[c+190,620]],[[c+190,130],[c-190,620]]];return[...X(620),...X(1300)]})();
sc({T:5.28,bg:K,c:[V,G,O],tx:O,box:BT,f:t=>{const tg=fn(u=>[960+760*sin(u*TAU*3+t*2.2)*.9,370+250*sin(u*TAU*5+.6+t*1.2)]),b=segs(XX.map((p,i)=>[mv(p,0,0,1+.10*hit(t,i<2?5.86:6.1,7),i<2?620:1300,375),104,1])),k=io(t,5.80,6.04);const a=one(tg,52);return{p:mixP(a.p,b.p,k),J:k>.6?b.J:new Set(),tw:1}},
 W:[[5.26,'PER CHI'],[5.58,'MI ODIA'],[5.81,'DUE BACI']]});
const hrt=(cx,cy,s)=>fn(u=>{const a=u*TAU+PI;return[cx+s*16*sin(a)**3,cy-s*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]},140);
sc({T:6.47,bg:V,c:[K,T,O],tx:K,box:Lf,f:t=>{const d=ex(t-7.15,9);return one(hrt(1420,500+300*d,mix(21,25,d)*(1+.10*pulse(t,6)*(1-d*.3))),92)},
 W:[[6.46,'PERCHÉ'],[6.62,'MI|AMANO'],[7.13,'SOTTO']]});
// molla 3D
sc({T:7.57,bg:G,c:[V,O,T],tx:O,box:Lf,f:t=>{const q=sp(t-8.26,17),top=mix(130,560,q)+22*pulse(t,6),bot=960,RR=mix(290,350,q),tn=5,wd=mix(74,60,q),E=[],pit=.34,sy=t*1.7;for(let i=0;i<N;i++){const u=i/(N-1),a=u*tn*TAU+sy,X=cos(a)*RR,Z=sin(a)*RR,y=mix(top,bot,u),k=1500/(1500-Z);const f=dy=>[1430+X*k,(545+((y+dy-545)*cos(pit)+Z*sin(pit)))*1];const A=f(-wd/2*k),B=f(wd/2*k);E.push([A[0],A[1],B[0],B[1],Z,Z>0?1:-1])}return{E,J:new Set()}},
 fr:t=>{const q=sp(t-8.26,17);if(q>0){const y=mix(-200,322,q);x.fillStyle=O;x.fillRect(1430-370,y,740,92)}},
 W:[[7.56,'PER CHI'],[7.96,'MI AMA'],[8.24,'STO|SOTTO']]});
// zip
const zy=t=>mix(120,mix(470,850,ex(t-9.44,7)),ex(t-9.0,9)),zo=t=>mix(140,mix(330,1250,ex(t-9.44,7)),ex(t-9.0,8));
sc({T:8.95,bg:T,c:[K,O,G],tx:O,box:Lf,f:t=>{const y=zy(t),o=zo(t),ZX=mix(1430,960,ex(t-9.40,12)),e=(s,u)=>[ZX+s*o*(1-u)**1.15,-60+(y+60)*u],L=fn(u=>e(-1,u),90),Rr=fn(u=>e(1,1-u),90);return{...segs([[[...L,...Rr],92,.75],[[[ZX,y+20],[ZX,1150]],92,.25]]),tw:0}},
 bk:t=>{const y=zy(t),o=zo(t),ZX=mix(1430,960,ex(t-9.40,12));x.fillStyle=G;x.beginPath();x.moveTo(ZX-o,-60);for(let i=0;i<=30;i++)x.lineTo(ZX-o*(1-i/30)**1.15,-60+(y+60)*i/30);for(let i=30;i>=0;i--)x.lineTo(ZX+o*(1-i/30)**1.15,-60+(y+60)*i/30);x.fill()},
 fr:t=>{const y=zy(t),o=zo(t),ZX=mix(1430,960,ex(t-9.40,12));x.fillStyle=V;for(let i=0;i<26;i++){const u=i/26;for(const s of[-1,1]){const X=ZX+s*o*(1-u)**1.15,Y=-60+(y+60)*u;x.fillRect(X-(s<0?-6:50),Y-9,44,18)}}for(let Y=y+60;Y<1100;Y+=34){const s=Math.round((Y-y)/34)%2;x.fillRect(ZX-(s?30:4),Y,34,18)}
  x.fillStyle=O;x.beginPath();x.roundRect(ZX-52,y-46,104,96,18);x.fill();const a=.5*sin(t*13)*.6;x.save();x.translate(ZX,y+30);x.rotate(a);x.beginPath();x.roundRect(-24,0,48,150,20);x.fill();x.fillStyle=T;x.fillRect(-8,100,16,26);x.restore()},
 W:[[8.94,'PRESTO'],[9.12,'IL MIO|NUOVO'],[9.41,'GIUBBOTTO',[330,80,1260,270,.5]]]});
const TS=[[1430-120,190],[1430-60,235],[1430,250],[1430+60,235],[1430+120,190],[1430+230,225],[1430+400,440],[1430+275,545],[1430+215,470],[1430+215,900],[1430-215,900],[1430-215,470],[1430-275,545],[1430-400,440],[1430-230,225],[1430-120,190]];
sc({T:10.0,bg:O,c:[G,T,V],tx:K,box:Lf,f:t=>one(mv(TS,0,0,1+.05*pulse(t)+.06*hit(t,10.43,8),1430,560),66),
 fr:t=>{const e=ex(t-10.43,18);x.fillStyle=T;for(let i=0;i<4;i++)x.fillRect(1430-175,500+i*88,350*cl(e*1.4-i*.12),44)},
 W:[[9.98,'PRIMA'],[10.40,'ALCOTT']]});
const BO=[[1500,430],[1660,430],[1735,500],[1735,930],[1325,930],[1325,500],[1400,430],[1490,430],[1490,330]];
sc({T:10.97,bg:V,c:[K,O,G],tx:K,box:[80,480,1130,440,.5],f:t=>{const e=mix(.25,1,Math.max(ex(t-11.25,8)*.55,ex(t-11.64,8))),s=fn(u=>[1450-1390*u*e,215+(28+60*u)*sin(u*13-t*9)],70);return segs([[BO,62,.6],[[[1490,330],[1490,215],...s],70,.4]])},
 fr:t=>{x.fillStyle=G;const l=640-30*pulse(t);x.fillRect(1356,l,348,900-l);x.fillStyle=O;x.fillRect(1430,700,200,110);x.fillStyle=K;const p=26*Math.max(hit(t,11.23,8),hit(t,11.64,8));x.fillRect(1440,118+p,120,62)},
 W:[[10.95,'PER IL|PROFUMO'],[11.61,'DI|ABERCROMBIE']]});
// grafico a gradini -> onda
const LV=[880,760,640,500,330,150];
sc({T:12.70,bg:K,c:[T,O,V],tx:O,box:[80,90,800,400,0],f:t=>{const k=ex(t-12.72,3.4),p=[[-40,940]];for(let i=0;i<6;i++){const X=60+i*320,y=mix(940,LV[i],cl(k*1.9-i*.15));p.push([X,y],[X+290,y])}p.push([1980,mix(940,90,cl(k*1.9-.8))]);return one(p,74)},
 fr:t=>{const k=ex(t-12.72,3.4);x.fillStyle=G;for(let i=0;i<6;i++){const y=mix(940,LV[i],cl(k*1.9-i*.15))+37;x.fillRect(80+i*320,y+18,250,1100-y)}},
 W:[[12.69,'MO|AL TOP']]});
sc({T:13.47,bg:T,c:[G,O,K],tx:K,box:BT,f:t=>one(fn(u=>{const e=sin(u*PI)**.7,n=beat(t*2),a=.35+.65*pulse(t*2,5);return[-60+2040*u,390+e*a*250*sin(u*TAU*6.5+t*5)*(.6+.4*sin(u*17+n*2.1))]},300),66),
 W:[[13.45,'FARE MUSICA'],[13.95,'E PURE']]});
const LEAF=[[960,690],[700,610],[560,400],[640,150],[960,60]];
sc({T:14.31,bg:O,c:[G,V,T],tx:K,box:BT,f:t=>{const a=.10*sin((t-14.3)*5),L=[[330,650],[520,560],[590,330],[800,150],[1120,110],[1480,90],[1420,330],[1240,540],[960,640],[700,620],[520,580]],v=[[330,690],[620,520],[900,370],[1240,210]],g=ex(t-14.42,10);return segs([[rot(sm(L),a,400,650),76,.66],[rot(sm(v).slice(0,Math.max(3,Math.round(43*g))),a,400,650),50,.34]])},
 fr:t=>{x.save();x.translate(400,650);x.rotate(.10*sin((t-14.3)*5));x.translate(-400,-650);x.strokeStyle=G;x.lineWidth=26;x.lineCap='butt';[[640,505,700,300],[830,410,920,230],[1010,320,1120,190],[720,455,930,540],[900,370,1130,440],[1070,293,1290,310]].forEach(([a,b,c,d],i)=>{const e=ex(t-14.55-i*.06,20);if(e>0){x.beginPath();x.moveTo(a,b);x.lineTo(mix(a,c,e),mix(b,d,e));x.stroke()}});x.restore()},
 W:[[14.28,'ECO-FRIENDLY']]});
sc({T:15.04,bg:G,c:[O,T,V],tx:O,box:Lf,f:t=>{const s=1+.04*pulse(t),op=ex(t-15.64,10),b=[[1250,360],[1800,360],[1800,860],[1060,860],[1060,360],[1290,360]],h=[[1290,330],[1290,200],[1570,200],[1570,330]];return segs([[mv(b,0,0,s,1430,600),78,.76],[mv(h,0,0,s,1430,600),56,.24]])},
 fr:t=>{const e=ex(t-15.64,14);x.fillStyle=T;x.fillRect(1102,600-10,656,34);x.fillStyle=O;x.fillRect(1385,560,90,90);if(e>0){x.fillStyle=V;for(const s of[-1,1]){x.beginPath();x.ellipse(1430+s*170,480,62,62*e*(1-.9*hit(t,16.03,9)),0,0,7);x.fill()}x.fillStyle=K;for(const s of[-1,1]){x.beginPath();x.arc(1430+s*170+26*sin(t*9),480,26*e,0,7);x.fill()}}},
 W:[[15.02,'BUSINESS'],[15.60,'NASCOSTI']]});
sc({T:16.25,bg:T,c:[K,O,G],tx:K,box:Lf,f:t=>{const k=sp(t-16.66,18),cy=560,m=fn(u=>{const a=mix(PI-.12,.12,u);return[1430+225*cos(a),mix(690,cy+40+185*sin(a),k)]},50);return segs([[arc(1430,540,380,380,-PI/2,PI*1.5,90),80,.72],[m,64,.28]])},
 fr:t=>{const k=sp(t-16.66,18),b=1-.92*Math.max(hit(t,16.23+.6,9),0);x.fillStyle=K;for(const s of[-1,1]){x.beginPath();x.ellipse(1430+s*130,430,40,62*b,0,0,7);x.fill()}x.fillStyle=O;if(k>.05){x.beginPath();for(let i=0;i<=30;i++){const a=mix(PI-.18,.18,i/30);x.lineTo(1430+196*cos(a),mix(690,600+155*sin(a),k))}x.closePath();x.fill()}},
 W:[[16.23,'DA|FACCE'],[16.63,'SORRIDENTI']]});
sc({T:17.29,bg:V,c:[G,O,K],tx:K,box:Lf,f:t=>{const s=cos(PI*sp(t-17.91,13)),q=sm([[1190,370],[1230,200],[1430,120],[1640,210],[1670,400],[1540,540],[1430,640],[1430,770]]);const z=p=>p.map(([a,b])=>[1430+(a-1430)*(abs(s)<.03?.03:s),b]);const g=edges(segs([[z(q),130,.85],[z([[1430,850],[1430,985]]),130,.15]]),t);if(s<0)g.E.forEach(e=>e[5]*=-1);return g},
 W:[[17.27,'NON|RISPONDO'],[17.88,'ALLE|DOMANDE']]});
sc({T:18.47,bg:G,c:[V,O,T],tx:O,box:Lf,f:t=>{const u=ex(t-18.5,9);return one([[1080,560],[1330,830],[1330+470*u,830-640*u]],150)},
 W:[[18.46,'ACCETTO'],[18.76,'SOLO']]});
sc({T:19.04,D:.26,bg:O,c:[T,O,V],tx:K,box:[290,385,1340,310,.5],f:t=>{const g=sp(t-19.0,13),E=[],pl=30;for(let i=0;i<N;i++){const u=i/(N-1),a=u*TAU+.5*(t-19)+.0,z=(i%8)<4?1:-1,w=.028*(((i%4)/3)*2-1)*0,ri=130,ro=mix(300,1130,g)*(1+.05*pulse(t,6))*(z>0?1:.93);E.push([960+cos(a)*ri,540+sin(a)*ri,960+cos(a+w)*ro,540+sin(a+w)*ro,0,z])}return{E,J:new Set()}},
 fr:t=>{const e=ex(t-19.08,22);x.fillStyle=O;x.beginPath();x.ellipse(960,540,790*e,300*e,0,0,7);x.fill();x.strokeStyle=G;x.lineWidth=22;x.beginPath();x.ellipse(960,540,745*e,262*e,0,0,7);x.stroke()},
 W:[[19.03,'COMPLIMENTI']]});
sc({T:19.70,D:.22,bg:G,c:[O,T,V],tx:K,box:[330,420,1260,240,.5],f:t=>({...flat(),tw:0,np:1}),W:[[19.80,'22SIMBA']]});
/* ---------- montaggio della scena ---------- */
const WL=SC.flatMap((s,n)=>s.W.map(w=>({t:w[0],s:w[1],n,b:w[2]||s.box,c:w[3]||s.tx}))),OUT=20.42;
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),cm=(a,b,k)=>{if(a===b||k<=0)return a;if(k>=1)return b;const u=rgb(a),v=rgb(b);return`rgb(${u.map((n,i)=>Math.round(mix(n,v[i],k)))})`};
function ribbon(g,c,sep){const E=g.E,J=g.J,Q=[];for(let i=0;i<N-1;i++)if(!J.has(i))Q.push(i);const has=E.some(e=>e[4]);if(has)Q.sort((a,b)=>E[a][4]-E[b][4]);
  const at=(e,k)=>[mix(e[0],e[2],k),mix(e[1],e[3],k)],quad=(a,b,k0,k1,col)=>{const p=[at(a,k0),at(b,k0),at(b,k1),at(a,k1)];x.fillStyle=col;x.strokeStyle=col;x.lineWidth=1.2;x.beginPath();p.forEach((v,i)=>i?x.lineTo(...v):x.moveTo(...v));x.closePath();x.fill();x.stroke()};
  for(let n=0;n<Q.length;n++){const i=Q[n],a=E[i],b=E[i+1],f=(a[5]+b[5])/2>0,j=Q[n+3];
    if(j!==undefined&&!has&&sep){const p=E[j],q=E[j+1];x.strokeStyle=sep;x.lineWidth=9;for(const o of[0,2]){const s=o?1:-1,l=hypot(p[2]-p[0],p[3]-p[1])||1,ox=(p[2]-p[0])/l*5*s,oy=(p[3]-p[1])/l*5*s;x.beginPath();x.moveTo(p[o]+ox,p[o+1]+oy);x.lineTo(q[o]+ox,q[o+1]+oy);x.stroke()}}
    for(let m=n;m<=Math.min(n+(has?0:3),Q.length-1);m++){if(!has&&m>n&&n>0)continue;}
    quad(a,b,0,1,f?c[0]:c[2]);if(f)quad(a,b,.40,.60,c[1])}}
const hem=(k,t)=>{const X=mix(-260,2180,k);return u=>[X+70*sin(u*7+t*10)*(1-abs(2*k-1)*.3),-90+1260*u]};
function hemE(k,t){const h=hem(k,t),E=[];for(let i=0;i<N;i++){const u=i/(N-1),[a,b]=h(u),[c,d]=h(u+.004),l=hypot(c-a,d-b),nx=-(d-b)/l*75,ny=(c-a)/l*75;E.push([a+nx,b+ny,a-nx,b-ny,0,1])}return E}
function scene(t){let n=SC.length-1;while(n>0&&t<SC[n].T-.06)n--;const g=SC[n],D=g.D||.36,s=g.T-.06,tr=n&&t<s+D,z=1+(.012*Math.min(1.2,t-Math.max(0,g.T))+.035*hit(t,g.T+.1,8)*(n?1:0))*(n===SC.length-1?1-io(t,20.1,20.5):1);
  x.fillStyle=g.bg;x.fillRect(-2,-2,W+4,H+4);let k=1;
  if(tr){k=io(t,s-.03,s+D+.0);const p=SC[n-1],h=hem(k,t);x.fillStyle=p.bg;x.beginPath();x.moveTo(W+500,-90);for(let i=0;i<=40;i++)x.lineTo(...h(i/40));x.lineTo(W+500,1170);x.fill()}
  x.save();x.translate(W/2,H/2);x.scale(z,z);x.translate(-W/2,-H/2);
  if(tr&&k<1){const p=SC[n-1],h=hem(k,t);x.save();x.beginPath();x.moveTo(W+500,-90);for(let i=0;i<=40;i++)x.lineTo(...h(i/40));x.lineTo(W+500,1170);x.closePath();x.clip();if(p.bk)p.bk(t);if(p.fr)p.fr(t);x.restore()}
  if(tr){const p=SC[n-1],A=edges(p.f(t),t,p.tw),B=edges(g.f(t),t,g.tw),h=hemE(k,t),q=(t-s)/D;
    const E=A.E.map((a,i)=>{const u=i/(N-1)*.16,ka=io(q,-.05+u,.5+u),kb=io(q,.36+u,.86+u),c=B.E[i],m=h[i];const fl=(a[0]-a[2])*(m[0]-m[2])+(a[1]-a[3])*(m[1]-m[3])<0,fr=(c[0]-c[2])*(m[0]-m[2])+(c[1]-c[3])*(m[1]-m[3])<0;const a2=fl?[a[2],a[3],a[0],a[1]]:a,c2=fr?[c[2],c[3],c[0],c[1]]:c;return[0,1,2,3].map(j=>mix(mix(a2[j],m[j],ka),c2[j],kb)).concat(0,kb>.5?c[5]:ka<.5?a[5]:1)});
    const cc=[0,1,2].map(j=>cm(p.c[j],g.c[j],cl(q*2-.4)));ribbon({E,J:q>.6?B.J:q<.25?A.J:new Set()},cc,g.D?null:q>.5?g.bg:p.bg)}
  else{const rv=n?ex(t-s-D+.02,24):1,cp=f=>{if(!f)return;x.save();if(rv<.99){x.beginPath();x.rect(-50,-50,2020*rv,1200);x.clip()}f(t);x.restore()};cp(g.bk);ribbon(edges(g.f(t),t,g.tw),g.c,g.bg);cp(g.fr)}
  x.restore();
  // le parole prendono il colore giusto da una parte e dall'altra dell'orlo
  let i=-1;while(i+1<WL.length&&t>=WL[i+1].t)i++;if(i<0)return;
  const go=(col)=>{x.save();x.translate(W/2,H/2);x.scale(z,z);x.translate(-W/2,-H/2);const w=WL[i],e=ex(t-w.t,38)*(1-inn(t,OUT,OUT+.16));if(i>0){const o=WL[i-1];word(o.s,o.b,col,1-ex(t-w.t,46),0)}word(w.s,w.b,i===0?cm(K,O,cl((t-.11)/.06)):col,e,t<OUT);x.restore()};
  if(tr&&k<1&&SC[n-1].tx!==g.tx){const h=hem(k,t);for(const side of[0,1]){x.save();x.beginPath();x.moveTo(side?W+500:-500,-90);for(let j=0;j<=40;j++)x.lineTo(...h(j/40));x.lineTo(side?W+500:-500,1170);x.closePath();x.clip();go(side?SC[n-1].tx:g.tx);x.restore()}}else go(g.tx);
}
const FAST=[...SC.slice(1).map(g=>g.T+.13),...WL.map(w=>w.t+.04),.15,8.33,9.5,18.0,20.5];
const acc=document.createElement('canvas');acc.width=W;acc.height=H;const ax=acc.getContext('2d');
window.DUR=DUR;window.TW=WL.map(w=>w.t);
window.seek=function(t,exact){t=((t%DUR)+DUR)%DUR;let n=1;if(!exact&&t>1/60&&t<DUR-1/60)for(const f of FAST)if(t>f-.16&&t<f+.18)n=4;
  mctx.setTransform(1,0,0,1,0,0);mctx.globalAlpha=1;if(n===1){x=mctx;x.save();scene(t);x.restore();return}
  for(let i=0;i<n;i++){x=ax;ax.setTransform(1,0,0,1,0,0);x.save();scene(Math.min(DUR-1e-4,t+i/n/180));x.restore();mctx.globalAlpha=1/(i+1);mctx.drawImage(acc,0,0)}mctx.globalAlpha=1};
window.seek(0);
