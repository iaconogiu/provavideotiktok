const HB=BEAT/2,hk=t=>Math.floor((t-PH)/HB+1e-6),hp=t=>(t-PH)/HB-hk(t),hs=t=>hk(t)+1-Math.exp(-hp(t)*6.5); // mezzi battiti
const DK={[N]:'#E8DFD1',[K]:'#282433',[V]:'#786789',[P]:'#CF9576',[A]:'#99B6BB'};
const mkc=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
function lay(rows,x0=90,y0=75,ww=1740,hh=930,mx=560){const G=.2,ac=r=>r.some(q=>/[ÀÈÉÌÒÙ]/.test(q[0]))?.28:0;let hs=rows.map(r=>Math.min(ww/nat(r.map(q=>q[0]).join(' '),1),mx));const f=()=>hs.reduce((a,v,i)=>a+v*(1+G+(i?ac(rows[i]):ac(rows[i]))),0)-hs[hs.length-1]*G;for(let i=0;i<80&&f()>hh;i++){const m=Math.max(...hs);hs=hs.map(v=>v>m*.97?v*.96:v)}let y=y0+(hh-f())/2;return rows.map((r,j)=>{const h=hs[j],W1=nat(r.map(q=>q[0]).join(' '),1)*h;y+=ac(r)*h;let x=x0+(ww-W1)/2;const o=r.map(q=>{const wd=nat(q[0],1)*h,A=/[ÀÈÉÌÒÙ]/.test(q[0])?h*.25:0,l=word(q[0],x,y-A,wd,h+A,{mn:.9,mx:1.1});x+=wd+SPC*h;l.forEach(g=>g.ch=q[0][g.i]);return{s:q[0],t:q[1],l,en:q[2]}});y+=h*(1+G);return o}).flat()}
const parse=s=>s.split('/').map(r=>r.trim().split(/\s+/).map(w=>{const[a,b]=w.split('@');return[a,+b]}));
// una lettera centrata in x,y, alta h, girata di a
const gp=(ch,only)=>{const g=GL[ch],hw=g.a[1]/2;for(const p of only||g.c[1]){for(let k=0;k<p.length;k+=2)k?c.lineTo(p[k]-hw,p[k+1]+.5):c.moveTo(p[k]-hw,p[k+1]+.5);c.closePath()}};
const gl=(ch,x,y,h,a=0)=>{if(h<2)return;c.save();c.translate(x,y);c.rotate(a);c.scale(h,h);c.beginPath();gp(ch);c.restore();c.fill()};
const bb=p=>{const X=p.filter((_,i)=>!(i&1)),Y=p.filter((_,i)=>i&1);return[Math.min(...X),Math.max(...X),Math.min(...Y),Math.max(...Y)]};
const OC=[...GL.O.c[1]].sort((a,b)=>{const q=bb(a),r=bb(b);return(r[1]-r[0])-(q[1]-q[0])}),OUT=[OC[0]],HOLE=[OC[1]],HB_=bb(OC[1]),HX=(HB_[0]+HB_[1])/2-GL.O.a[1]/2,HY=(HB_[2]+HB_[3])/2+.5,HR=(HB_[1]-HB_[0])/2;
// le O girano di mezzo giro a ogni mezzo battito
const spin=t=>hs(t)*Math.PI;
const bgO=(t,bg,s=0)=>{fill(bg);c.fillStyle=DK[bg];const k=hs(t)+s*7;gl('O',CX+620*cos(k*1.25),CY+230*sin(k*1.9),1180,k*.5)};
// entrate: le lettere rotolano sulla riga, sbocciano da un punto, salgono o scendono girando
const EN=['rotola','sboccia','sale','torna'];
function put(t,q,en,col,o={}){const d=t-q.t+.06;if(d<=0)return;const l=q.l,n=l.length;c.fillStyle=col;for(const g of l){const j=en==='torna'?n-1-g.i:g.i,k=xo(d,j*.012,.2),r=1-k;let x=g.x,y=g.y,h=g.h,a=0;
  if(k<=0)continue;if(en==='rotola'){x+=r*900;a=r*7;h*=.5+.5*k}else if(en==='torna'){x-=r*900;a=-r*7;h*=.5+.5*k}else if(en==='sboccia'){h*=k;a=r*3}else{y+=r*420;a=r*(g.i&1?2:-2);h*=.3+.7*k}
  if(o.fx){const m=o.fx(d,g,l)||{};x+=m.x||0;y+=m.y||0;a+=m.a||0}
  if(g.ch==='O')a+=spin(t);else y-=g.h*.035*Math.exp(-hp(t)*5)*((g.i+hk(t))&1?1:-1)*cl(d*3-.6);
  gl(g.ch,x,y,h,a)}}
const flash=(t,t0)=>{const u=(t-t0+.05)/.15;if(u>0&&u<1){c.globalAlpha=u<.3?1:1-(u-.3)/.7;fill(N);c.globalAlpha=1}};
const S=[];const add=(t,tr,o)=>S.push({t,tr,...o});
const findO=(L,w)=>{const q=L.find(q=>q.s===w),g=q.l.find(g=>g.ch==='O');return t=>({x:g.x,y:g.y,h:g.h,a:spin(t)})};
function frase(t0,tr,bg,fg,ac,txt,o={}){const L=lay(parse(txt),80,70,1760,940,o.mx||520);add(t0,tr,{bg,o:o.O&&findO(L,o.O),d:t=>{bgO(t,bg,S.length+t0);const n=L.filter(q=>t>=q.t-.06).length-1;L.forEach((q,i)=>put(t,q,EN[(i+(o.k||0))%4],i===n?ac:fg,{fx:o.fx&&o.fx[q.s]}));if(o.fl)flash(t,o.fl)}})}
// una parola gigante alla volta: la nuova spinge via la vecchia rotolando
function una(t0,tr,bg,fg,ac,txt,o={}){const q=parse(txt).flat().map(w=>({s:w[0],t:w[1],l:lay([[w]],70,70,1780,940,620)[0].l}));const last=q[q.length-1];add(t0,tr,{bg,o:o.O&&findO([last],o.O),d:t=>{bgO(t,bg,t0);q.forEach((w,i)=>{const d=t-w.t+.07;if(d<=0)return;const nx=q[i+1],e=xo(d,0,.2),u=nx?xo(t-nx.t+.07,0,.2):0;if(u>=1)return;const sg=i&1?1:-1,sg2=i&1?-1:1;c.save();c.translate(sg*(1-e)*2100-sg2*u*2100,0);c.fillStyle=i&1?ac:fg;for(const g of w.l)gl(g.ch,g.x,g.y-(g.ch==='O'?0:g.h*.05*Math.exp(-hp(t)*5)*((g.i+hk(t))&1?1:-1)),g.h,(1-e)*sg*5-u*sg2*5+(g.ch==='O'?spin(t):0));c.restore()})}})}
// il piano: la parola si ripete all'infinito e la camera si allontana a colpi
function piano(t0,tr,bg,cols,w,steps,o={}){const h=1640/nat(w,1),L=word(w,CX-820,CY-h/2,1640,h);L.forEach(g=>g.ch=w[g.i]);const px=1640+h*.6,py=h*1.22,g0=L.find(g=>g.ch==='O');const Z=t=>{let z=steps[0][1];for(const[a,b]of steps)z=lerp(z,b,xo(t,a-.06,.26));return z};
  add(t0,tr,{bg,o:g0&&(t=>{const z=Z(t);return{x:CX+(g0.x-CX)*z,y:CY+(g0.y-CY)*z,h:g0.h*z,a:spin(t)}}),d:t=>{fill(bg);const z=Z(t),ny=Math.ceil(H/2/(py*z))+1,nx=Math.ceil(W/2/(px*z))+1;c.save();c.translate(CX,CY);c.scale(z,z);c.translate(-CX,-CY);const on=((hk(t)%3)+3)%3-1;for(let j=-ny;j<=ny;j++){const sh=j?(hs(t)*(j&1?1:-1)*h*.5):0;c.fillStyle=j===0?cols[0]:cols[1+(((j+hk(t))%2)+2)%2];for(let i=-nx-1;i<=nx+1;i++){const X=i*px+((sh%px)+px)%px-(j?(j&1?px/2:0):0);if(Math.abs(X)>(W/2/z+px))continue;for(const g of L)gl(g.ch,g.x+X,g.y+j*py,g.h,g.ch==='O'?spin(t):0)}}c.restore()}})}
// l'alba: tre righe uguali, le O salgono di riga in riga a ogni battito
function alba(t0,tr,bg,fg,ac,w='MORNING'){const h=Math.min(1700/nat(w,1),262),wd=nat(w,1)*h,L=word(w,CX-wd/2,0,wd,h);L.forEach(g=>g.ch=w[g.i]);const py=330,y0=CY-py,g0=L.find(g=>g.ch==='O');add(t0,tr,{bg,o:t=>({x:g0.x,y:CY,h:g0.h,a:spin(t)}),d:t=>{bgO(t,bg,t0);for(let j=0;j<3;j++){L.forEach(g=>{if(g.ch==='O')return;c.fillStyle=(((j+hk(t))%3)+3)%3===0?ac:fg;const k=xo(t,t0+.02+j*.05,.3);gl(g.ch,g.x,y0+j*py+(1-k)*300,g.h)})}c.fillStyle=ac;const s=hs(t)%1;for(let j=-1;j<5;j++)gl('O',g0.x,y0+(j-s+(hp(t)>=0?1:0)-0)*py-0,g0.h,spin(t))}})}
// le colonne: ogni lettera nella sua striscia, le strisce scorrono e si riallineano
function colonne(t0,tr,cols,w='MORNING'){const n=w.length,cw=W/n,h=Math.min(250,cw*.76),py=360;add(t0,tr,{bg:cols[0][0],o:t=>({x:(w.indexOf('O')+.5)*cw,y:CY,h,a:0}),d:t=>{const k=hk(t),s=xo(hp(t),0,.55);for(let i=0;i<n;i++){const[b,f]=cols[(((i+k)%cols.length)+cols.length)%cols.length],[b0]=cols[(((i+k-1)%cols.length)+cols.length)%cols.length];c.fillStyle=b0;c.fillRect(i*cw-.5,0,cw+1,H);c.fillStyle=b;const up=(i+k)&1;up?c.fillRect(i*cw-.5,H*(1-s),cw+1,H*s+1):c.fillRect(i*cw-.5,0,cw+1,H*s);c.save();c.beginPath();c.rect(i*cw,0,cw,H);c.clip();c.fillStyle=f;const sh=(1-s)*py*(up?1:-1);for(let j=-2;j<=2;j++)gl(w[i],(i+.5)*cw,CY+j*py+sh,h);c.restore()}}})}
// ---------- le scene
{const q=lay([[['100.000',-9]]],70,70,1780,940)[0];const zs=q.l.filter(g=>g.ch==='0');
add(0,'',{bg:K,d:t=>{bgO(t,K,0);for(const g of q.l){const z=g.ch==='0',k=z?zs.indexOf(g):0;c.fillStyle=z?P:N;gl(g.ch,g.x,g.y-(z?Math.sin(Math.PI*cl((t-.02-k*.05)/.3))*120:0),g.h,z?TAU*io(t,.02+k*.05,.34):0)}}})}
{const q=lay([[['GIRI',.62]]],70,70,1780,940,640)[0];add(.46,'R',{bg:V,d:t=>{bgO(t,V,3);c.fillStyle=N;const e=xo(t,.56,.5);c.save();c.translate(CX,CY);c.scale(.55+.45*e,.55+.45*e);c.rotate(-TAU*(1-e));c.translate(-CX,-CY);for(const g of q.l)gl(g.ch,g.x,g.y,g.h,TAU*(1-xo(t,.6+g.i*.03,.34)));c.restore()}})}
frase(.88,'G',P,K,V,'E@.98 NON@1.08 È@1.2/MICA@1.36/SOLO@1.66 QUESTO@2',{O:'QUESTO',k:1});
piano(2.84,'B',K,[P,N,V],'YO',[[0,.94],[3.48,.56],[3.83,.36],[4.17,.24]]);
frase(4.4,'R',A,K,V,'PERÒ@4.64 NON@5.16/VUOI@5.36/DIRLE@5.56',{k:2});
// SO-O-O-O-LDI: la parola si allunga con la voce, poi le O si fondono in una
{const st=[[6.36,'SO',1],[6.89,'SOO',2],[7.54,'SOOO',3],[8.25,'SOOOO',4],[8.92,'SOOOOLDI',4],[9.3,'SOLDI',1]],ids=['S','O1','O2','O3','O4','L','D','I'];
const pos=st.map(([,s],k)=>{const w=s.length,h=Math.min(1740/nat(s,1),470),l=word(s,CX-nat(s,1)*h/2,690-h/2,nat(s,1)*h,h),m={};let o=0;[...s].forEach((ch,i)=>{const id=ch==='O'?'O'+(++o):ch;m[id]={x:l[i].x,h}});if(k===5)for(const i of[2,3,4])m['O'+i]=m.O1;for(const id of ids)if(!m[id])m[id]={x:id[0]==='O'?m['O'+o].x:W+300,h:id[0]==='O'?0:h,no:1};return m});
const head=lay([[['NON',5.93],['HO',6.1]]],80,90,1760,300,270);const P2=(t,id)=>{let x=pos[0][id].x,h=pos[0][id].h;for(let k=1;k<6;k++){const u=xo(t,st[k][0]-.06,.22);x=lerp(x,pos[k][id].x,u);h=lerp(h,pos[k][id].h,u)}return{x,h}};
add(5.74,'C',{bg:V,o:t=>({...P2(t,'O1'),y:690,a:spin(t)}),d:t=>{bgO(t,V,5);head.forEach((q,i)=>put(t,q,EN[i+1],N));const k=xo(t,6.3,.2);if(t>6.3)for(const id of ids.slice().reverse()){const p=P2(t,id);c.fillStyle=id[0]==='O'?P:N;gl(id[0],p.x+(1-k)*1200,690,p.h*(.4+.6*k),(1-k)*6+(id[0]==='O'?spin(t):0))}flash(t,8.92)}})}
// ritornelli: dalla notte alla mattina
frase(9.7,'B',K,N,P,'SARÀ@10.03 UN@10.32/BEAUTIFUL@10.44/MORNING@10.96',{O:'MORNING',k:0});
alba(11.5,'B',V,N,P);
frase(12.5,'R',P,K,V,'SARÀ@12.74 UN@13.02/BEAUTIFUL@13.2/MORNING@13.72',{O:'MORNING',k:2});
piano(14.2,'B',N,[K,V,P],'MORNING',[[0,1],[14.5,.74],[14.83,.57],[15.17,.44]]);
una(15.24,'G',K,N,P,'SARÀ@15.46 UN@15.76 BEAUTIFUL@15.9 MORNING@16.4',{O:'MORNING'});
colonne(16.92,'B',[[V,N],[K,P],[A,K],[K,N]]);
frase(18.02,'R',A,K,V,'YEAH@18.23/YEAH@18.68/YEAH@19.31',{k:1,fl:18.23});
piano(19.78,'C',K,[N,P,V],'YEAH',[[0,1],[20,.6],[20.34,.46],[20.68,.36]]);
frase(20.82,'R',V,N,P,'SARÀ@21.01 UN@21.37/BEAUTIFUL@21.48/MORNING@22.04',{O:'MORNING',k:3});
alba(22.56,'B',A,K,V);
una(23.56,'G',P,K,V,'SARÀ@23.79 UN@24.1 BEAUTIFUL@24.29 MORNING@24.75',{O:'MORNING'});
colonne(25.28,'B',[[P,K],[N,V],[A,K],[N,K]]);
frase(26.34,'R',N,K,V,'SARÀ@26.53 UN@26.92/BEAUTIFUL@27.04/MORNING@27.5',{O:'MORNING',k:1,fl:27.5});
piano(28.1,'B',P,[K,N,V],'MORNING',[[0,1],[28.25,.8],[28.6,.64],[28.94,.52],[29.28,.42]]);
alba(29.56,'C',A,K,V);
for(let i=1;i<S.length;i++)if(S[i].t<=S[i-1].t)throw Error('ordine '+S[i].t);
// ---------- passaggi: dentro il buco della O, la O che rotola, la O che cresce, una griglia di O
const TA=mkc(W,H),TB=mkc(W,H),into=(o,f,t)=>{const sv=c;c=o.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;f(t);c=sv;return o};
const TD={B:.36,R:.3,C:.28,G:.3};
function buco(u,da,ta,db,tb,o){into(TB,db,tb);const e=u*u*(2.2-1.2*u),z=Math.exp(e*Math.log(1120/(HR*o.h))),m=io(u,0,.8),ca=cos(o.a),sa=sin(o.a),X=o.x+(HX*ca-HY*sa)*o.h,Y=o.y+(HX*sa+HY*ca)*o.h,ox=lerp(X,CX,m),oy=lerp(Y,CY,m);
  c.save();c.translate(ox,oy);c.scale(z,z);c.translate(-X,-Y);da(ta);c.restore();
  c.save();c.save();c.translate(ox,oy);c.scale(z,z);c.translate(-X,-Y);c.translate(o.x,o.y);c.rotate(o.a);c.scale(o.h,o.h);c.beginPath();gp('O',HOLE);c.restore();c.clip();const s=lerp(.3,1,io(u,.1,.9));c.translate(lerp(ox,CX,u),lerp(oy,CY,u));c.scale(s,s);c.translate(-CX,-CY);const q=.5*(1/s-1);c.fillStyle=TBbg;c.fillRect(-4*W,-4*H,9*W,9*H);c.drawImage(TB,0,0);c.restore()}
let TBbg=K;
function pass(ty,u,a,b,t,k){TBbg=b.bg;const e=io(u,0,1);if(ty==='B')return buco(u,a.d,t,b.d,t,a.o(t));into(TA,a.d,t);into(TB,b.d,t);c.drawImage(TA,0,0);
  if(ty==='R'){const dir=k%2?1:-1,x=dir>0?lerp(-800,W+800,e):lerp(W+800,-800,e);c.save();c.beginPath();dir>0?c.rect(-9,0,x+9,H):c.rect(x,0,W-x+9,H);c.clip();c.drawImage(TB,0,0);c.restore();c.fillStyle=a.bg===N||b.bg===N?V:N;gl('O',x,CY,1500,(x-CX)/750)}
  else{c.save();c.beginPath();if(ty==='C'){const o=a.o?a.o(t):{x:CX,y:CY};c.arc(lerp(o.x,CX,e),lerp(o.y,CY,e),Math.max(1,1180*Math.pow(u,1.7)),0,7)}else for(let i=0;i<8;i++)for(let j=0;j<5;j++){const r=180*xo(u,(i+j)*.045,.5);if(r>0){const x=120+i*240,y=60+j*240;c.moveTo(x+r,y);c.arc(x,y,r,0,7)}}c.clip();c.drawImage(TB,0,0);c.restore()}}
const END=DUR-.42;
function draw(t){if(t>=END){const s=S[S.length-1];TBbg=K;return buco(cl((t-END)/.405),s.d,t,S[0].d,0,s.o(t))}
  let k=S.length-1;while(k&&S[k].t>t)k--;const s=S[k],u=(t-s.t)/(TD[s.tr]||1);if(!k||u>=1)return s.d(t);pass(s.tr,u,S[k-1],s,t,k)}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
