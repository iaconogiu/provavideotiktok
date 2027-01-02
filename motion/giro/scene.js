const hit=t=>Math.exp(-bp(t)*4.5)*Math.min(1,bp(t)*10);
const TC={[N]:[K,A],[K]:[N,P],[V]:[N,A],[A]:[K,N],[P]:[K,N]},DK={[N]:'#E2DACC',[K]:'#242226',[V]:'#54392F',[A]:'#B47173',[P]:'#749A8F'};
const beat=k=>PH+k*BEAT,mkc=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
// ---------- parole
function lay(rows,x0=90,y0=75,ww=1740,hh=930,mx=560){const G=.2,ac=r=>r.some(q=>/[ÀÈÉÌÒÙ]/.test(q[0]))?.28:0;let hs=rows.map(r=>Math.min(ww/nat(r.map(q=>q[0]).join(' '),1),mx));const f=()=>hs.reduce((a,v,i)=>a+v*(1+G+(i?ac(rows[i]):ac(rows[i]))),0)-hs[hs.length-1]*G;for(let i=0;i<80&&f()>hh;i++){const m=Math.max(...hs);hs=hs.map(v=>v>m*.97?v*.96:v)}let y=y0+(hh-f())/2;return rows.map((r,j)=>{const h=hs[j],W1=nat(r.map(q=>q[0]).join(' '),1)*h;y+=ac(r)*h;let x=x0+(ww-W1)/2;const o=r.map(q=>{const wd=nat(q[0],1)*h,A=/[ÀÈÉÌÒÙ]/.test(q[0])?h*.25:0,l=word(q[0],x,y-A,wd,h+A,{mn:.9,mx:1.1});x+=wd+SPC*h;return{s:q[0],t:q[1],l,en:q[2]}});y+=h*(1+G);return o}).flat()}
const letters=(l,col,fn)=>{c.fillStyle=col;for(const g of l){tr(g,fn);c.fill()}};
const W1=(s,h,x=0,y=0)=>{const a=/[ÀÈÉÌÒÙ]/.test(s)?h*.25:0;return word(s,x,y-a,nat(s,1)*h,h+a,{mn:.9,mx:1.1})};
const clip=(x,y,w,h,f)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();f();c.restore()};
// entrate, tutte rotazioni: gira (ogni lettera ruota su di sé) · leva (la parola cala come una leva) · lancetta (scoperta a ventaglio) · slam
const EN=['gira','leva','lancetta'];
function put(t,l,t0,col,en,now=1,fx){t0-=.06;if(t<=t0)return;const h=l.h,n=l.length,mx=(l.x0+l.x1)/2,K1=xo(t,t0,.19),b=now&&t>t0+.25?hit(t):0;c.save();
  if(en==='leva'){c.translate(l.x0,l.cy+h/2);c.rotate((1-K1)*-.9);c.translate(-l.x0,-l.cy-h/2)}
  else if(en==='lancetta'&&K1<1){const R=(l.x1-l.x0)+h*2;c.beginPath();c.moveTo(l.x0-h*.1,l.cy+h);c.arc(l.x0-h*.1,l.cy+h,R,-Math.PI/2,-Math.PI/2+K1*Math.PI/2);c.closePath();c.clip()}
  else if(en==='slam'){const z=1+.7*(1-K1);c.translate(mx,l.cy);c.rotate((1-K1)*.12);c.scale(z,z);c.translate(-mx,-l.cy)}
  else if(en==='palla'){const o=(1-xo(t,t0,.16))*2200;c.translate(o,0);c.transform(1,0,-o*.0004,1,o*.0004*l.cy,0)}
  for(const g of l){const k=en==='gira'?xo(t,t0+g.i/n*.07,.17):1;if(k<=.01)continue;c.save();let a=(en==='gira'?(1-k)*-2.2:0)+b*.05*(g.i&1?1:-1),z=k,dx=0,dy=0;const m=fx&&fx(t-t0,g,l);if(m){a+=m.a||0;dx=m.x||0;dy=m.y||0}
    c.translate(g.x+dx,g.y+dy);c.rotate(a);c.scale(z,z);c.translate(-g.x,-g.y);tr(g);if(m&&m.out){c.lineWidth=7;c.lineJoin='round';c.strokeStyle=m.out;c.stroke()}else{c.fillStyle=m&&m.col||col;c.fill()}c.restore()}c.restore()}
// ---------- solchi: la frase scritta in cerchio, tono su tono, che gira dietro
function ring(s,r,h,n0,f){const u=nat(s,1)*h+h*.7,n=Math.max(1,n0||Math.floor(TAU*r/u+.3)),sg=TAU/n/u,l=W1(s,h,-nat(s,1)*h/2,-h/2);for(let i=0;i<n;i++)for(const g of l){const a=i/n*TAU+g.x*sg;c.save();c.rotate(a);c.translate(0,-r);c.translate(-g.x,-g.y);tr(g);f(i);c.restore()}}
const GR=new Map();function disk(s,col,key,h,rs){if(GR.has(key)){const v=GR.get(key);GR.delete(key);GR.set(key,v);return v}const o=mkc(1160,1160),sv=c;c=o.getContext('2d');c.translate(580,580);c.scale(.5,.5);c.fillStyle=col;for(const r of rs)ring(s,r,h,0,()=>c.fill());c=sv;GR.set(key,o);if(GR.size>10)GR.delete(GR.keys().next().value);return o}
const OMG=TAU*4/DUR;
function grooves(t,s,bg){const d=[0,1].map(j=>disk(s,DK[bg],'g'+s+bg+j,165,[j?330:90,j?810:570,1050+j*200].slice(0,j?2:3)));d.forEach((o,j)=>{c.save();c.translate(CX,CY);c.rotate((j?-1:1)*OMG*t);c.scale(2,2);c.drawImage(o,-580,-580);c.restore()})}
// ---------- modi
const parse=s=>s.split('/').map(r=>r.trim().split(/\s+/).map(w=>{const[a,b,e]=w.split('@');return[a,+b,e]}));
function P_(rows,o){const L=lay(rows,90,75,1740,930,o.mx||520);return(t,bg)=>{const now=L.filter(q=>t>=q.t-.06).length-1,last=L[L.length-1].t,sw=t>last+.45?bi(t*1+BEAT/2)&1:0;L.forEach((q,i)=>put(t,q.l,q.t,TC[bg][(i===now?1:0)^sw],q.en??EN[(i+(o.k||0))%3],i===now||sw,o.fx&&o.fx[q.s]&&((d,g,l)=>o.fx[q.s](d,g,l,t))))}}
// W: le parole stanno su una ruota enorme; a ogni parola la ruota scatta
function W_(rows,o){const ws=rows.flat(),h=Math.min(o.h||430,1560/Math.max(...ws.map(w=>nat(w[0],1)))),R=1750,gap=h*.55;let p=0;const q=ws.map(([s,t0])=>{const w=nat(s,1)*h,a=(p+w/2)/R;p+=w+gap;return{s,t:t0,a,l:W1(s,h,-w/2,-h/2)}});return(t,bg)=>{let A=q[0].a-.9*(1-xo(t,q[0].t-.1,.24));for(let i=1;i<q.length;i++)A=lerp(A,q[i].a,xo(t,q[i].t-.09,.2));const now=q.filter(x=>t>=x.t-.06).length-1;q.forEach((x,i)=>{const a=x.a-A;if(Math.abs(a)>1.1||i>now+1)return;c.save();c.translate(CX,CY+R);c.rotate(a);c.translate(0,-R);const b=i===now&&t>x.t+.25?hit(t):0;for(const g of x.l){const m=o.fx&&o.fx[x.s]&&o.fx[x.s](t-x.t,g,x.l,t);c.save();c.translate(g.x,g.y);c.rotate(b*.05*(g.i&1?1:-1));c.translate(-g.x,-g.y);tr(g);if(m&&m.out){c.lineWidth=11;c.strokeStyle=m.out;c.stroke()}else{c.fillStyle=i===now?TC[bg][1]:i<now?TC[bg][0]:DK[bg];c.fill()}c.restore()}c.restore()})}}
// G: una parola gigante alla volta, la nuova scaccia la vecchia girando attorno a un perno sotto lo schermo
function G_(rows,o){const q=rows.flat().map(w=>({t:w[1],l:lay([[w]],90,75,1740,930,640)[0].l}));return(t,bg)=>q.forEach((x,i)=>{const kin=xo(t,x.t-.08,.2),nx=q[i+1],ko=nx?xo(t,nx.t-.08,.2):0;if(kin<=0||ko>=1)return;rot(CX,CY+1500,(1-kin)*-1.1+ko*1.1,()=>letters(x.l,TC[bg][i&1],0))})}
// D: il disco. Solchi pieni di testo che girano, al centro la parola cantata
function D_(rows,o){const q=rows.flat().map(w=>{const s=w[0],h=Math.min(260,640/nat(s,1));return{t:w[1],l:W1(s,h,-nat(s,1)*h/2,-h/2)}}),s=o.ring;return(t,bg)=>{const col=TC[bg],C2=bg===A?V:A;[[1180,bg===K?V:K,N,970],[850,C2,C2===A?K:N,720],[620,bg===N?P:N,K,500]].forEach(([r,f,tx,tr_],j)=>{disc(CX,CY,r,f);const im=disk(s,tx,'d'+s+bg+j,j===0?185:j===1?165:155,[tr_]);c.save();c.translate(CX,CY);c.rotate((j&1?-1:1)*(OMG*(4-j)*t+stp(t,7)*.0));c.scale(2,2);c.drawImage(im,-580,-580);c.restore()});disc(CX,CY,392,bg===K?A:bg);const bc=bg===K?A:bg;q.forEach((x,i)=>{const nx=q[i+1],k=xo(t,x.t-.07,.2),ko=nx?xo(t,nx.t-.07,.14):0;if(k<=0||ko>=1)return;c.save();c.translate(CX,CY);c.rotate((1-k)*-2.4+ko*1.5);const z=k*(1-ko)*(1+hit(t)*.06);c.scale(z,z);letters(x.l,TC[bc][i===q.length-1?1:0]);c.restore()})}}
const MODE={P:P_,W:W_,G:G_,D:D_};
const flash=(t,t0)=>{const u=(t-t0+.05)/.15;if(u>0&&u<1){c.globalAlpha=u<.3?1:1-(u-.3)/.7;fill(N);c.globalAlpha=1}};
const S=[];const sc=(t,bg,m,txt,o={})=>{const rows=parse(txt),f=MODE[m](rows,o),g=o.g||rows.flat().map(w=>w[0]).sort((a,b)=>b.length-a.length)[0];S.push({t,bg,m,d:t=>{if(m!=='D')grooves(t,g,bg);f(t,bg);if(o.fl)flash(t,o.fl);if(o.post)o.post(t)}})};
// piccoli gesti delle lettere
const vuota=col=>(d)=>d>.24?{out:col}:0,trema=d=>d>.15&&d<.75?{a:.09*sin(d*70)*(1-d/.75),x:5*sin(d*90)}:0,
 onda=(d,g,l)=>({a:.16*sin(d*9+g.i*1.3)*cl(d*5),y:l.h*.07*sin(d*9+g.i*1.3)*cl(d*5)}),giro=(d,g,l,t)=>({a:TAU*io(t,beat(28)+g.i*.045,.42)}),
 rotta=(d,g)=>g.i===4?{a:.42*cl((d-.16)*9),y:26*cl((d-.16)*9)}:0,matta=(d,g)=>({a:(hash(g.i*7+Math.floor(d/.13))-.5)*.5*cl((d-.15)*9)}),
 coltello=(d,g,l)=>0;
const CASH="FANNO CASH";
sc(0,V,'D','FANNO@.36 CASH@.62',{ring:CASH});
sc(.82,N,'P','SOLO@.93 BOTH@1.17 O@1.32/BITCH@1.9@slam');
sc(1.98,P,'P','DENTRO@2.08 I@2.2/CLUB@2.37',{k:1});
sc(2.56,K,'G','GRR-POH@2.67 TIMON@2.84');
sc(3.06,A,'W','CON@3.17 SU@3.32 BOTH@3.5 SU@3.73 UNA@3.9 BEAT@4.07');
sc(4.17,V,'D','FANNO@4.27 CASH@4.47',{ring:CASH});
sc(5.12,N,'P','SOLO@5.23 BOTH@5.5/O@5.8 BITCH@6.0',{k:2});
sc(6.1,K,'P','DENTRO@6.2 I@6.4/CLUB@6.6@slam');
sc(7.15,P,'P','SONO@7.27 A@7.45/NORD@7.67',{k:1});
sc(7.8,N,'P','CON@7.9 LA@8.07/NEBBIA@8.23',{k:2,fx:{NEBBIA:onda}});
sc(8.4,A,'P','FANCULO@8.5@slam');
sc(9.06,V,'P','PER@9.17 QUESTO@9.4/ARRIVIAMO@9.57',{k:1});
sc(9.86,K,'W','CHE@9.96 NON@10.1 CI@10.25 HO@10.38 VISTO@10.52 NESSUNO@10.7',{h:340,fx:{NESSUNO:vuota(N)}});
sc(11.2,P,'P',"STANNO@11.3 IN@11.52 UN@11.68/O'BLOCK@11.86");
sc(11.98,N,'P','SONO@12.07/BLOCCATI@12.28/LÌ@12.7 DENTRO@12.92',{k:2,fx:{BLOCCATI:trema}});
sc(13.36,A,'W','FIERO@13.47 DELLA@13.68 GANG@13.88');
sc(14.0,V,'P','SONO@14.1 TUTTI@14.37 IN@14.54/MOVIMENTO@14.72',{fx:{MOVIMENTO:giro}});
sc(15.33,K,'P','22@15.44@slam',{mx:860});
sc(15.77,N,'P','SPERANZA@15.88/NON@16.2 È@16.37/SOLO@16.53 UNO@16.68',{k:1});
sc(16.82,P,'P','STIPENDIO@16.92',{k:0});
sc(17.7,V,'P',"C'HO@17.8 C'HO@17.95/FAME@18.1@slam/DAVVERO@18.3");
sc(18.93,A,'D','EH@19.04',{ring:"C'HO FAME"});
sc(19.98,K,'W','GIRAVO@20.1 PER@20.5 TUTTA@20.92 LA@21.38 ZONA@21.57');
sc(21.77,N,'P','CON@21.88 DUE@22.1/CAZZO@22.27@slam/DI@22.56 EURO@22.78',{fl:22.27});
sc(23.34,P,'D','EURO@23.45',{ring:'DUE CAZZO DI EURO'});
sc(24.16,V,'P','A@24.27 FARE@24.42/DA@24.67 MADRE@24.82',{k:1});
sc(24.92,N,'P','IN@25.02 QUESTA@25.13/MERDA@25.34@slam',{fl:25.34});
sc(25.48,K,'P','NON@25.58/FUNZIONA@25.78',{k:2,fx:{FUNZIONA:rotta}});
sc(25.96,A,'P','MANDA@26.05 I@26.22/RAGAZZI@26.4');
sc(26.57,P,'P','ALLA@26.67/NEURO@26.87',{k:1,fx:{NEURO:matta}});
sc(27.23,N,'P','MI@27.33/VESTIVO@27.48/DA-@27.78',{k:1});
sc(28.18,K,'W',"MO@28.28 DEVI@28.47 DA'@28.68 RISPETTO@28.86");
sc(29.07,V,'P',"CHE@29.16 C'HO@29.32/QUATTRO@29.5/ZONE@29.75 DIETRO@30.0");
sc(30.34,P,'P','MI@30.45 HAI@30.6/TOLTO@30.76/LA@30.95 MANO@31.14',{k:2});
sc(31.27,N,'P','COSÌ@31.37 VEDI@31.57/IL@31.8 LOGO@31.93',{k:1});
sc(32.05,A,'W','TENERE@32.14 IL@32.42 MANICO@32.6 DEL@32.82');
sc(32.9,K,'P','COLTELLO@33.0/CON@33.22 CUI@33.42',{k:0});
sc(33.5,V,'P','UCCIDEREMO@33.62@slam',{fl:33.62});
sc(34.33,N,'P','NON@34.43 HO@34.62/DETTO@34.77 CHE@34.97');
sc(35.06,P,'P','SAREBBE@35.16/STATO@35.44 BELLO@35.67',{k:1});
sc(35.87,K,'P','G@35.98 DOVEVO@36.12',{k:1});
sc(36.43,A,'W','CON@36.53 SU@36.7 BOTH@36.88 SU@37.07 UNA@37.22 BEAT@37.43');
sc(37.56,V,'D','FANNO@37.66 CASH@37.94',{ring:CASH});
sc(38.42,N,'P','SOLO@38.53 BOTH@38.8/O@39.08 BITCH@39.33');
sc(39.45,K,'P',"IN@39.56 'STI@39.75/CLUB@39.97@slam");
sc(40.56,P,'P','SONO@40.67 A@40.87/NORD@41.05',{k:2});
sc(41.1,N,'P','CON@41.2 I@41.38/TRIP@41.57',{k:1,fx:{TRIP:onda}});
sc(41.68,K,'P','CON@41.78 I@41.96/FLASH@42.18@slam',{fl:42.18});
sc(42.6,A,'P',"ERA@42.7 AGO'@42.95/STAVO@43.3 LÌ@43.55");
sc(43.7,V,'P',"CON@43.8 I@43.97/FRA'@44.15",{k:1});
sc(44.7,P,'W','CON@44.8 SU@45.0 BOTH@45.17 SU@45.4 UNA@45.55 BEAT@45.74');
sc(45.87,N,'D','FANNO@45.97 CASH@46.2',{ring:CASH});
sc(46.73,K,'G','SOLO@46.83 BOTH@47.1 O@47.4 BITCH@47.75');
sc(47.87,A,'P',"IN@47.97 'STI@48.15/CLUB@48.35",{k:2});
sc(48.9,V,'W','SONO@49.0 A@49.22 NORD@49.4');
sc(49.49,P,'P','CON@49.59 I@49.75/TRIP@49.92',{fx:{TRIP:onda}});
sc(50.04,K,'P','CON@50.14 I@50.28/FLASH@50.46@slam',{k:1,fl:50.46});
sc(50.95,N,'P',"ERA@51.05 AGO'@51.25/STAVO@51.6 LÌ@51.88",{k:2});
sc(52.05,A,'P',"CON@52.15 I@52.3/FRA'@52.48");
sc(52.69,K,'W','DALLE@52.8 CASE@53.04 SENZA@53.25 PADRE@53.5',{fx:{PADRE:vuota(N)}});
sc(53.66,P,'P',"C'HA@53.76 UNA@53.93/CERA@54.1/BELLISSIMA@54.3",{k:1});
sc(54.86,V,'P','NON@54.96 HA@55.15/FATTO@55.28/CULTURA@55.48');
sc(55.68,N,'P','IN@55.78 UNA@55.92 GITA@56.1/TURISTICA@56.33',{k:2});
sc(56.98,A,'P',"FRA'@57.08 SENZA@57.24/DIPLOMA@57.52",{k:1,fx:{DIPLOMA:(d,g,l,t)=>0}});
sc(57.76,K,'P','SI@57.86 INTENDE@58.03/DI@58.25/BALISTICA@58.45@palla');
sc(58.95,P,'W','NON@59.05 HO@59.22 TROVATO@59.4 IL@59.62');
sc(59.71,A,'P','GLITCH@59.81@slam',{fx:{GLITCH:matta}});
// il coltello taglia la parola in diagonale
{const k=S.findIndex(s=>s.t===32.9),s=S[k],o=s.d;s.d=t=>{const q=xo(t,33.2,.2);if(q<=0)return o(t);grooves(t,'COLTELLO',K);const L=S.L36||(S.L36=lay(parse('COLTELLO@33.0/CON@33.22 CUI@33.42'),90,75,1740,930,520)),l=L[0].l,y0=l.cy+l.h*.3,y1=l.cy-l.h*.3;for(const u of[0,1]){c.save();c.beginPath();c.moveTo(-W,lerp(y0,y1,-.5));c.lineTo(2*W,lerp(y0,y1,1.5));c.lineTo(2*W,u?CY+W:-W);c.lineTo(-W,u?CY+W:-W);c.closePath();const d=(u?-1:1)*48*q;c.translate(d,-d*.06*0);c.clip();letters(l,u?P:N);c.restore()}put(t,L[1].l,33.22,t<33.36?P:N,'leva');put(t,L[2].l,33.42,P,'gira')}}
for(let i=1;i<S.length;i++){if(S[i].bg===S[i-1].bg)throw Error('fondo ripetuto '+S[i].t);if(S[i].t<=S[i-1].t)throw Error('ordine')}
// ---------- cambi di scena: tutti rotazioni
const TA=mkc(W,H),TB=mkc(W,H),into=(o,k,t)=>{const sv=c;c=o.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;fill(S[k].bg);S[k].d(t);c=sv;return o};
const turn=(im,a,bg,x=CX,y=CY,z=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);c.translate(-x,-y);if(bg){c.fillStyle=bg;c.fillRect(-2*W,-2*H,5*W,5*H)}c.drawImage(im,0,0);c.restore()};
const TRS=['anelli','lancetta','perno','elica','iride','ruota'];
function pass(ty,q,A_,B_){const ba=S[A_].bg,bb=S[B_].bg;
  if(ty==='anelli'){const n=7,w=1110/n;for(let i=n-1;i>=0;i--){const u=io(cl(q*1.6-(i/n)*.6),0,1),sg=i&1?1:-1;c.save();c.beginPath();c.arc(CX,CY,(i+1)*w,0,TAU);c.clip();if(u<.5)turn(TA,sg*u*1.7,ba);else turn(TB,-sg*(1-u)*1.7,bb);c.restore()}}
  else if(ty==='lancetta'||ty==='elica'){const n=ty==='elica'?6:1,e=io(q,0,1);c.drawImage(TA,0,0);if(e>0){c.save();c.beginPath();for(let i=0;i<n;i++){const a=-Math.PI/2+i*TAU/n+(n>1?e*.9:0);c.moveTo(CX,CY);c.arc(CX,CY,1300,a,a+e*TAU/n+(e>=1?.01:0));c.closePath()}c.clip();c.drawImage(TB,0,0);c.restore()}}
  else if(ty==='perno'){const e=q*q*(3-2*q);c.drawImage(TB,0,0);c.save();c.translate(0,H);c.rotate(-e*1.75);c.translate(0,-H);c.fillStyle=K;c.fillRect(14,14,W,H);c.drawImage(TA,0,0);c.restore()}
  else if(ty==='iride'){const e=io(q,0,1);c.drawImage(TA,0,0);c.save();c.beginPath();c.arc(CX,CY,1110*e,0,TAU);c.clip();turn(TB,(1-e)*-1.6,bb);c.restore()}
  else{const e=io(q,0,1),py=H+1100;fill(ba);c.save();c.translate(CX,py);c.rotate(e*1.25);c.translate(-CX,-py);c.drawImage(TA,0,0);c.restore();const f=(e-1)*1.25;c.save();c.translate(CX,py);c.rotate(f);c.beginPath();c.moveTo(0,0);c.arc(0,0,4000,-Math.PI/2-2.4,-Math.PI/2+.625);c.closePath();c.fillStyle=bb;c.fill();c.translate(-CX,-py);c.drawImage(TB,0,0);c.restore()}}
const TD=.25,END=DUR-TD-.02;
function draw(t){if(t>=END){into(TA,S.length-1,t);into(TB,0,t-DUR);return pass('iride',cl((t-END)/TD),S.length-1,0)}
  let k=S.length-1;while(k&&S[k].t>t)k--;const s=S[k],u=(t-s.t)/TD;if(!k||u>=1){fill(s.bg);s.d(t);return}into(TA,k-1,t);into(TB,k,t);pass(TRS[(k-1)%6],u,k-1,k)}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
