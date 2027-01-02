const F=__GLYPHS__;
/* PORTE: ogni parola e' una porta che si chiude a tempo; a fine verso si aprono tutte e si va avanti */
const W=1920,H=1080,DUR=42.3,LEAD=.03,BT=120/181.75,B0=.05,FF=1700,DZ=2600;
const V='#2F5147',L='#A59AB4',A='#CC9769',K='#131514',I='#F0EADF';
const COL={V,L,A,K,I},INK={[V]:I,[L]:K,[A]:K,[K]:I,[I]:K};
const {sin,cos,min,max,abs,floor,PI}=Math;
const mctx=document.getElementById('c').getContext('2d');let x=mctx;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ex=(u,k)=>u<=0?0:1-Math.exp(-k*u),s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(6*u-15)+10)},hit=(t,a,k)=>t<a?0:Math.exp(-k*(t-a));
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lc=(a,b,k)=>{const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.round(mix(v,q[i],cl(k))).toString(16).padStart(2,'0')).join('')};
const cap=F.cap,GL={},TR=8;
for(const c in F.G){const g=F.G[c],ct=[];let cur=null,a=0,b=0;for(const [k,...v] of g.p){if(k==='M'){cur=[[v[0],v[1]]];ct.push(cur)}else if(k==='L')cur.push([v[0],v[1]]);else if(k==='Q')for(let j=1;j<=5;j++){const u=j/5,w=1-u;cur.push([w*w*a+2*w*u*v[0]+u*u*v[2],w*w*b+2*w*u*v[1]+u*u*v[3]])}else if(k==='C')for(let j=1;j<=6;j++){const u=j/6,w=1-u;cur.push([w**3*a+3*w*w*u*v[0]+3*w*u*u*v[2]+u**3*v[4],w**3*b+3*w*w*u*v[1]+3*w*u*u*v[3]+u**3*v[5]])}if(k!=='Z')[a,b]=v.slice(-2)}GL[c]={a:g.a,ct}}
const pos=s=>{let X=0;const r=[];for(let i=0;i<s.length;i++){r.push(X);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return[r,X]},lw=s=>pos(s)[1];
/* ---- pareti di porte: ogni riga riempie lo schermo ---- */
const GR=[];
const SP={PIASTRELLE:{c:5,r:2},TRENTA:{c:6,r:5},UOMO:{c:1,r:2}},MD={TRONO:'U',ALZANDO:'U',PORSCHE:'R',SWITCH:'F',FACCIA:'Z',GUERRE:'Z'};
const gr=(bg,txt,o={})=>{const n=GR.length,rows=txt?txt.split('|').map(r=>{const [q,h]=r.split('^');return Object.assign(q.trim().split(' ').map(v=>{const m=v.match(/^(.+)@([-\d.]+)\*(\w)$/);return{s:m[1],t:+m[2],c:COL[m[3]],L:lw(m[1])}}),{mh:+h||430})}):[];
 const PD=110,M=34,pk=1.52,nat=rows.map(r=>min((W-2*M-PD*r.length)/r.reduce((a,c)=>a+c.L,0)*cap,r.mh));let lo=0,hi=430;for(let i=0;i<30;i++){const m=(lo+hi)/2;nat.reduce((a,h)=>a+min(h,m)*pk,0)>H?hi=m:lo=m}
 const hs=nat.map(h=>min(h,hi)),tot=hs.reduce((a,h)=>a+h,0);let y=-H/2;
 rows.forEach((r,j)=>{const k=hs[j]/cap,h=H*hs[j]/tot,sum=r.reduce((a,c)=>a+c.L*k+PD,0),ad=(W-sum)/r.length;let X=-W/2;r.forEach((c,i)=>{const w=c.L*k+PD+ad;Object.assign(c,{x0:X,x1:X+w,y0:y,y1:y+h,k,w,h,j,i});X+=w});y+=h});
 const ws=rows.flat();ws.forEach((w,i)=>{w.id=n*7+i*3;w.sp=SP[w.s];w.md=MD[w.s];const d=w.w>950?'TB':'LR';w.hg=d[w.id%2]});
 if(o.fly)for(const s of[0,1])ws.push({s:'',t:-9,c:COL[o.fly[s]],x0:s?0:-960,x1:s?960:0,y0:-540,y1:540,w:960,h:1080,k:1,id:s,hg:s?'R':'L',j:0,i:s});
 GR.push({bg,ws,t:o.t??ws[0].t,n,e0:-.2,e1:.1,...o})};
const S0=()=>gr(A,"NASCONDERLO@.03*V|GIÀ@.42*I NERO@.54*K");
S0();
const S1=(d=0)=>gr(K,`SOTTO@${.72+d}*I LE@${.92+d}*A|PIASTRELLE@${1.06+d}*L`),S2=(d=0)=>gr(V,`NONNA@${1.72+d}*A STAVA@${1.97+d}*I|DENTRO@${2.17+d}*K AL@${2.38+d}*L|FIENO@${2.52+d}*A`);
S1();S2();
const S3=(d=0)=>gr(L,`CON@${2.7+d}*K IL@${2.82+d}*I CIELO@${2.96+d}*V^230|A@${3.07+d}*I FUOCO@${3.24+d}*A`);S3();
gr(K,"PAPÀ@3.63*I FECE@3.94*L|L'OBIETTORE@4.12*V");
gr(V,"IO@4.57*I HO@4.7*K FATTO@4.79*L|DUE@4.93*A GUERRE@5.1*K");
gr(A,"MAMMA@5.48*K|CI@5.78*I HA@5.85*V PERSO@5.93*L");
gr(L,"LA@6.15*K TESTA@6.25*I");
gr(V,"IO@6.5*I LE@6.61*K DONO@6.74*L|UN@6.87*K TRONO@6.95*A");
gr(K,"CHE@7.44*I PRENDI@7.57*L|LE@7.84*V PORTE@7.94*A");
gr(A,"IN@8.12*K FACCIA@8.26*I");
gr(I,"SOLO@8.45*K A@8.57*V^230|BRACCIA@8.74*L APERTE@8.95*A");
gr(L,"IO@9.42*K TENGO@9.55*I|LE@9.8*V CHIAVI@9.94*A|IN@10.15*I MANO@10.24*K");
gr(K,"E@10.34*V NON@10.43*I TI@10.52*A|MIRO@10.67*L|AL@10.81*I CORPO@10.98*V");
gr(A,"SE@11.32*K DIO@11.51*I^250|CHIAMA@11.67*V IO@11.84*L|SONO@11.92*I PRONTO@12.05*K");
gr(V,"GIÀ@12.28*I DAI@12.43*K 17@12.2*A|DICIASSETTE@12.56*L");
gr(L,"PENSI@13.18*K CHE@13.58*I|MI@13.7*V FARAI@13.82*A TE@14.02*K");
gr(K,"CHE@14.15*A PARI@14.29*I UN@14.48*V^210|MEZZO@14.57*L UOMO@14.82*I");
gr(A,"OGGI@15.37*V SONO@15.7*I|IN@15.91*K BUONA@16.06*L");
gr(V,"SÌ@16.29*I MA@16.38*K BOLLE@16.52*A|UGUALE@16.71*L|L'IRIDE@17.01*K");
gr(L,"LIRICO@17.28*K");
gr(K,"QUANDO@17.71*I LEI@17.94*A|RIDE@18.12*L");
gr(A,"STIMOLA@18.36*K|L'ANIMA@18.66*I");
gr(V,"MI@18.9*K SENTO@19.13*L|LIBERO@19.45*I");
gr(I,"POI@19.78*A RITORNO@19.94*K|DEDITO@20.3*V");
gr(K,"DEDICO@20.62*L OGNI@20.92*I|LIBERO@21.13*V SECONDO@21.48*A");
gr(L,"DEL@21.75*K MIO@21.94*I|SOLO@22.05*V SECOLO@22.28*A");
gr(A,"IN@22.6*K QUESTO@22.76*I");
gr(V,"AD@23.28*K OGNI@23.9*L|MIO@24.06*I SANGUE@24.23*A");
gr(K,"PER@24.46*A CUI@24.6*V|DEDICO@24.72*I|UN@25.02*K PEZZO@25.18*L");
gr(I,"OGNI@25.62*K VOSTRO@25.89*V|INSULTO@26.17*A");
gr(L,"È@26.44*I ANDATO@26.51*V|VERSO@26.72*K");
gr(A,"VADO@27.05*K VERSO@27.34*I");
gr(K,"LA@27.72*A RETTA@27.89*I VIA@28.09*V|DA@28.2*I TEMPO@28.34*L");
gr(V,"DOVEVI@28.72*L STARE@29.06*K|ATTENTO@29.2*I");
gr(L,"NON@29.64*K SEMBRI@29.8*I|PIÙ@30.02*V LO@30.16*A|SVEGLIO@30.34*K");
gr(A,"TI@30.66*K DIAMO@30.8*V NOI@30.98*I|UNA@31.08*L SVEGLIA@31.27*K");
gr(I,"GUADAGNO@31.63*V|UNA@31.89*A BOLLETTA@32.02*K");
gr(V,"ALZANDO@32.55*A|UNA@32.83*K CORNETTA@32.99*I");
gr(K,"VEDIAMO@33.49*I IMPARI@33.73*L|IN@34*V FRETTA@34.2*A");
gr(A,"SEMBRI@34.45*I UNA@34.67*V|MARIONETTA@34.8*K");
gr(L,"SWITCH@35.34*K|TI@35.6*I CHIAMO@35.77*V");
gr(V,"CHALA@35.97*I");
gr(I,"PROVI@36.4*K A@36.66*A FARE@36.79*V|IL@36.92*L CHOLO@37.11*K");
gr(K,"TI@37.33*A FACCIAMO@37.58*I IN@37.92*L^200|TRENTA@38.1*A");
gr(L,"DA@38.5*I NESSUNA@38.63*K|CASA@38.95*V AL@39.12*K NORD@39.28*A");
gr(A,"ALLE@39.47*K FERIE@39.69*I");
gr(V,"CON@39.94*I IL@40.08*L^250|PORSCHE@40.3*K");
[[K,'AI'],[L,'VK'],[A,'KI'],[V,'LA'],[K,'IL'],[L,'AV']].forEach(([b,f],i)=>gr(b,'',{fly:f,t:40.8+i*.075}));
gr(K,"22SIMBA@41.28*I");
const LAST=GR.length;S0();GR[LAST].ws.forEach(w=>w.t+=DUR);Object.assign(GR[LAST],{t:DUR+.03,e0:-.42,e1:-.07});S1(DUR);S2(DUR);S3(DUR);
const WT=GR.map(g=>g.ws.find(w=>w.s==='17')?12.28:g.t);GR.forEach((g,i)=>g.t=WT[i]);
GR.forEach((g,i)=>{g.a=g.t+g.e0;g.b=g.t+g.e1;if(i&&!g.fly&&i<LAST){const p=max(...GR[i-1].ws.map(w=>w.t))+(GR[i-1].fly?0:.15);if(p>g.a){g.a=p;g.b=max(p+.21,g.b)}}});
const cam=t=>{let c=-.016;for(let i=0;i<=LAST;i++){const g=GR[i],z=(GR[i+1]?.a)??DUR+1,b=i?g.b:0;if(i)c+=s3(t,g.a,g.b)*.984;c+=.016*cl((t-b)/max(.2,z-b))*(i===LAST?0:1);if(i===LAST)c+=0}return c};
/* ---- proiezione ---- */
const pz=(X,Y,Z)=>{const s=FF/max(90,FF-Z);return[960+X*s,540+Y*s]};
const poly=(ps,c)=>{x.beginPath();ps.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();if(c){x.fillStyle=c;x.fill()}};
/* ---- una porta: m(u,v) porta i punti della parete (u,v) nello spazio ---- */
const mapper=(c,o,z,B)=>{const {x0,x1,y0,y1}=B,cx=(x0+x1)/2,cy=(y0+y1)/2,ca=cos(o.a),sa=sin(o.a),cr=cos(o.r),sr=sin(o.r);
 const px=o.pv==='C'?c.x0+30:o.pv==='T'?cx:cx,py=o.pv==='C'?c.y0+30:o.pv==='T'?c.y0:cy;
 return(u,v,d=0)=>{let X=u,Y=v,Z=0;if(o.r){const a=u-px,b=v-py;X=px+a*cr-b*sr;Y=py+a*sr+b*cr}
  if(o.h==='L'){const q=X-x0;X=x0+q*ca+d*sa;Z=q*sa-d*ca}else if(o.h==='R'){const q=x1-X;X=x1-q*ca-d*sa;Z=q*sa-d*ca}else if(o.h==='T'){const q=Y-y0;Y=y0+q*ca+d*sa;Z=q*sa-d*ca}else if(o.h==='B'){const q=y1-Y;Y=y1-q*ca-d*sa;Z=q*sa-d*ca}else{const q=Y-cy;Y=cy+q*ca;Z=q*sa-d*ca}
  return pz(X+o.dx,Y+o.dy,Z+o.dz+z)}};
const txt=(s,cx,cy,k,m,c,lf)=>{const [r,Lh]=pos(s);x.fillStyle=c;for(let i=0;i<s.length;i++){const dy=lf?lf(i):0;x.beginPath();for(const ct of GL[s[i]].ct){ct.forEach((v,j)=>{const q=m(cx+(r[i]+v[0]-Lh/2)*k,cy+(v[1]+cap/2)*k+dy);j?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath()}x.fill()}};
const G=7;
function leaf(c,g,t,z,ce){const u=t-c.t+LEAD+(g.n===LAST?.07:0),Ain=.14,ql=[];if(u<-Ain&&!c.sp)return null;
 const e=cl((u+Ain)/Ain),op=1-e*e,o={a:0,r:0,dx:0,dy:0,dz:0,h:c.hg,f:u>=0&&c.s!=='NASCONDERLO'?hit(u,0,9):0,z:0};
 // arrivo
 if(u<0&&!c.sp){if(c.md==='U')o.dy=1000*op;else if(c.md==='R')o.dx=2300*op;else if(c.md==='Z')o.dz=1350*op;else if(c.md==='F')o.a=1.5*op;else o.a=1.62*op*(c.w>950||c.w*1>700?-1:1);o.z=5}
 else if(u>=0&&u<.22&&!c.sp)o.a=.09*sin(PI*min(1,u/.13))*hit(u,0,6)*(c.md||c.s==='NASCONDERLO'?0:1);
 if(c.md==='F'){o.h='M';const q=s3(u,-.05,.24);if(u>-.05)o.a=(1-q)*2*PI;if(u>-.05&&u<.24)o.z=6}
 // colpetto sul battito
 if(u>.3&&!c.sp){const b=floor((t-B0)/BT),tb=t-B0-b*BT,ok=g.ws.filter(w=>w.t<t-.3&&!w.sp);if(ok.length&&ok[(b*5)%ok.length]===c)o.a+=.1*sin(PI*cl(tb/.16))*hit(tb,.05,4)}
 const s=c.s;
 if(s==='TESTA'&&u>.04){const q=u-.04;o.pv='C';o.r=.17*(1-Math.exp(-6*q)*cos(13*q));o.z=4}
 if(s==='BRACCIA'){o.h='L';if(t>9.06){o.a=.62*s3(t,9.06,9.24);o.z=3}}
 if(s==='APERTE'){o.h='R';if(t>9.06){o.a=.62*s3(t,9.06,9.24);o.z=3}}
 if(s==='SVEGLIA'&&u>0){o.r=.035*sin(u*75)*hit(u,0,2.5);o.z=3}
 if(s==='LIBERO'&&t<20&&u>.08){o.h='T';o.a=.5*s3(u,.06,.24);o.z=3}
 if(s==='PORTE'&&u>0)o.a+=.16*abs(sin(u*24))*hit(u,0,5);
 // uscita: si apre verso la stanza dopo
 const qx=g.fly?cl((ce+.62)*2.2):cl((ce-.03)*3.1-(c.id%3)*.06);if(qx>0){const q=qx*qx*(3-2*qx);if(o.h==='M')o.h=c.w>950?'T':'L';o.a=o.a*(1-q)-1.75*q}
 return{c,g,o,z}}
function paint(q,t,sw){const {c,g,o,z}=q;const u=t-c.t+LEAD,ink=INK[c.c];
 if(c.sp){const {c:nc,r:nr}=c.sp,pw=c.w/nc,ph=c.h/nr;for(let j=0;j<nr;j++)for(let i=0;i<nc;i++){const B={x0:c.x0+i*pw,x1:c.x0+(i+1)*pw,y0:c.y0+j*ph,y1:c.y0+(j+1)*ph},oo={...o,a:0};
   const del=c.s==='UOMO'?0:c.s==='TRENTA'?(i*.028+j*.022):((i+j*2)*.022),uu=u-del+(c.s==='TRENTA'?.1:.05),e=cl((uu+.14)/.14);if(uu<-.14)continue;oo.h=(i+j)%2?'L':'R';if(c.s==='UOMO')oo.h=j?'B':'T';oo.a=1.6*(1-e*e);
   if(c.s==='UOMO'&&!j)oo.a=1.25*s3(u,.12,.28);
   if(c.s==='TRENTA'&&u>.3){const w=u-.3-(5-i)*.02-j*.014;oo.a+=.9*sin(PI*cl(w/.2))}
   if(o.a<-.01)oo.a=o.a;
   const fl=hit(uu,0,9)*(uu>0);one(c,oo,z,B,lc(c.c,c.c===I?A:I,fl*.5),ink,u,t,g)}return}
 one(c,o,z,c,lc(c.c,c.c===I?A:I,o.f*.5),ink,u,t,g)}
function one(c,o,z,B,col,ink,u,t,g){const m=mapper(c,o,z,B),e=c.s==='UOMO'?0:3.5,a=B.x0+(B.x0>c.x0+1?e:G),b=B.x1-(B.x1<c.x1-1?e:G),y=B.y0+(B.y0>c.y0+1?e:G),w=B.y1-(B.y1<c.y1-1?e:G),ci=[[a,y],[b,y],[b,w],[a,w]],fr=ci.map(p=>m(p[0],p[1])),ang=abs(o.a),sh=min(.55,abs(sin(o.a))*.55);
 const area=(fr[1][0]-fr[0][0])*(fr[3][1]-fr[0][1])-(fr[1][1]-fr[0][1])*(fr[3][0]-fr[0][0]);
 if(ang>.02||o.dz||o.dy){const bk=ci.map(p=>m(p[0],p[1],34));for(let i=0;i<4;i++){const j=(i+1)%4;poly([fr[i],fr[j],bk[j],bk[i]],lc(col,K,col===K?0:.62))}if(area<0)poly(bk,lc(col,K,.45))}
 if(area<=0&&o.h!=='M'){poly(fr,lc(col,K,.45));return}
 const cc=lc(col,c.c===K?I:K,c.c===K?sh*.35:sh);poly(fr,cc);if(area<=0)return;
 x.save();poly(fr);x.clip();
 // cornice incisa della porta
 const ins=20,iv=[[c.x0+ins+G,c.y0+ins+G],[c.x1-ins-G,c.y0+ins+G],[c.x1-ins-G,c.y1-ins-G],[c.x0+ins+G,c.y1-ins-G]].map(p=>m(p[0],p[1]));poly(iv);x.strokeStyle=lc(cc,ink,.3);x.lineWidth=3;x.stroke();
 if(c.s){const s=c.s==='17'?String(Math.max(1,Math.round(mix(1,17,cl((t-12.2)/.34))))):c.s;
  const lf=s==='BOLLE'&&u>0?i=>-46*abs(sin(u*13+i*1.1))*ex(u,8)*(1-s3(t,16.9,17)):s==='MARIONETTA'&&u>.05?i=>34*sin(u*12+i*PI*.72)*ex(u-.05,7):null;
  txt(s,(c.x0+c.x1)/2,(c.y0+c.y1)/2+(/[ÀÌÙÈ]/.test(s)?c.k*cap*.06:0),c.k,m,lc(ink,cc,0),lf)}
 // maniglia, sul lato libero
 if(c.w-c.L*c.k>150||!c.s){const hx0=(o.h==='R'?c.x0+62:c.x1-62),hy=(c.y0+c.y1)/2;x.fillStyle=lc(cc,ink,.75);const P=[];for(let i=0;i<20;i++){const q=i/20*2*PI;P.push(m(hx0+13*cos(q),hy+13*sin(q)))}poly(P);x.fill()}
 x.restore()}
const FL=[[3.24,A],[5.1,A],[8.26,I],[14.82,L],[26.72,I],[35.34,I],[40.3,A]];
function draw(t){const ca=cam(t),n0=max(0,Math.ceil(ca-(FF-96)/DZ)),N=GR.length;x.setTransform(1,0,0,1,0,0);const far=min(N-1,floor(ca+.02)+3);
 x.fillStyle=lc(GR[n0].bg,K,.25);x.fillRect(0,0,W,H);let fl=0,fc=I;for(const [a,c] of FL){const h=hit(t,a-LEAD,8);if(h>fl){fl=h;fc=c}}
 for(let n=far;n>=n0;n--){const g=GR[n],ce=ca-n,z=ce*DZ;if(z>FF-95)continue;const dist=cl(-ce),b=lc(lc(g.bg,K,dist*.3),fc,fl*.5*(dist>.5?1:.3)),q=(X,Y,Z=0)=>pz(X,Y,Z+z),zb=-DZ+120;
  // stanza dietro la parete: pavimento, soffitto, lati; in fondo la parete dopo
  if(n===far)poly([q(-960,-540),q(960,-540),q(960,540),q(-960,540)],lc(lc(GR[max(0,n-1)].bg,g.bg,cl((ca+.02-floor(ca+.02))*1.6)),K,.3));
  if(n<far){const nb=lc(g.bg,GR[n+1].bg,n===far-1?cl((ca+.02-floor(ca+.02))*1.6):1),nc=lc(lc(nb,K,.3*cl(-ce+.6)),fc,fl*.5),R=[[-960,-540],[960,-540],[960,540],[-960,540]],zz=min(0,FF-100-z);R.forEach((p,i)=>{const r=R[(i+1)%4];poly([q(...p,zz),q(...r,zz),q(...r,-DZ),q(...p,-DZ)],lc(nc,K,[.42,.2,.05,.3][i]))})
   // ridisegna la parete in fondo sopra la stanza
   wall(n+1,t,ca,fl,fc)}
  if(n===n0)wall(n,t,ca,fl,fc)}}
const doneW={};
function wall(n,t,ca,fl,fc){const g=GR[n],ce=ca-n,z=ce*DZ;if(z>FF-95)return;const b=lc(g.bg,K,cl(-ce)*.25),q=(X,Y)=>pz(X,Y,z);
 // telaio: la parete piena con i vani bucati
 x.beginPath();const rect=(a,y,c,d)=>{[[a,y],[c,y],[c,d],[a,d]].forEach((p,i)=>{const s=q(...p);i?x.lineTo(...s):x.moveTo(...s)});x.closePath()};rect(-960,-540,960,540);for(const c of g.ws)rect(c.x0+G,c.y0+G,c.x1-G,c.y1-G);x.fillStyle=lc(b,g.bg===K?I:K,g.bg===K?.16:.35);x.fill('evenodd');
 const Q=[];for(const c of g.ws){const o=leaf(c,g,t,z,ce);if(o)Q.push(o)}Q.sort((a,b)=>a.o.z-b.o.z);for(const o of Q)paint(o,t)}
const off=document.createElement('canvas');off.width=W;off.height=H;const octx=off.getContext('2d');
const TT=GR.flatMap(g=>g.ws.map(w=>w.t).concat(g.t));
window.seek=t=>{t=cl(t,0,DUR);const fast=t>.04&&(TT.some(a=>t>a-.23&&t<a+.13)||t>40.5&&t<41.5||t>41.8);if(!fast){x=mctx;draw(t);return}
 x=octx;mctx.setTransform(1,0,0,1,0,0);for(let i=0;i<4;i++){draw(cl(t+(i-1.5)*.0014,0,DUR));mctx.globalAlpha=1/(i+1);mctx.drawImage(off,0,0)}mctx.globalAlpha=1};
seek(0);
