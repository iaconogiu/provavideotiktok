const F=__GLYPHS__,ENV=__ENV__;
/* IN QUALCHE STRADA: il testo e' dipinto sull'asfalto, la camera percorre la citta' */
const W=1920,H=1080,DUR=32.3,LEAD=.03,BT=60/152,B0=19.64;
const V='#2F5862',C='#C97F6D',P='#D9C78F',K='#18181B',I='#F1EBDE';
const COL={V,C,P,K,I};
const {sin,cos,min,max,abs,floor,PI,exp,log,hypot}=Math;
const mctx=document.getElementById('c').getContext('2d');let x=mctx;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ex=(u,k)=>u<=0?0:1-exp(-k*u),s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(6*u-15)+10)},hit=(t,a,k)=>t<a?0:exp(-k*(t-a));
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lc=(a,b,k)=>{const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.round(mix(v,q[i],cl(k))).toString(16).padStart(2,'0')).join('')};
const rn=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)};
const env=t=>{const i=cl(t*40,0,ENV.length-2),f=floor(i);return mix(ENV[f],ENV[f+1],i-f)};
const cap=F.cap,GL={},TR=10;
for(const c in F.G){const g=F.G[c],ct=[];let cur=null,a=0,b=0;for(const [k,...v] of g.p){if(k==='M'){cur=[[v[0],v[1]]];ct.push(cur)}else if(k==='L')cur.push([v[0],v[1]]);else if(k==='Q')for(let j=1;j<=5;j++){const u=j/5,w=1-u;cur.push([w*w*a+2*w*u*v[0]+u*u*v[2],w*w*b+2*w*u*v[1]+u*u*v[3]])}else if(k==='C')for(let j=1;j<=6;j++){const u=j/6,w=1-u;cur.push([w**3*a+3*w*w*u*v[0]+3*w*u*u*v[2]+u**3*v[4],w**3*b+3*w*w*u*v[1]+3*w*u*u*v[3]+u**3*v[5]])}if(k!=='Z')[a,b]=v.slice(-2)}GL[c]={a:g.a,ct}}
const pos=s=>{let X=0;const r=[];for(let i=0;i<s.length;i++){r.push(X);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return[r,X]},lw=s=>pos(s)[1];
/* ---- stazioni: gruppi di parole lungo la strada. locale: a=destra, b=avanti ---- */
const RW=2060,TW=1680,LL=1790,GR=[];let PX=0,PY=0,HD=0;const RO=[];
const gr=(road,turn,txt,o={})=>{const n=GR.length;let cor=null;
 if(o.at){[PX,PY]=o.at;HD=o.hd||0}else if(n){const d=o.d??LL,ax=PX,ay=PY;cor=[PX+sin(HD)*d,PY+cos(HD)*d];HD+=turn*PI/2;PX=cor[0]+sin(HD)*d;PY=cor[1]+cos(HD)*d;if(!o.nor)RO.push({a:[ax,ay],b:cor,c:COL[GR[n-1].rd],ch:o.ch||0},{a:cor,b:[PX,PY],c:COL[road],ch:o.ch||0})}
 const rows=txt.split('|').map(r=>{const [q,h]=r.split('^');return Object.assign(q.trim().split(' ').map(v=>{const m=v.match(/^(.+)@([-\d.]+)\*(\w)$/);return{s:m[1],t:+m[2],c:COL[m[3]],L:lw(m[1])}}),{mh:+h||400})});
 const sp=.3*cap,nat=rows.map(r=>min(TW/(r.reduce((a,c)=>a+c.L,0)+sp*(r.length-1))*cap,r.mh)),ac=rows.map(r=>r.some(c=>/[ÀÈÌÒÙ]/.test(c.s))?.24:0),pk=1.27;let lo=0,hi=420;for(let i=0;i<30;i++){const m=(lo+hi)/2;nat.reduce((a,h,i)=>a+min(h,m)*(pk+ac[i]),0)>980?hi=m:lo=m}
 const hs=nat.map(h=>min(h,hi)),tot=hs.reduce((a,h,i)=>a+h*(pk+ac[i]),0);let b=tot/2;
 rows.forEach((r,j)=>{const k=hs[j]/cap,w=r.reduce((a,c)=>a+c.L*k,0)+sp*k*(r.length-1);let a=-w/2;b-=hs[j]*(pk/2+ac[j]);r.forEach(c=>{Object.assign(c,{a:a+c.L*k/2,b,k,w:c.L*k,h:hs[j],j});a+=c.L*k+sp*k});b-=hs[j]*pk/2});
 const ws=rows.flat();ws.forEach((w,i)=>{w.id=n*7+i*3;w.i=i});GR.push({rd:road,ws,t:ws[0].t,n,x:PX,y:PY,hd:HD,cor,gd:V,...o})};
const ST=(d=0,o={})=>gr('K',0,`MILLE@${.03+d}*I|MILA@${.64+d}*P`,o),ST1=(d=0,o={})=>gr('K',1,`IL@${1+d}*C MIO@${1.1+d}*I|PENSIERO@${1.18+d}*I`,o);
ST();ST1();
gr('C',-1,"NEL@1.8*K|CONCRETO@2.02*I",{gd:V});
gr('K',1,"HA@2.6*C QUELLA@2.87*I|MARCIA@3.14*P|IN@3.4*I PIÙ@3.56*I",{gd:C});
gr('V',-1,"E@3.74*P AL@3.9*I|CIELO@4.04*I",{gd:P});
gr('K',0,"CHIEDO@4.25*I|SEMPRE@4.67*C|MENO@5.04*I",{gd:P});
gr('P',1,"ACCENDO@5.42*K|UN@5.77*V ALTRO@5.96*K|CERO@6.24*V|IN@6.43*K PIÙ@6.54*V",{gd:V});
gr('V',-1,"DOVEVO@6.72*I|FARCELA@7.1*P",{gd:C});
gr('K',1,"ENTRO@7.53*I I@7.8*C|22@7.9*P",{gd:C});
gr('C',-1,"O@8.44*K NON@8.62*I|MI@8.78*K SAREI@9.04*I",{gd:V});
gr('K',0,"PIÙ@9.34*C|GUARDATO@9.55*I",{gd:V});
gr('P',1,"IN@10.04*V|FACCIA@10.26*K^270",{gd:V});
gr('K',-1,"NON@10.56*C|CONFONDER@10.77*I",{gd:P});
gr('C',1,"LA@11.32*K MIA@11.55*K|FAME@11.72*I",{gd:P});
gr('K',-1,"CON@12.05*I LA@12.38*I|TUA@12.55*C|TENACIA@12.82*P",{gd:C});
gr('V',1,"HO@13.46*P SALVATO@13.91*I|TUTTI@14.52*I|MENO@14.94*P ME@15.25*C",{gd:C});
gr('K',-1,"ORA@15.53*I SE@15.69*C|TI@15.9*I URLO@16.06*P",{gd:V});
gr('P',0,"SPERANZA@16.31*K",{gd:V});
gr('K',1,"LA@16.88*C CHIEDO@17.09*I|ALL'ANIMA@17.28*P",{gd:C});
gr('C',-1,"CHE@17.83*K HO@17.97*K|PERSO@18.09*I",{gd:V});
gr('K',0,"IN@18.43*C QUALCHE@18.54*I|STRADA@18.82*P",{gd:V});
/* la corsa: una parola a battito, lungo l'asta della I di ANIMA */
const R0=GR.length,STEP=980,RUN='MILLE MILA PENSIERO CONCRETO MARCIA CIELO CERO 22 FACCIA FAME TENACIA TUTTI MENO ME SPERANZA ANIMA PERSO STRADA'.split(' ');
RUN.forEach((w,i)=>gr('K',0,`${w}@${(B0+i*BT).toFixed(3)}*${'IPIC'[i%4]}`,{d:i?STEP/2:1500,ch:1,run:i+1,e0:-.2,e1:.06}));
const RB=GR[R0],RE=GR.at(-1),OX=(RB.x+RE.x)/2,OY=(RB.y+RE.y)/2,OH=RB.hd,LH=STEP*(RUN.length-1)+3400;
const w2=(a,b)=>[OX+a*cos(OH)+b*sin(OH),OY-a*sin(OH)+b*cos(OH)];// dalla mappa al mondo
/* lettere fatte di strade */
const LX=LH/2-RW/2,A_=c=>[[[c-5200,-LX],[c-5200,LX],[c+5200,LX],[c+5200,-LX]],[[c-5200,-1500],[c+5200,-1500]]],N_=c=>[[[c-5200,-LX],[c-5200,LX]],[[c-5200,LX-400],[c+5200,-LX+400]],[[c+5200,-LX],[c+5200,LX]]],M_=c=>[[[c-6200,-LX],[c-6200,LX]],[[c-6200,LX-400],[c,-1800],[c+6200,LX-400]],[[c+6200,LX],[c+6200,-LX]]];
const MAP=[A_(-26400),N_(-10900),[[[0,-LH/2],[0,LH/2]]],M_(11900),A_(28400)],MCX=1000;
/* firma e ritorno all'inizio */
const SG={a:MCX,b:-19500,k:8800/cap},TL=29.91;SG.L=lw('22SIMBA');SG.k=min(SG.k,50000/SG.L);
const CPOS=w2(MCX+4000,-36000),LAST=GR.length;
const hd0=OH;ST(DUR,{at:CPOS,hd:0,ch:2,e0:-.95,e1:-.06});ST1(DUR,{ch:2});gr('C',-1,`NEL@${1.8+DUR}*K|CONCRETO@${2.02+DUR}*I`,{ch:2});
RO.push({a:[0,-5200],b:[0,0],c:K,ch:0},{a:[CPOS[0],CPOS[1]-5200],b:CPOS,c:K,ch:2});
/* ---- palazzi ---- */
const BX=[],CS=860,near=(px,py,l)=>{let m=1e9;for(const r of l){const dx=r.b[0]-r.a[0],dy=r.b[1]-r.a[1],L=dx*dx+dy*dy||1,k=cl(((px-r.a[0])*dx+(py-r.a[1])*dy)/L);m=min(m,hypot(px-r.a[0]-dx*k,py-r.a[1]-dy*k))}return m};
{const ch=RO.filter(r=>r.ch===0),done={};for(const r of ch){const x0=min(r.a[0],r.b[0])-4200,x1=max(r.a[0],r.b[0])+4200,y0=min(r.a[1],r.b[1])-3600,y1=max(r.a[1],r.b[1])+4200;for(let i=floor(x0/CS);i<=x1/CS;i++)for(let j=floor(y0/CS);j<=y1/CS;j++){const key=i+','+j;if(done[key])continue;done[key]=1;const X=(i+.5)*CS,Y=(j+.5)*CS;if(near(X,Y,ch)<RW/2+CS*.62||near(X,Y,[{a:GR[R0-1].cor,b:[RB.x+sin(OH)*9e3,RB.y+cos(OH)*9e3]}])<RW/2+CS*3.2&&near(X,Y,[{a:[RB.x-sin(OH)*1500,RB.y-cos(OH)*1500],b:[RB.x+sin(OH)*9e3,RB.y+cos(OH)*9e3]}])<RW/2+CS*3.2)continue;BX.push({x:X,y:Y,w:CS*(.66+.18*rn(i,j)),d:CS*(.66+.18*rn(j,i+9)),z:180+620*rn(i+3,j*2),c:[V,C,P,V,K][floor(rn(i*3,j+5)*5)],q:rn(i,j+77),ch:0,hd:0})}}
 for(const b of BX.slice())if(hypot(b.x,b.y)<6800)BX.push({...b,x:b.x+CPOS[0],y:b.y+CPOS[1],ch:2})}
const MS=[];for(const l of MAP)for(const p of l)for(let i=0;i<p.length-1;i++)MS.push({a:p[i],b:p[i+1]});
for(let j=-2;j<(LH+1500)/980;j++)for(const q of[-1,1])for(const r of[0,1]){if(j<0&&r)continue;const a=q*(RW/2+560+r*930),b=-LH/2+j*980+400,w=w2(a,b);if(near(w[0],w[1],RO.filter(r=>r.ch===0))<RW/2+600)continue;BX.push({x:w[0],y:w[1],w:700+90*rn(j,q),d:700+120*rn(q,j),z:260+520*rn(j*3,q+r),c:[C,V,P,V,C,P][floor(rn(j*5+r,q+4)*6)],q:.35+.65*rn(j+r*9,q+70),ch:1,hd:OH})}
const CM=1750;for(let i=-27;i<=28;i++)for(let j=-34;j<=10;j++){const a=(i+.5)*CM+MCX-CM/2,b=(j+.5)*CM,w=w2(a,b);if(abs(a)<3400&&abs(b)<LH/2+1500||near(a,b,MS)<RW/2+CM*.6||abs(b-SG.b)<7200&&abs(a-MCX)<29500||hypot(w[0]-CPOS[0],w[1]-CPOS[1])<7900)continue;BX.push({x:w[0],y:w[1],w:CM*(.6+.2*rn(i,j)),d:CM*(.6+.2*rn(j,i+9)),z:300+900*rn(i+3,j*2),late:near(w[0],w[1],RO.filter(r=>r.ch===0))<RW/2+CM||BX.some(q=>q.ch===0&&hypot(q.x-w[0],q.y-w[1])<CM),c:[V,C,P,V,K,V][floor(rn(i*3,j+5)*6)],q:rn(i,j+77),ch:1,hd:OH})}
for(let i=1;i<LAST;i++){const g=GR[i];g.e0??=-.2;g.e1??=.1;if(!g.run){const p=max(...GR[i-1].ws.map(w=>w.t))+.17-g.t;if(p>g.e0){g.e0=p;g.e1=max(g.e1,p+.2)}}}
/* ---- camera ---- */
const FF=2300,NR=260;let cx=0,cy=0,zm=1,ch=1,sh=0,cp=1,sp=0;
const cs=(X,Y,Z=0)=>{const dx=X-cx,dy=Y-cy,a=(dx*ch-dy*sh)*zm,b=-(dx*sh+dy*ch)*zm,c=Z*zm;return[a,b*cp-c*sp,b*sp+c*cp]},sc=p=>{const s=FF/max(NR,FF-p[2]);return[960+p[0]*s,540+p[1]*s]},pr=(X,Y,Z=0)=>sc(cs(X,Y,Z));
const fill=(pts,c)=>{x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fillStyle=c;x.fill()};
const ground=(pts,c)=>{const q=pts.map(p=>cs(p[0],p[1],p[2]||0)),o=[],lim=FF-NR-5;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],ia=a[2]<lim,ib=b[2]<lim;if(ia)o.push(a);if(ia!==ib){const k=(lim-a[2])/(b[2]-a[2]);o.push(a.map((v,j)=>mix(v,b[j],k)))}}if(o.length>2)fill(o.map(sc),c)};
const camG=(g,t)=>{let r=null;for(const c of g.ws){const u=t-c.t+.1;if(c!==g.ws[0]&&u<=0)break;const e=ex(u,13),q=[c.a-c.w/2,c.b-c.h/2,c.a+c.w/2,c.b+c.h/2];if(!r){r=q;continue}const n=[min(r[0],q[0]),min(r[1],q[1]),max(r[2],q[2]),max(r[3],q[3])];r=r.map((v,i)=>mix(v,n[i],e))}
 const w=r[2]-r[0],h=r[3]-r[1],pt=g.run?.62:.5,ya=(g.n%2?-1:1)*(g.n===LAST?(LAST%2?-1:1):1)*(g.run?.03:.1)*(1-.5*min(t-g.t+.3,2));let z=min(W/(w+abs(ya)*h+(g.run?900:230)),H/((h+abs(ya)*w)*cos(pt)+170),1.3);z*=1+.022*min(t-g.t+.1,1.5);
 for(const c of g.ws)if(!(c.s==='MILLE'&&!g.run))z*=1+({URLO:.12,ME:.1,FAME:.07}[c.s]||.025)*hit(t,c.t-LEAD,10);
 const a=(r[0]+r[2])/2,b=(r[1]+r[3])/2,X=g.x+a*cos(g.hd)+b*sin(g.hd),Y=g.y-a*sin(g.hd)+b*cos(g.hd);return[X,Y,log(z),g.hd+ya,pt]};
const TU=26.75;
const mapC=t=>{const u=t-TU,w=w2(MCX,-800);return[w[0],w[1],log(.0243*(1+.02*u)),OH+.05-.03*u,.42]},sgC=t=>{const w=w2(SG.a,SG.b);return[w[0],w[1],log(.0325*(1+.06*(t-TL))),OH-.05+.03*(t-TL),.4]};
function camera(t){let i=LAST;while(i>0&&t<GR[i].t+(GR[i].e0??-.2))i--;const g=GR[i];
 if(i===LAST){const e=s3(t,g.t+g.e0,g.t+g.e1),p=sgC(t),c=camG(g,t);const o=c.map((v,j)=>mix(p[j],v,j<2?1-Math.pow(1-e,3.2):e));return o}
 if(t>TU-.12){let c=camG(RE,t);const m=mapC(t),e=s3(t,TU-.12,TU+1.25);c=c.map((v,j)=>mix(v,m[j],j<2?e*e:e));if(t>TL-.3){const e2=s3(t,TL-.3,TL+.25),q=sgC(t);c=c.map((v,j)=>mix(c[j],q[j],e2));c[2]-=.12*sin(PI*e2)}return c}
 let c=camG(g,t);if(i){const a=g.t+g.e0,b=g.t+g.e1,e=s3(t,a,b);if(e<1){const p=camG(GR[i-1],t),o=c.map((v,j)=>mix(p[j],v,e));if(g.cor&&!g.run){const k=1-e;o[0]=k*k*p[0]+2*k*e*g.cor[0]+e*e*c[0];o[1]=k*k*p[1]+2*k*e*g.cor[1]+e*e*c[1]}if(!g.run)o[2]-=.2*sin(PI*e);return o}}return c}
/* ---- parole ---- */
function word(c,g,t){const u=t-c.t+LEAD+(g.n===LAST&&c.s==='MILLE'?.6:0),Ain=.15;if(u<-Ain)return null;const o={a:0,z:0,da:0,db:0,k:1,f:0,dim:0,air:0},e=cl((u+Ain)/Ain),op=1-e*e,s=c.s;
 if(u<0){const m=c.id%4;if(m===3){o.db=-1500*op}else if(m===1&&!g.run){o.z=1100*op;o.air=1}else{o.a=1.5*op;o.air=1}}
 o.f=u>=0&&!(s==='MILLE'&&!g.run)?hit(u,0,8):0;
 if(g.run)return Object.assign(o,{u});
 if(s==='CIELO'){o.z+=320*ex(u-.02,7);o.air=1}
 if(s==='FACCIA'&&u>.02){o.a=.95*s3(u,.02,.2);o.air=1}
 if(s==='MENO'&&g.n===5)o.k=1-.45*s3(u,.1,.3);
 if(s==='ME'){if(u>.05){o.a=.9*s3(u,.03,.2);o.air=1}}else if(g.ws.some(w=>w.s==='ME'))o.dim=.78*s3(t,15.2,15.34);
 if(s==='PERSO'){o.da=900*Math.pow(cl((u-.13)/.3),2)}
 if(s==='SPERANZA'||s==='URLO'){o.z+=90*abs(sin(u*16))*hit(u,0,4);o.air=1}
 return Object.assign(o,{u})}
function paint(c,g,o,t,shd){const ca=cos(g.hd),sa=sin(g.hd),s=c.s==='22'&&!g.run?String(Math.round(mix(1,22,s3(t,7.74,8.12)))):c.s,[r,L]=pos(s),k=c.k*o.k,cA=cos(o.a),sA=sin(o.a),bb=c.b-c.h/2*o.k+o.db,col=shd?'rgba(8,8,10,.38)':lc(lc(c.c,c.c===I?P:I,o.f*.7),COL[g.rd],o.dim);
 x.fillStyle=col;x.beginPath();for(let i=0;i<s.length;i++)for(const ct of GL[s[i]].ct){ct.forEach((v,j)=>{const a=c.a+o.da+(r[i]+v[0]-L/2)*k,h=-v[1]*k,b=bb+h*cA,z=shd?0:o.z+h*sA,oz=shd?(o.z+h*sA)*.45:0,A=a+oz*.6,Bb=b-oz,q=pr(g.x+A*ca+Bb*sa,g.y-A*sa+Bb*ca,z);j?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath()}x.fill()}
const quad=(r,w,c,o=0)=>{const dx=r.b[0]-r.a[0],dy=r.b[1]-r.a[1],l=hypot(dx,dy)||1,ux=dx/l,uy=dy/l,e=r.e??0,nx=uy,ny=-ux,A=[r.a[0]-ux*e+nx*o,r.a[1]-uy*e+ny*o],B=[r.b[0]+ux*e+nx*o,r.b[1]+uy*e+ny*o];ground([[A[0]+nx*w/2,A[1]+ny*w/2],[B[0]+nx*w/2,B[1]+ny*w/2],[B[0]-nx*w/2,B[1]-ny*w/2],[A[0]-nx*w/2,A[1]-ny*w/2]],c)};
const visR=(r,t)=>r.ch===0?t<21:r.ch===1?0:t>26;
const FL=[[7.9,C],[10.26,I],[15.25,C],[16.06,I],[B0,C],[22.01,I],[TU,I]];
function draw(t){x.setTransform(1,0,0,1,0,0);const c=camera(t);[cx,cy]=c;zm=exp(c[2]);ch=cos(c[3]);sh=sin(c[3]);cp=cos(c[4]);sp=sin(c[4]);
 // terreno
 let gi=0;while(gi<LAST-1&&t>=GR[gi+1].t-.2)gi++;let gc=V;if(t<19.4){const g=GR[gi];gc=gi?lc(GR[gi-1].gd,g.gd,s3(t,g.t-.2,g.t+.1)):V}
 let bg=lc(gc,K,.25);let fl=0,fc=I;for(const [a,q] of FL){const h=hit(t,a-LEAD,7);if(h>fl){fl=h;fc=q}}bg=lc(bg,fc,fl*.6);x.fillStyle=bg;x.fillRect(0,0,W,H);
 const mk=s3(t,TU-.1,TU+.5);
 // strade
 const line=.0;if(t>18.3){MAP.forEach((l,i)=>{const on=s3(t,TU+.35+i*BT,TU+.5+i*BT),bk=floor((t-B0+LEAD)/BT),pu=t>TU+.5+i*BT?max(hit(t,TU+.5+i*BT,5),(bk+i)%2?0:.9*hit(t,B0-LEAD+bk*BT,6)):0,cc=lc(lc(lc(K,bg,i===2?0:.35*(1-mk)),I,on),C,pu*.7),c2=lc(cc,fc,fl*.35);for(const p of l)for(let j=0;j<p.length-1;j++)quad({a:w2(...p[j]),b:w2(...p[j+1]),e:p.length>2&&l.length<3?RW/2:(i===1||i===3)?0:0},i===1&&l.indexOf(p)===1||i===3&&l.indexOf(p)===1?RW*1.05:RW,c2);if(i===2||on>0)0})}
 for(const r of RO)if(r.ch!==1&&visR(r,t)){const e=near(r.a[0],r.a[1],[{a:[cx,cy],b:[cx,cy]}]);if(e>16000&&t<26)continue;quad({...r,e:RW/2},RW,lc(r.c,fc,fl*.35))}
 // segnaletica: bordi e tratteggi lungo la strada
 const dash=(r,c1)=>{const dx=r.b[0]-r.a[0],dy=r.b[1]-r.a[1],l=hypot(dx,dy),ux=dx/l,uy=dy/l;for(const o of[-1,1])for(let q=90;q<l-100;q+=420){const X=r.a[0]+ux*q,Y=r.a[1]+uy*q;if(hypot(X-cx,Y-cy)*zm>3600)continue;quad({a:[X,Y],b:[X+ux*210,Y+uy*210]},26,c1,o*(RW/2-85))}};
 if(zm>.2){for(const r of RO)if(r.ch!==1&&visR(r,t))dash(r,r.c===K||r.c===V?lc(r.c,I,.55):lc(r.c,K,.5));if(t>18.3)dash({a:w2(0,-LH/2),b:w2(0,LH/2)},lc(K,I,.55))}
 // testo steso
 const up=[];for(const g of GR){if(g.ch===0||g.ch===undefined){if(abs(g.n-gi)>2||t>20.4)continue}else if(g.ch===1){if(t<19)continue}else if(t<30)continue;const fade=g.run?s3(t,TU+.2,TU+.9):0;if(fade>=1)continue;for(const c of g.ws){const o=word(c,g,t);if(!o)continue;if(g.run)o.dim=max(o.dim,fade);if(o.air&&(o.a>.01||o.z>1)){if(g.run&&0)continue;paint(c,g,o,t,1);up.push([c,g,o])}else paint(c,g,o,t,0)}}
 // firma
 if(t>TL-.4){const u=t-TL+LEAD,e=cl((u+.16)/.16),a=u<0?1.5*(1-e*e):0;if(u>-.16){const k=SG.k,[r,L]=pos('22SIMBA');for(const sh of a>0?[1,0]:[0]){const bk=floor((t-B0+LEAD)/BT),bh=hit(t,B0-LEAD+bk*BT,6);for(let i=0;i<7;i++){x.fillStyle=sh?'rgba(8,8,10,.38)':lc(I,(bk%2)?C:P,u>.3&&(i+bk)%2===0?.9*bh:hit(u,0,6)*(u>=0?.6:0));x.beginPath();for(const ct of GL['22SIMBA'[i]].ct){ct.forEach((v,j)=>{const h=-v[1]*k,w=w2(SG.a+(r[i]+v[0]-L/2)*k,SG.b-4400+h*cos(a)-(sh?h*sin(a)*.3:0)),q=pr(w[0],w[1],sh?0:h*sin(a));j?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath()}x.fill()}}}}
 // palazzi, dal piu' lontano
 const B=[],en=t>19.4?1:.35;for(const b of BX){if(b.ch===0&&t>21||b.ch===1&&t<(b.late?24:18.3)||b.ch===2&&t<26)continue;const q=cs(b.x,b.y);if(abs(q[0])>2600+900*zm*1.5&&abs(q[0])*FF/max(NR,FF-q[2])>2600||q[1]>1700||q[2]>FF-900*zm-NR-200||q[1]<-5200)continue;const s=sc(q);if(s[0]<-900||s[0]>2820||s[1]<-900||s[1]>2000)continue;B.push([q[1],b])}
 B.sort((a,b)=>a[0]-b[0]);const g0=ch,tt=(t>DUR-.9?t-DUR:t);
 for(const [,b] of B){const lv=b.ch===2?env(max(0,tt)):env(t-b.q*.12);const z=b.z*(b.ch===1?(.55+1.5*lv*(.35+.65*b.q)):1+.5*en*lv*b.q),ca=cos(b.hd),sa=sin(b.hd),p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const a=i*b.w/2,d=j*b.d/2;return[b.x+a*ca+d*sa,b.y-a*sa+d*ca]}),lo=p.map(q=>pr(q[0],q[1],0)),hi=p.map(q=>pr(q[0],q[1],z)),col=lc(lc(b.c,bg,b.ch===1?.25+.3*mk:.12),K,b.ch===1?.25*mk:0);
  for(let i=0;i<4;i++){const j=(i+1)%4,cr=(lo[j][0]-lo[i][0])*(hi[i][1]-lo[i][1])-(lo[j][1]-lo[i][1])*(hi[i][0]-lo[i][0]);if(cr>0)continue;fill([lo[i],lo[j],hi[j],hi[i]],lc(col,K,[.5,.62,.5,.4][i]))}
  fill(hi,lc(col,I,b.c===K?.1:.06))}
 for(const [c,g,o] of up)paint(c,g,o,t,0)}
const off=document.createElement('canvas');off.width=W;off.height=H;const octx=off.getContext('2d');
const TT=GR.flatMap(g=>g.ws.map(w=>w.t));
window.seek=t=>{t=cl(t,0,DUR);const fast=t>.04&&(TT.some(a=>t>a-.23&&t<a+.16)||t>26.6&&t<27.6||t>29.5&&t<30.2||t>31.3);if(!fast){x=mctx;draw(t);return}
 x=octx;mctx.setTransform(1,0,0,1,0,0);for(let i=0;i<4;i++){draw(cl(t+(i-1.5)*.0014,0,DUR));mctx.globalAlpha=1/(i+1);mctx.drawImage(off,0,0)}mctx.globalAlpha=1};
seek(0);
