// Solo parole. Ogni pagina riempie lo schermo: la parola nuova arriva e spinge le altre.
const PAL={k:[K,N,G],r:[R,K,N],g:[G,K,V],v:[V,N,G],n:[N,K,R],kr:[K,N,R],nv:[N,K,V]};
const M=54,put=ls=>{for(const l of ls){tr(l);c.fill()}};
// ---------- parola gigante: la larghezza di ogni lettera è viva (onda che corre nella parola)
function live(s,x,y,w,h,col,t,ph=0,o={}){
  const ac=/[ÀÈÉÌÒÙ]/.test(s)?.27*h:0;y+=ac;h-=ac;const n=s.length,amp=o.amp??1,r=w/h;let a=0,l=0,u=2;if(nat(s,0)<r)for(let i=0;i<15;i++){a=(l+u)/2;nat(s,a)<r?l=a:u=a}
  const q=stp(t,11)*1.0+ph,as=[],av=[];let S=-TR;for(let i=0;i<n;i++){const d=((i/n-q*.5)%1+1)%1,b=Math.max(0,1-Math.min(d,1-d)*3.2);as[i]=cl(a+amp*(1.15*b-.3),0,2);av[i]=s[i]===' '?SPC:m3(GL[s[i]].a,as[i]);S+=av[i]+TR}
  let xs=w/(S*h),hh=h;if(xs<.52){hh=w/(S*.52);xs=.52}const by=y+h/2+hh/2;let p=0,ox=x+(w-S*hh*xs)/2;c.fillStyle=col;if(o.st){c.strokeStyle=col;c.lineWidth=o.st;c.lineJoin='round'}
  for(let i=0;i<n;i++){if(s[i]!==' '){const g=GL[s[i]],j=Math.min(1,Math.floor(as[i])),f=as[i]-j;c.beginPath();for(let k=0;k<g.c[0].length;k++){const A=g.c[j][k],D=g.c[j+1][k];for(let z=0;z<A.length;z+=2){let X=ox+(p+lerp(A[z],D[z],f))*hh*xs,Y=by+lerp(A[z+1],D[z+1],f)*hh;if(o.fn)[X,Y]=o.fn(X,Y,i,n,by,hh);z?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}o.st?c.stroke():c.fill()}p+=av[i]+TR}}
// quante righe servono perché la parola resti grande e non schiacciata
const nr=s=>Math.max(1,Math.min(4,Math.round((H-2*M)*nat(s,0)*.45/(W-2*M))));
function giant(s,t,t0,P,k,o={}){const n=o.n??nr(s),gp=22,h=(H-2*M-gp*(n-1))/n,mid=Math.floor(n/2);
  for(let j=0;j<n;j++){const dl=Math.abs(j-mid)*.05,e=j===mid?1:xo(t,t0+dl,.12);if(e<=0)continue;const y=M+j*(h+gp),dx=(1-e)*(j&1?-W:W);c.save();c.translate(dx,0);live(s,M,y,W-2*M,h,j===mid?(n>1?P[2]:P[1]):P[1],t,j*.37,{amp:o.amp,fn:o.fn});c.restore()}}
// ---------- frase che si compone
function rows(p,t,P){const rs=p.r,all=rs.flat(),now=all.filter(w=>t>=w[1]-.06).length-1;let W0=0;const A=rs.map((r,j)=>{const a=j?xo(t,r[0][1]-.07,.13):1,nx=rs[j+1],e=nx?1-.4*xo(t,nx[0][1]-.06,.16):1;W0+=a*e;return[a,a*e]});
  const ng=A.slice(1).reduce((q,v)=>q+v[0],0),gp=26,HH=H-2*M-gp*ng;let y=M,ix=0;
  rs.forEach((r,j)=>{const h=HH*A[j][1]/W0,ar=r.map((w,i)=>(i||j)&&i?xo(t,w[1]-.07,.12):1),nw=r.map((w,i)=>(nat(w[0],.6)+.12)*ar[i]),S=nw.reduce((a,b)=>a+b,0),g=WG*ar.slice(1).reduce((a,b)=>a+b,0);let x=M;
    r.forEach((w,i)=>{const cw=(W-2*M-g)*nw[i]/S;if(cw>12&&h>12&&A[j][0]>.02){const on=ix===now;c.fillStyle=on?P[2]:P[1];const z=on?1+.05*Math.exp(-(t-w[1]+.06)*16)*(t>w[1]-.06?1:0):1;c.save();c.beginPath();c.rect(x-14,y-13,cw+28,h+26);c.clip();c.translate(x+cw/2,y+h/2);c.scale(z,z);c.translate(-x-cw/2,-y-h/2);put(word(w[0],x,y,cw,h));c.restore()}x+=cw+WG*(ar[i+1]??0);ix++});y+=h+gp*(A[j+1]?.[0]??0)})}
// ---------- luci
const beam=(x0,y0,x1,y1,r)=>{const a=Math.atan2(y1-y0,x1-x0),d=Math.hypot(x1-x0,y1-y0),q=Math.asin(Math.min(.9,r/d)),l=d*cos(q);c.moveTo(x0,y0);c.lineTo(x0+l*cos(a-q),y0+l*sin(a-q));c.arc(x1,y1,r,a-q-Math.PI/2,a+q+Math.PI/2);c.closePath()};
function lasers(t,col,n=7,w=14){for(let i=0;i<n;i++){const g=i&1?1:-1,a=Math.PI/2+g*(.15+.95*Math.abs(sin(stp(t,9)*1.3+i*.9)));const x=CX+(i-(n-1)/2)*150;line([[x,-40],[x+2600*cos(a),-40+2600*sin(a)]],w,col,'butt')}}
const FLASH=[[.5,1],[9.56,1],[13.93,2],[19.58,1],[23.22,2],[26.14,1],[31.06,1],[36.66,1],[39.14,1],[41.29,1]];
const WG=96;const flash=t=>FLASH.some(([a,n])=>{const u=t-a+.05;return(u>=0&&u<.034)||(n===2&&u>=.1&&u<.134)});
// ---------- pagine
const S=[];const add=(t,pal,tr,r,o={})=>S.push({t,pal,tr,...(typeof r==='string'?{g:r}:{r}),...o});
const w=(...a)=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return o};
const drip=t0=>({fn:(X,Y,i,n,by,hh)=>{const t=NOW,k=io(t,t0+.12+hash(i+3)*.25,.55)*(.12+.3*hash(i*3+1));return[X,Y>by-hh*.45?Y+(Y-by+hh*.45)*k*.0:Y-(by-hh*.45-Y)*0+hh*.0-(hh*k)*(Y<by-hh*.45?-(by-hh*.45-Y)/hh*1.0:0)]}});
const wonk=t0=>({fn:(X,Y,i,n,by,hh)=>{const k=1-xo(NOW,t0+.16+i*.028,.1),g=i&1?1:-1;return[X+(Y-by+hh/2)*g*.28*k,Y+g*hh*.2*k]},amp:.5});
let NOW=0;
add(-1,'k','',"CAZZO!",{torch:1,start:1});
add(.5,'g','slam',"CAZZO!");
add(.98,'k','up',[w('È',.98,'QUELLO',1.1),w('CHE',1.3,'PENSO',1.52),w('QUANDO',1.7)]);
add(2.1,'v','left',[w('MIO',2.1),w('FRATELLO',2.2)]);
add(2.6,'n','split',"FRANCESCO");
add(3.1,'k','down',[w('ME',3.1,'NE',3.18),w('MANDA',3.28),w('UN',3.66,'ALTRO',3.84)]);
add(4.52,'k','zoom',[w('ED',4.52,'ANCHE',4.6),w('STAVOLTA',4.78)],{torch:1});
add(5.16,'v','right',[w('È',5.16,'UNA',5.24),w('CAZZO',5.38,'DI',5.74)]);
add(5.88,'g','slam',"HIT");
add(6.08,'k','up',[w('LUI',6.08,'NON',6.22),w('LO',6.34,'SA',6.52),w('MA',6.62,'STO',6.73)]);
add(6.9,'v','down',"PIANGENDO",{fx:'pian',o:{amp:.8}});
add(7.88,'k','split',[w('PERCHÉ',7.88),w('MI',8.06,'RICORDO',8.24)],{torch:1});
add(8.62,'n','left',[w('CHE',8.62,'UN',8.74),w('TEMPO',8.82),w('MANCO',9.06,'CI',9.38)]);
add(9.56,'r','slam',"CAGAVANO");
add(10.02,'k','right',[w('INFATTI',10.02),w('QUELLO',10.38),w('CHE',10.65,'VOLEVANO',10.86)],{torch:1});
add(11.26,'g','up',[w('È',11.26,'SOLO',11.38)]);
add(11.56,'v','zoom',"AGGIUSTARCI",{o:wonk(11.56)});
add(12.34,'k','left',[w('ORA',12.34),w('STANNO',12.48,'A',12.73),w('RIPOSTARCI',12.88)]);
add(13.66,'v','spin',"YEAH");
add(13.84,'k','slam',[w('HO',13.84,'FATTO',13.98)],{las:G});
add(14.24,'r','slam',[w('CAZZATE',14.24),w('CAZZATE',14.7),w('CAZZATE',15.08),w('CAZZATE',15.49)],{seq:['r','k','g','v'],las:N});
add(15.94,'k','right',[w('MA',15.94,'NON',16.13),w('ME',16.28,'NE',16.38),w('PENTO',16.54)]);
add(16.82,'n','up',"NEMMENO");
add(17.2,'k','left',[w('QUANDO',17.2),w('PRENDO',17.43),w('IL',17.74,'BICCHIERE',17.87)]);
add(18.08,'g','down',[w('MI',18.08,'ACCENDO',18.21),w('UNA',18.45,'CANNA',18.69)]);
add(18.92,'k','split',[w('CHE',18.92,'È',19.05),w('PIENA',19.16,'DI',19.37)]);
add(19.58,'r','slam',"PARE");
add(20.02,'k','up',[w('NON',20.02,'PUOI',20.29)]);
add(20.54,'v','right',"BOICOTTARE",{fx:'cut'});
add(21.04,'n','left',[w('UNA',21.04,'COSA',21.21),w('CHE',21.47,'È',21.63),w('VERA',21.75)]);
add(22.02,'k','zoom',[w('NEMMENO',22.02),w('SE',22.29,'SPARI',22.48),w('UNA',22.7,'VERA',22.96)]);
add(23.22,'r','shot',"PALLOTTOLA",{las:G});
add(23.68,'k','down',[w('INFATTI',23.68),w('MI',24.02,'SON',24.22),w('TATUATO',24.39)]);
add(24.82,'v','left',[w('UN',24.82),w('CERVELLO',24.98)]);
add(25.35,'k','split',[w('CON',25.35),w('DENTRO',25.56)],{torch:1});
add(25.76,'n','right',[w('UN',25.76),w('COLTELLO',25.88)]);
add(26.14,'g','slam',"AFFILATO",{fx:'cut'});
add(26.66,'k','up',[w('PERCHÉ',26.66),w('TUTTO',26.93),w('QUELLO',27.22),w('CHE',27.5,'FACCIO',27.68)]);
add(27.94,'v','',"È PENSARE",{tun:[[27.94,"È PENSARE",'v'],[28.43,"PENSARE",'g'],[28.87,"PENSARE",'k'],[29.27,"PENSARE",'r']]});
add(29.62,'kr','split',[w('MA',29.62,'SO',29.76),w('CHE',29.92,'NON',30.08),w('SERVE',30.26)]);
add(30.4,'v','left',[w('CHE',30.4,'DOPO',30.59),w('STO',30.86)]);
add(31.06,'r','slam',"MALE");
add(31.62,'k','zoom',[w('E',31.62,'ANCHE',31.8),w('SE',31.92,'NON',32.1),w('MI',32.24,'SONO',32.41)],{torch:1});
add(32.6,'v','up',[w('MAI',32.6),w('SENTITO',32.78)]);
add(33.21,'k','right',[w('BRAVO',33.21,'AD',33.5),w('AMARE',33.66)]);
add(33.97,'n','spin',[w('CON',33.97,'TE',34.1)]);
add(34.22,'k','down',[w("C'HO",34.22),w('PROVATO',34.43),w('A',34.72,'RESTARE',34.83)],{torch:1});
add(35.38,'g','left',[w('PERCHÉ',35.38),w('QUANDO',35.49)]);
add(35.73,'k','right',[w('GUARDO',35.73),w('STO',36.08,'MONDO',36.21),w('DI',36.46)]);
add(36.66,'r','slam',"MERDA");
add(36.92,'k','up',[w('QUELLO',36.92),w('CHE',37.2,'IO',37.34),w('VEDO',37.55)]);
add(37.77,'kr','left',[w('È',37.77,'CHE',37.85),w('CIÒ',37.96,'CHE',38.08),w('CI',38.17)]);
add(38.34,'v','zoom',"INSEGNANO");
add(38.67,'k','down',[w('È',38.67,'SOLO',38.78,'A',39.0)]);
const BU=[39.14,39.54,39.98,40.41,40.85,41.29],BP=['r','k','g','v','n','r'];
add(39.14,'r','',"BUTTARE",{thr:1});
S.forEach((s,i)=>{s.end=i+1<S.length?S[i+1].t:DUR});
const TRD=.15,LD=.1;
const pal=(s,t)=>{let q=s.pal;if(s.seq)s.r.forEach((r,i)=>{if(t>=r[0][1]-.06)q=s.seq[i]});return PAL[q]};
const inv=P=>P[0]===K||P[0]===V?[N,K,K]:[K,N,N];
// il contenuto di una pagina, senza passaggi
function body(s,t,P,las=1){fill(P[0]);if(s.las&&las&&t>=13.9)lasers(t,s.las);
  const bt=t>13.9?1:.45,z=1+.028*bt*Math.exp(-bp(t)*5)+.022*cl((t-s.t)/1.2);c.save();c.translate(CX,CY);c.scale(z,z);c.translate(-CX,-CY);
  if(s.g){if(s.fx==='cut'){const k=xo(t,s.t+.1,.08);for(const g of[-1,1]){c.save();c.translate(g*42*k,g*15*k);c.beginPath();c.moveTo(-W,CY+150);c.lineTo(2*W,CY-150);c.lineTo(2*W,g*4*H);c.lineTo(-W,g*4*H);c.closePath();c.clip();giant(s.g,t,s.t,P,0,{amp:.4,n:1});c.restore()}}
    else if(s.fx==='pian')pian(s,t,P);else giant(s.g,t,s.t,P,0,s.o)}
  else rows(s,t,P);c.restore()}
// piangendo: le righe colano giù e ne nascono altre
function pian(s,t,P){const n=3,h=(H-2*M)/n,u=io(t,s.t+.25,.65)*1.0;for(let j=-2;j<n;j++){const y=M+(j+u*2)*h;live(s.g,M,y,W-2*M,h-22,j===1?P[2]:P[1],t,j*.37,{amp:.9})}}
function page(s,t){let P=pal(s,t);const f=flash(t);if(f)P=inv(P);
  if(s.torch){const T0=s.start?t:t-s.t;const D=[K,'#5C5C5C','#8A8A8A'];
    if(f){body(s,t,P);return}body(s,t,s.start?[K,'#1E1E1E','#1E1E1E']:D);let x,y,r;
    if(s.start){x=CX+620*sin(t*4.2+.6);y=CY+130*cos(t*5);r=300}
    else{const all=s.r.flat(),n=s.r.length;let px=300,py=300;x=px;y=py;let i=0;s.r.forEach((q,j)=>q.forEach((v,k)=>{const e=xo(t,v[1]-.07,.14);x=lerp(x,q.length>1?(k?1330:560):CX,e);y=lerp(y,(j+.5)/n*H,e);i++}));r=430+60*Math.exp(-bp(t)*4);x+=70*sin(t*6)}
    c.save();c.beginPath();beam(s.start?CX:x>CX?-200:W+200,-260,x,y,r);c.clip();body(s,t,s.start?PAL.k.map((q,i)=>i?K:G):[G,K,K]);c.restore();return}
  if(s.tun){const Q=s.tun;let a=0;Q.forEach((q,i)=>{if(t>=q[0]-.1)a=i});for(let i=Math.max(0,a-1);i<=a;i++){const q=Q[i],e=i===0?1:xo(t,q[0]-.1,.16),nx=i<a?xo(t,Q[a][0]-.1,.16):0,z=e*(1+.05*Math.max(0,t-q[0]))*(1+.9*nx);let PP=PAL[q[2]];if(f)PP=inv(PP);if(e<=.01)continue;c.save();c.translate(CX,CY);c.scale(z,z);c.rotate((1-e)*(i&1?.5:-.5));c.beginPath();c.rect(-CX,-CY,W,H);c.clip();c.translate(-CX,-CY);fill(PP[0]);giant(q[1],t,q[0]-.3,PP,0,{n:1});c.restore()}return}
  if(s.thr){let a=0;BU.forEach((q,i)=>{if(t>=q-.08)a=i});const L=t>=41.7;if(L)a=6;
    const face=(i,sl)=>{if(i===6){page(S[0],t-DUR);return}let PP=PAL[BP[i]];if(f)PP=inv(PP);fill(PP[0]);if(i>2)lasers(t,PP[2],5);const e=xo(t,BU[i]-.08,.13),z=lerp(1.9,1,e)+.03*(t-BU[i]);c.save();c.translate(CX,CY);c.scale(z,z);c.translate(-CX,-CY);live("BUTTARE",M,M,W-2*M,H-2*M,PP[1],t,i*.3);c.restore()};
    face(a);if(a>0){const t0=a===6?41.7:BU[a]-.08,e=cl((t-t0)/(a===6?.28:.24)),u=e*e*.55+e*.6;if(e<1){const g=a&1?1:-1;c.save();c.translate(CX+g*u*2100,CY-420*sin(Math.min(1,u)*2.6)+u*500);c.rotate(g*u*1.5);const z=1-.25*u;c.scale(z,z);c.beginPath();c.rect(-CX,-CY,W,H);c.clip();c.translate(-CX,-CY);face(a-1);c.restore()}}return}
  body(s,t,P)}
function draw(t){NOW=t;let k=S.length-1;while(k&&S[k].t-(S[k].tr==='slam'||!S[k].tr?.07:LD)>t)k--;const s=S[k];if(!k||!s.tr){page(s,t);return}
  const m=s.tr,t0=s.t-(m==='slam'?.07:LD),p=cl((t-t0)/TRD);if(p>=1){page(s,t);return}const e=xo(p,0,1),ein=io(p,0,1),o=S[k-1];
  const box=()=>{c.beginPath();c.rect(0,0,W,H);c.clip()};
  if(m==='slam'){const z=lerp(2.3,1,e);c.save();c.translate(CX,CY);c.rotate((1-e)*(k&1?.12:-.12));c.scale(z,z);c.translate(-CX,-CY);page(s,t);c.restore()}
  else if(m==='shot'){page(o,t);const x=W*1.15*(1-e);c.save();c.translate(x,0);box();page(s,t);c.restore();rr(x-60,0,60*(1-p),H,0,N)}
  else if(m==='zoom'){page(o,t);const z=Math.max(.001,ein);c.save();c.translate(CX,CY);c.rotate((1-ein)*.35);c.scale(z,z);c.translate(-CX,-CY);box();page(s,t);c.restore()}
  else if(m==='split'){page(s,t);for(const g of[0,1]){c.save();c.translate((g?1:-1)*W*ein,0);c.beginPath();c.rect(0,g*CY,W,CY);c.clip();page(o,t);c.restore()}}
  else if(m==='spin'){page(o,t);c.save();c.translate(0,H);c.rotate((1-ein)*Math.PI/2);c.translate(0,-H);c.beginPath();c.rect(0,-H,2*W,2*H);c.clip();page(s,t);c.restore()}
  else{const[dx,dy]={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[m];c.save();c.translate(dx*W*ein,dy*H*ein);box();page(o,t);c.restore();c.save();c.translate(-dx*W*(1-ein),-dy*H*(1-ein));box();page(s,t);c.restore()}}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
