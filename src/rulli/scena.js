const F=__GLYPHS__;
/* RULLI ("gira tutto"): ogni parola e' stampata su un rullo che gira; la camera entra nel rullo della frase dopo */
const W=1920,H=1080,DUR=18,P=.6,B0=.062;
const M='#6B4433',C='#A9B9C2',R='#BE7159',K='#121110',I='#F2ECE2';
const INK={[M]:I,[C]:K,[R]:K,[K]:I,[I]:K};
const {sin,cos,min,max,abs,floor,PI,asin}=Math;
const mctx=document.getElementById('c').getContext('2d');let x=mctx;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ex=(u,k)=>u<=0?0:1-Math.exp(-k*u),s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(6*u-15)+10)},hit=(t,a,k)=>t<a?0:Math.exp(-k*(t-a));
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lc=(a,b,k)=>{const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.round(mix(v,q[i],cl(k))).toString(16).padStart(2,'0')).join('')};
/* lettere come poligoni, lati lunghi spezzati perche' seguano la curva */
const cap=F.cap,GL={},TR=6;
for(const c in F.G){const g=F.G[c],ct=[];let cur=null,a=0,b=0;const ln=(u,v)=>{const n=Math.ceil(Math.hypot(u-a,v-b)/130)||1;for(let j=1;j<=n;j++)cur.push([mix(a,u,j/n),mix(b,v,j/n)])};
 for(const [k,...v] of g.p){if(k==='M'){cur=[[v[0],v[1]]];ct.push(cur)}else if(k==='L')ln(v[0],v[1]);else if(k==='Q')for(let j=1;j<=6;j++){const u=j/6,w=1-u;cur.push([w*w*a+2*w*u*v[0]+u*u*v[2],w*w*b+2*w*u*v[1]+u*u*v[3]])}else if(k==='C')for(let j=1;j<=7;j++){const u=j/7,w=1-u;cur.push([w**3*a+3*w*w*u*v[0]+3*w*u*u*v[2]+u**3*v[4],w**3*b+3*w*w*u*v[1]+3*w*u*u*v[3]+u**3*v[5]])}if(k!=='Z')[a,b]=v.slice(-2)}GL[c]={a:g.a,ct}}
const pos=s=>{let X=0;const r=[];for(let i=0;i<s.length;i++){r.push(X);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return[r,X]},lw=s=>pos(s)[1];
/* ---- frasi: righe separate da |, parola@tempo*colore ---- */
const PH=[],COL={M,C,R,K,I};
const ph=(txt,o={})=>{const rows=txt.split('|').map(r=>r.trim().split(' ').map(q=>{const m=q.match(/^(.+)@([-\d.]+)\*(\w)(?:\^([\d.]+))?$/);return{s:m[1],t:+m[2],c:COL[m[3]],w:+(m[4]||1),L:lw(m[1]==='#'?'22':m[1])}}));PH.push({rows,t:rows[0][0].t,...o})};
// keep: [riga,cella] del rullo da cui nasce la frase successiva
ph("22SIMBA@-1*R",{keep:[0,0]});
ph("POSSO@.4*K|FISSARE@.74*C|NEGLI@1.13*I|OCCHI@1.31*M",{keep:[3,0],lead:.34,dist:9});
ph("LE@1.54*C BASI@1.67*K|DEL@2.01*R MIO@2.15*I|IMPERO@2.37*M^1.5",{keep:[2,0]});
ph("LET'S@2.83*R|GO@3.03*I",{keep:[1,0]});
ph("IO@4.3*K L'HO@4.52*R|FATTO@4.76*I PER@4.96*M|DAVVERO@5.23*C",{keep:[2,0]});
ph("LO@5.58*M FACEVO@5.8*C|IL@6.17*K GIORNO@6.24*R|INTERO@6.43*I",{keep:[2,0]});
ph("VENTIDUE@6.87*K|PIANI@7.36*C|ALLO@7.57*M #@7.57*R",{keep:[2,1]});
ph("ZERO@7.86*R",{keep:[0,0]});
ph("SEMPRE@8.12*I|UN@8.34*M SOLO@8.5*C|PASSO@8.67*K",{keep:[2,0]});
ph("AL@8.93*M|CIELO@9.11*C^1.6",{keep:[1,0]});
ph("SEMPRE@9.34*K|CEDUTO@9.6*R|AL@10.06*I MIO@10.13*M",{keep:[2,1]});
ph("EGO@10.26*I",{keep:[0,0]});
ph("SEMPRE@10.54*C|FEDELE@10.86*M|AL@11.21*K MIO@11.33*I|CETO@11.53*R",{keep:[3,0]});
ph("MA@11.84*K SONO@11.99*C|UN@12.18*I|QUARTIERE@12.36*M",{keep:[2,0]});
ph("INTERO@12.69*R INTERO@12.72*I INTERO@12.75*K|INTERO@12.74*C INTERO@12.77*M INTERO@12.8*R|INTERO@12.79*I INTERO@12.82*K INTERO@12.85*C|INTERO@12.84*M INTERO@12.87*R INTERO@12.9*I",{keep:[1,1]});
ph("MA@13.04*I HO@13.17*K|GESTITO@13.31*R|GIUSTO@13.63*C",{keep:[2,0]});
ph("UN@13.93*I|CHILO@14.1*K^5",{keep:[1,0]});
ph("GIRA@14.28*R|TUTTO@14.58*K|COME@14.92*M",{keep:[2,0]});
ph("DIO@15.18*I|VUOLE@15.53*K",{keep:[1,0]});
ph("PARE@15.79*M|UNA@16*I|PRESA@16.17*R",{keep:[2,0]});
ph("IN@16.49*I|GIRO@16.62*K^1.8",{keep:[1,0]});
ph("22SIMBA@17.1*R",{keep:[0,0],dist:8});
/* ---- disposizione: le righe si dividono lo schermo ---- */
const AN=.07;
function layout(p,t){const rs=p.rows.map(r=>{const q=r.map((c,i)=>(i||r!==p.rows[0])?ex(t-c.t+AN,28):1),sw=r.reduce((a,c,i)=>a+q[i]*(c.L+420),0);return{q,sw,h:max(...q)*min(560,cap*1920/max(sw,1)*1.45)*r[0].w}}),T=rs.reduce((a,r)=>a+r.h,0);let y=0;return p.rows.map((r,j)=>{const h=rs[j].h/T*H;let X=0;const out=r.map((c,i)=>{const w=rs[j].q[i]*(c.L+420)/rs[j].sw*W,o=[X,y,w,h];X+=w;return o});y+=h;return out})}
const aff=(r,a,b)=>[b[0]+(r[0]-a[0])*b[2]/a[2],b[1]+(r[1]-a[1])*b[3]/a[3],r[2]*b[2]/a[2],r[3]*b[3]/a[3]];
/* ---- camera: piatta; nei momenti 3D si allarga e mostra i rulli interi ---- */
let OP=0,CY=1,SY=0,ZM=1;const DI=2100;
const pr=(X,Y,z)=>{const a=(X-960)*ZM,b=(Y-540)*ZM,c=z*ZM,X1=a*CY+c*SY,Z1=-a*SY+c*CY,s=DI/(DI-Z1);return[960+X1*s,540+b*s]};
const open3=t=>max(s3(t,2.72,3.0)*(1-s3(t,4.1,4.36)),s3(t,10.16,10.3)*(1-s3(t,10.42,10.6)),s3(t,14.16,14.44)*(1-s3(t,17.3,17.75)));
const yaw=t=>.62*cos((t-2.9)*2.1)*(t<5)+ (t>9&&t<11.5?-.5:0)+(t>13?.58*cos((t-14.3)*PI/1.2):0);
const FL=[[2.37,R,9],[3.03,I,9],[3.66,C,9],[7.86,I,9],[10.26,R,9],[15.18,I,8],[16.62,R,9]];
/* ---- un rullo ---- */
function drum(c,r,t,prev,born,lead,dist,t3){let [X,Y,w,h]=r;if(w<3||h<3||X>W+900||X+w<-900||Y>H+900||Y+h<-900)return;
 const A0=mix(.74,PI/2,OP),g=16*OP;X+=g/2;w-=g;const hv=h*(1-.05*OP),cy=Y+h/2,RR=hv/2/sin(A0),z0=-RR*cos(A0);
 const at=(px,a)=>pr(px,cy+RR*sin(a),z0+RR*cos(a));
 const bul=1+RR*(1-cos(A0))/DI*1.25;
 const size=(L)=>min((w-min(w*.14,110))/L/bul,hv*.66/cap,560/cap);
 const u=t-c.t,num=c.s==='#';
 const pit=k=>{const f=max(k*cap*1.62,60);return f>hv*.62&&f<hv?hv:f},kk=size(c.L),kp=prev?size(prev.L):0;let f=pit(kk);if(prev&&!num)f=mix(pit(kp),f,s3(u,-.05,.2));
 const fa=f/RR;
 // rotazione: arriva sulla parola, poi uno scatto a ogni battito, sempre sulla stessa parola
 let phi=-dist*(1-ex(u+lead,lead>.2?9:30));if(lead>.2)phi=-dist*(1-s3(t,c.t-lead,c.t+.05));
 if(num)phi=22*s3(t,7.48,7.84);
 else for(let b=Math.ceil((c.t+.42-B0)/P);B0+b*P<min(t,17.3);b++)if((b+c.id)%2===0){const e=ex(t-B0-b*P+.03,26);phi+=e>.995?1:e}
 if(c.s==='GO'||c.s==="LET'S")phi+=(c.s==='GO'?7:5)*s3(t,3.2,4.25);
 if(c.s==='GIRO')phi+=6*s3(t,16.8,17.3);
 const old=prev&&!num;
 const tint=(col)=>{for(const [a,k,v] of FL)if(abs(c.t-a)<.001||a===3.66)col=lc(col,k,hit(t,a-.02,v)*.75);return col};
 const cB=tint(c.c),cA=old?prev.c:cB,lim=-dist/2;
 const poly=(a0,a1)=>{const n=max(1,Math.ceil((a1-a0)/.1)),p=[];for(let i=0;i<=n;i++)p.push(at(X,mix(a0,a1,i/n)));for(let i=n;i>=0;i--)p.push(at(X+w,mix(a0,a1,i/n)));x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath()};
 if(OP>.02)for(const e of[X,X+w]){x.beginPath();const am=mix(A0,PI,s3(OP,.8,1));for(let i=0;i<=40;i++){const q=at(e,mix(-am,am,i/40));i?x.lineTo(...q):x.moveTo(...q)}x.closePath();x.fillStyle=lc(cB,K,.45);x.fill()}
 // superficie a spicchi piatti
 const aL=(lim+.5-phi)*fa,NS=12;for(let i=0;i<NS;i++){const a=mix(-A0,A0,i/NS),b=mix(-A0,A0,(i+1)/NS),sh=(1-cos((a+b)/2))*mix(.3,.62,OP);for(const [p,q,col] of old&&aL>a?[[a,min(b,aL),cA],[max(a,aL),b,cB]]:[[a,b,cB]])if(q>p){x.fillStyle=lc(col,K,sh);poly(p,min(A0,q+.012));x.fill()}}
 x.save();poly(-A0,A0);x.clip();
 const j0=Math.ceil(phi-A0/fa-.6),j1=floor(phi+A0/fa+.6);
 for(let j=j0;j<=j1;j++){const isA=old&&j<=lim,s=num?''+cl(22-j,0,22):isA?prev.s:c.s,L=lw(s),k=isA?kp:num?size(c.L):kk,bg=isA?cA:cB,main=abs(j-phi)<.5,near=cl(1.5-abs(j-phi)*1.6),col=lc(bg,INK[isA?prev.c:c.c],mix(.17,1,near)),ac=(j-phi)*fa,[ps]=pos(s),x0=X+w/2-L*k/2;
  x.fillStyle=col;const fx=c.s==='CEDUTO'&&!isA?i=>({r:.3*s3(u,.06+i*.035,.24+i*.035),y:cap*.12*s3(u,.06+i*.035,.24+i*.035)}):null;
  for(let i=0;i<s.length;i++){const G=GL[s[i]],o=fx?fx(i):null,cr=o?cos(o.r):1,sr=o?sin(o.r):0,dy=o?o.y:0;x.beginPath();for(const ct of G.ct){ct.forEach((v,q)=>{let gx=v[0]-G.a/2,gy=v[1]+cap/2;if(o){const n=gx*cr-gy*sr;gy=gx*sr+gy*cr+dy;gx=n}const a=ac+gy*k/RR,pt=at(x0+(ps[i]+G.a/2+gx)*k,cl(a,-PI/2-.3,PI/2+.3));q?x.lineTo(...pt):x.moveTo(...pt)});x.closePath()}x.fill()}}
 x.restore()}
let id=0;PH.forEach(p=>p.rows.forEach(r=>r.forEach(c=>c.id=id++)));
function draw(t){let i=PH.length-1;while(i>0&&t<PH[i].t-(PH[i].lead||AN))i--;
 OP=open3(t);const ya=yaw(t)*OP;CY=cos(ya);SY=sin(ya);ZM=mix(1,.74,OP);
 x.setTransform(1,0,0,1,0,0);x.fillStyle=K;x.fillRect(0,0,W,H);if(OP>.001){x.fillStyle=lc(K,t<5?C:t<12?M:C,t<5||t>12?OP*.9:OP);x.fillRect(0,0,W,H)}
 const p=PH[i],L=layout(p,t),list=[];let prevC=null;
 if(i){const q=PH[i-1],Lo=layout(q,p.t),ko=Lo[q.keep[0]][q.keep[1]];prevC=q.rows[q.keep[0]][q.keep[1]];if(prevC.s==='#')prevC={...prevC,s:'0'};const ld=p.lead||AN,e=ld>.2?1:s3(t,p.t-ld,p.t+.13),n0=L[0][0],kn=n0.map((v,j)=>mix(ko[j],v,e));
  if(e<1)q.rows.forEach((r,a)=>r.forEach((c,b)=>{if(a!==q.keep[0]||b!==q.keep[1])list.push([c,aff(Lo[a][b],ko,kn),null,1])}));
  p.rows.forEach((r,a)=>r.forEach((c,b)=>list.push([c,e<1?aff(L[a][b],n0,kn):L[a][b],a||b?null:prevC,0])))}
 else list.push([p.rows[0][0],L[0][0],null,0]);
 // prima i rulli lontani dal centro, poi quelli vicini
 const key=r=>{const X=r[0]+r[2]/2-960,Y=r[1]+r[3]/2-540;return abs(Y)*3-(OP>.1?X*SY*-.01:0)+(OP>.1?X*Math.sign(SY)*.001:0)};
 list.sort((a,b)=>key(b[1])-key(a[1]));
 for(const [c,r,pv,o] of list){const first=pv&&!o;drum(c,r,t,pv,0,first&&p.lead||AN,first&&p.dist||3)}}
const off=document.createElement('canvas');off.width=W;off.height=H;const octx=off.getContext('2d');
const TT=PH.flatMap(p=>p.rows.flat().map(c=>c.t));
window.seek=t=>{t=cl(t,0,DUR);const bt=((t-B0)%P+P)%P,fast=t>.02&&t<17.6&&(TT.some(a=>t>a-.1&&t<a+.14)||bt<.13||t<.5);const n=fast?4:1;if(n===1){x=mctx;draw(t);return}
 x=octx;mctx.setTransform(1,0,0,1,0,0);for(let i=0;i<n;i++){draw(cl(t+(i-(n-1)/2)*.0014,0,DUR));mctx.globalAlpha=1/(i+1);mctx.drawImage(off,0,0)}mctx.globalAlpha=1};
seek(0);
