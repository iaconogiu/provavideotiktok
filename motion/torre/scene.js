const HB=BEAT/2;
function lay(rows,x0=90,y0=75,ww=1740,hh=930,mx=560){const G=.26,ac=r=>r.some(q=>/[ÀÈÉÌÒÙ]/.test(q[0]))?.28:0;let hs=rows.map(r=>Math.min(ww/nat(r.map(q=>q[0]).join(' '),1),mx));const f=()=>hs.reduce((a,v,i)=>a+v*(1+G+(i?ac(rows[i]):ac(rows[i]))),0)-hs[hs.length-1]*G;for(let i=0;i<80&&f()>hh;i++){const m=Math.max(...hs);hs=hs.map(v=>v>m*.97?v*.96:v)}let y=y0+(hh-f())/2;return rows.map((r,j)=>{const h=hs[j],W1=nat(r.map(q=>q[0]).join(' '),1)*h;y+=ac(r)*h;let x=x0+(ww-W1)/2;const o=r.map(q=>{const wd=nat(q[0],1)*h,A=/[ÀÈÉÌÒÙ]/.test(q[0])?h*.25:0,l=word(q[0],x,y-A,wd,h+A,{mn:.9,mx:1.1});x+=wd+SPC*h;l.forEach(g=>g.ch=q[0][g.i]);return{s:q[0],t:q[1],l,en:q[2]}});y+=h*(1+G);return o}).flat()}
const parse=s=>s.split('/').map(r=>r.trim().split(/\s+/).map(w=>{const[a,b]=w.split('@');return[a,+b]}));
// punto di fuga: si sposta a ogni mezzo battito, i palazzi si inclinano di conseguenza
const vpk=k=>[CX+760*sin(k*2.17+.6),CY+330*cos(k*1.63+.2)];
const vp=t=>{const x=(t-PH)/HB,k=Math.floor(x+1e-6),u=1-Math.exp(-(x-k)*5.5),a=vpk(k-1),b=vpk(k);return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]};
// fianco: ogni lato della lettera tirato dalla base (scala b) al tetto (scala k) verso il punto di fuga
function side(cs,v,b,k){for(const p of cs)for(let i=0,n=p.length;i<n;i+=2){const j=(i+2)%n,x1=p[i]-v[0],y1=p[i+1]-v[1],x2=p[j]-v[0],y2=p[j+1]-v[1],cr=x1*y2-x2*y1;const q=[[x1*k,y1*k],[x2*k,y2*k],[x2*b,y2*b],[x1*b,y1*b]];if(cr<0)q.reverse();q.forEach((r,m)=>m?c.lineTo(v[0]+r[0],v[1]+r[1]):c.moveTo(v[0]+r[0],v[1]+r[1]));c.closePath()}}
const roof=(cs,v,k)=>{for(const p of cs){for(let i=0;i<p.length;i+=2){const X=v[0]+(p[i]-v[0])*k,Y=v[1]+(p[i+1]-v[1])*k;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}};
// gruppo di lettere: prima tutti i fianchi, poi tutti i tetti, cosi' il testo resta sempre davanti
function city(items,v,sideC){c.fillStyle=c.strokeStyle=sideC;c.lineWidth=1.5;c.lineJoin='round';for(const it of items){if(it.k-it.b<.002)continue;c.beginPath();side(it.cs,v,it.b,it.k);c.fill();c.beginPath();roof(it.cs,v,it.b);c.fill()}
  for(const it of items){c.beginPath();roof(it.cs,v,it.k);c.fillStyle=it.col;c.fill()}}
const flash=(t,t0)=>{const u=(t-t0+.05)/.15;if(u>0&&u<1){c.globalAlpha=u<.3?1:1-(u-.3)/.7;fill(N);c.globalAlpha=1}};
const S=[];
// dentro una lettera: il punto piu' lontano dai bordi, da li' la camera scende sul tetto
function core(l){let best=[0,0,0];for(const g of l){const P=g.cs,inp=(x,y)=>{let w=0;for(const p of P)for(let i=0,n=p.length;i<n;i+=2){const j=(i+2)%n,a=p[i+1]>y,b=p[j+1]>y;if(a!==b&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])w^=1}return w};
  for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++){const x=g.x+a/20*g.w,y=g.y+b/20*g.h;if(!inp(x,y))continue;let d=1e9;for(const p of P)for(let i=0,n=p.length;i<n;i+=2){const j=(i+2)%n,ux=p[j]-p[i],uy=p[j+1]-p[i+1],q=cl(((x-p[i])*ux+(y-p[i+1])*uy)/(ux*ux+uy*uy||1));d=Math.min(d,Math.hypot(x-p[i]-ux*q,y-p[i+1]-uy*q))}d-=Math.abs(x-CX)*.004;if(d>best[2])best=[x,y,d]}}return best}
// citta': la frase si alza dal suolo parola per parola
function citta(t0,tr,[bg,face,sd,acc],txt,o={}){const L=lay(parse(txt),100,80,1720,920,o.mx||470),last=L[L.length-1];
  // la camera inquadra le parole gia' uscite: parte vicina e si allontana mentre la frase cresce
  const cams=L.map((_,i)=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of L.slice(0,i+1)){x0=Math.min(x0,q.l.x0);x1=Math.max(x1,q.l.x1);y0=Math.min(y0,q.l.cy-q.l.h/2-(/[ÀÈÉÌÒÙ]/.test(q.s)?q.l.h*.25:0));y1=Math.max(y1,q.l.cy+q.l.h/2)}return{s:Math.min(1690/(x1-x0),880/(y1-y0),2.6),x:(x0+x1)/2,y:(y0+y1)/2}});
  const cam=t=>{let p=cams[0];for(let i=1;i<L.length;i++){const k=xo(t,L[i].t-.1,.24);if(k<=0)break;const q=cams[i];p={s:Math.exp(lerp(Math.log(p.s),Math.log(q.s),k)),x:lerp(p.x,q.x,k),y:lerp(p.y,q.y,k)}}return p};
  const cf=cams[cams.length-1],kr=core(last.l);S.push({t:t0,tr,bg,sd,core:[CX+(kr[0]-cf.x)*cf.s,CY+(kr[1]-cf.y)*cf.s,kr[2]*cf.s],spin:o.spin,d:(t,bare)=>{const p=cam(t),v1=vp(t),v=[(v1[0]-CX)/p.s+p.x,(v1[1]-CY)/p.s+p.y],rotA=o.rot?o.rot(t):0;if(!bare)fill(bg);c.save();if(rotA){c.translate(CX,CY);c.rotate(rotA);c.scale(1-Math.abs(rotA)*.35,1-Math.abs(rotA)*.35);c.translate(-CX,-CY)}c.translate(CX,CY);c.scale(p.s,p.s);c.translate(-p.x,-p.y);const n=L.filter(q=>t>=q.t-.06).length-1,it=[];L.forEach((q,i)=>{const d=t-q.t+.07;if(d<=0)return;const a=o.alt&&o.alt[q.s]||1,now=i===n;for(const g of q.l){const k=xo(d,g.i*.014,.2);if(d<g.i*.014)continue;const hb=Math.exp(-(((t-PH)/HB)%1+1)%1*4.5),top=1+(a-1)*.0+(now?.03*hb*(g.i&1?1:.2):0),b=1-(.17+.05*((g.i*7+i*3)%3))*a*(o.hh?o.hh(t):1);it.push({cs:g.cs,b,k:lerp(b,top,k),col:now?acc:face})}});city(it,v,sd);c.restore();if(o.fl)flash(t,o.fl)}})}
// ascensore: un piano alla volta, quello nuovo arriva dall'alto e quello vecchio precipita nel fondo
function asc(t0,tr,[bg,face,sd,acc],txt,o={}){const q=txt.split('/').map((w,i)=>{const[s,t]=w.trim().split('@');return{t:+t,l:lay([s.split('_').map(z=>[z,0])],90,70,1740,940,600).flatMap(r=>r.l)}}),last=q[q.length-1];
  S.push({t:t0,tr,bg,sd,core:core(last.l),d:(t,bare)=>{const v0=vp(t),v=[lerp(CX,v0[0],.45),lerp(CY,v0[1],.45)];if(!bare)fill(bg);q.forEach((w,i)=>{const d=t-w.t+.08;if(d<=0)return;const nx=q[i+1],e=xo(d,0,.2),u=nx?xi(t-nx.t+.1,0,.17):0;if(u>=1)return;const s=(1+(1-e)*1.6)*(1-u),col=((q.length-1-i)&1)?face:acc,flat=o.zero&&i===q.length-1?1-xo(t,w.t+.1,.16):1;c.save();c.translate(v[0],v[1]);c.scale(s,s);c.translate(-v[0],-v[1]);city(w.l.map(g=>({cs:g.cs,b:1-(.3+.06*(g.i%3))*flat,k:1+(.02*(g.i&1))*flat,col})),v,sd);c.restore()})}})}
citta(0,'',[K,N,G,Z],'NON@-.1 POSSO@.46/FISSARE@.76 NEGLI@1.2/OCCHI@1.33');
citta(1.42,'T',[Z,K,M,N],'LE@1.56 BASI@1.68/DEL@2.02 MIO@2.16/IMPERO@2.36');
citta(2.68,'C',[G,N,K,Z],"LET'S@2.9/GO@3.08",{fl:2.9,mx:560,hh:t=>1+.45*xo(t,3.45,.2)+.45*xo(t,3.76,.2)});
citta(3.98,'P',[N,K,Z,M],"IO@4.18 L'HO@4.58/FATTO@4.74 PER@4.97/DAVVERO@5.24");
citta(5.44,'T',[M,N,K,Z],'LO@5.6 FACEVO@5.8/IL@6.18 GIORNO@6.27/INTERO@6.46');
asc(6.8,'C',[K,N,M,Z],'VENTIDUE@7.02/PIANI@7.42/ALLO@7.64/ZERO@7.92',{zero:1});
citta(8.06,'T',[Z,K,G,N],'SEMPRE@8.22 UN@8.37/SOLO@8.52 PASSO@8.68/AL@8.95 CIELO@9.17',{alt:{CIELO:1.9}});
citta(9.32,'V',[G,N,K,Z],'SEMPRE@9.45 CEDUTO@9.69/AL@10.02 MIO@10.14/EGO@10.28',{alt:{EGO:1.9}});
citta(10.58,'C',[N,K,Z,M],'SEMPRE@10.74 FEDELE@10.92/AL@11.2 MIO@11.33/CETO@11.55');
asc(11.72,'T',[M,Z,K,N],'MA_SONO@11.88/UN@12.18/QUARTIERE@12.35/INTERO@12.7');
citta(12.96,'P',[K,N,G,Z],'MA@13.08 HO@13.18/GESTITO@13.28 GIUSTO@13.64/UN@13.9 CHILO@14.1');
citta(14.22,'T',[Z,K,M,N],'GIRA@14.36 TUTTO@14.6/COME@14.92 DIO@15.17/VUOLE@15.5',{fl:15.17,rot:t=>.13*sin(Math.PI*stp(t,10,HB)*.5+.4)*cl((t-14.3)*4)});
citta(15.7,'C',[N,M,Z,K],'PARE@15.86/UNA@15.99 PRESA@16.13/IN@16.28 GIRO@16.38',{spin:1});
for(let i=1;i<S.length;i++)if(S[i].t<=S[i-1].t)throw Error('ordine '+S[i].t);
// ---------- passaggi
const TA=document.createElement('canvas');TA.width=W;TA.height=H;
const into=(f,t)=>{const sv=c;c=TA.getContext('2d');c.setTransform(1,0,0,1,0,0);f(t);c=sv};
const TD={T:.24,C:.23,P:.28,V:.28};
function tetto(u,a,ta,b,tb){const[x,y,r]=a.core,e=Math.pow(u,1.45),z=Math.exp(e*Math.log(1250/r)),m=io(u,0,.75);c.save();c.translate(lerp(x,CX,m),lerp(y,CY,m));c.rotate((a.spin?TAU:.5)*e);c.scale(z,z);c.translate(-x,-y);a.d(ta);c.restore();if(u>.97)fill(b.bg);b.d(tb,1)}
function cala(u,a,b,t){into(a.d,t);fill(b.bg);const e=io(u,0,1),k=Math.max(0,1-e*1.02),v=vp(t),an=e*.9,hw=CX*k,hh=CY*k;if(k>0){const o=[lerp(CX,v[0],e*.6),lerp(CY,v[1],e*.6)],p=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].flatMap(([x,y])=>[o[0]+x*cos(an)-y*sin(an),o[1]+x*sin(an)+y*cos(an)]);c.fillStyle=b.sd;c.beginPath();side([p],v,1-.3*Math.sin(Math.PI*cl(e)),1);c.fill();c.save();c.translate(o[0],o[1]);c.rotate(an);c.scale(k,k);c.drawImage(TA,-CX,-CY);c.restore()}b.d(t,1)}
function pan(u,a,b,t,dx,dy){const e=io(u,0,1);for(const[s,f]of[[a,-e],[b,1-e]]){c.save();c.translate(dx*f*W,dy*f*H);c.beginPath();c.rect(0,0,W+1,H+1);c.clip();s.d(t);c.restore()}}
const END=DUR-.42;
function draw(t){if(t>=END)return tetto(cl((t-END)/.36),S[S.length-1],t,S[0],t-DUR);
  let k=S.length-1;while(k&&S[k].t>t)k--;const s=S[k],u=(t-s.t)/(TD[s.tr]||1);if(!k||u>=1)return s.d(t);const a=S[k-1];
  if(s.tr==='T')tetto(u,a,t,s,t);else if(s.tr==='C')cala(u,a,s,t);else if(s.tr==='P')pan(u,a,s,t,k%4?1:-1,0);else pan(u,a,s,t,0,-1)}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
