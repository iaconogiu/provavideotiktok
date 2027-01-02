const hit=(t,k=1)=>Math.exp(-bp(t)*4.5)*Math.min(1,bp(t)*10)*k;
const TC={[N]:[K,A],[K]:[N,P],[V]:[N,A],[A]:[K,N],[P]:[K,V]},DK={[N]:'#E3DCCC',[K]:'#25262C',[V]:'#374562',[A]:'#BD794B',[P]:'#99A47B'},CV={[N]:A,[K]:P,[V]:P,[A]:V,[P]:V};
const beat=k=>PH+k*BEAT;
// ---------- parole
function lay(rows,x0=90,y0=75,ww=1740,hh=930,mx=560){const G=.2,ac=r=>r.some(q=>/[ÀÈÉÌÒÙ]/.test(q[0]))?.28:0;let hs=rows.map(r=>Math.min(ww/nat(r.map(q=>q[0]).join(' '),1),mx));const f=()=>hs.reduce((a,v,i)=>a+v*(1+G+(i?ac(rows[i]):ac(rows[i]))),0)-hs[hs.length-1]*G;for(let i=0;i<80&&f()>hh;i++){const m=Math.max(...hs);hs=hs.map(v=>v>m*.97?v*.96:v)}let y=y0+(hh-f())/2;return rows.map((r,j)=>{const h=hs[j],W1=nat(r.map(q=>q[0]).join(' '),1)*h;y+=ac(r)*h;let x=x0+(ww-W1)/2;const o=r.map(q=>{const wd=nat(q[0],1)*h,A=/[ÀÈÉÌÒÙ]/.test(q[0])?h*.25:0,l=word(q[0],x,y-A,wd,h+A,{mn:.9,mx:1.1});x+=wd+SPC*h;return{s:q[0],t:q[1],l,en:q[2]}});y+=h*(1+G);return o}).flat()}
const ST={};function strip(s,h,bg,col,cap=.62,gap=.5){const k=[s,h,bg,col,cap].join();if(ST[k])return ST[k];const q=h*cap,w1=nat(s,1)*q,o=document.createElement('canvas');o.width=Math.round(w1+q*gap);o.height=Math.round(h);const sv=c;c=o.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,o.width,o.height);c.fillStyle=col;const a=/[ÀÈÉÌÒÙ]/.test(s)?q*.25:0;for(const g of word(s,q*gap/2,(h-q)/2-a,w1,q+a,{mn:.9,mx:1.1})){tr(g);c.fill()}c=sv;return ST[k]=o}
const letters=(l,col,fn)=>{c.fillStyle=col;for(const g of l){tr(g,fn);c.fill()}};
const clip=(x,y,w,h,f)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();f();c.restore()};
const EN=['half','open','flap','side'];
// half: la metà bassa si ribalta giù · open: ogni lettera si apre come una porta · flap: si apre dall'alto · side: si srotola · slam: arriva da vicino · meet: due metà si uniscono
function put(t,l,t0,col,en,now=1,fn){t0-=.06;if(t<=t0)return;const h=l.h,n=l.length,mx=(l.x0+l.x1)/2,y0=l.cy-h*.85,hh=h*1.5,u=cl((t-t0)/.2),b=now&&t>t0+.25?hit(t):0;c.save();if(b)c.translate(0,-b*h*.045);
  if(u>=1||fn&&u>=1)letters(l,col,fn);
  else if(en==='half'){const k=-cos(Math.PI*(1-Math.pow(1-u,2.2)));clip(-W,y0,4*W,l.cy-y0,()=>letters(l,col,fn));c.translate(0,l.cy);c.scale(1,k);c.translate(0,-l.cy);clip(-W,l.cy,4*W,hh,()=>letters(l,k<0?A:col,fn))}
  else if(en==='open')for(const g of l){const k=xo(t,t0+g.i/n*.08,.15);if(k<=0)continue;c.save();c.translate(g.x-g.w/2,g.y);c.transform(k,(1-k)*.5,0,1,0,0);c.translate(-g.x+g.w/2,-g.y);c.fillStyle=col;tr(g,fn);c.fill();c.restore()}
  else if(en==='flap'){const k=Math.max(.01,xo(t,t0,.2));c.translate(0,l.cy-h/2);c.transform(1,0,(1-k)*-.35,k,0,0);c.translate(0,-l.cy+h/2);letters(l,col,fn)}
  else if(en==='side'){const k=xo(t,t0,.2);letters(l,col,(X,Y)=>{const q=(X-l.x0)/h,f=Math.abs(((q*1.6)%2+2)%2-1);return[l.x0+(X-l.x0)*k,Y+(1-k)*h*.35*(f-.5)]})}
  else if(en==='meet'){const o=(1-xo(t,t0,.2))*900;clip(-W,y0-h,W+mx,hh*3,()=>{c.translate(-o,0);letters(l,col)});clip(mx,y0-h,2*W,hh*3,()=>{c.translate(o,0);letters(l,col)})}
  else{const z=1+.6*(1-xo(t,t0,.19));c.translate(mx,l.cy);c.scale(z,z);c.translate(-mx,-l.cy);letters(l,col,fn)}c.restore()}
function say(t,L,bg,o={}){const now=L.filter(q=>t>=q.t-.06).length-1;L.forEach((q,i)=>{if(!o.skip||!o.skip.includes(q.s))put(t,q.l,q.t,TC[bg][i===now?1:0],q.en??EN[(i+(o.k??0))%4],i===now)})}
// SCOPERTO: coperto da un pezzo di carta, che si ripiega via quando lo si canta
function cover(t,l,tin,t0,st,col){const a=xo(t,tin-.05,.16),q=xo(t,t0-.08,.26);if(a<=0||q>=1)return;const x=l.x0-22,w=l.x1-l.x0+44,y=l.cy-l.h/2-20,h=l.h+40;const pan=(X,Y,w,h,d,sh)=>{c.save();c.transform(1,sh*(1-q>.999?0:1),0,1,0,0);c.restore();c.beginPath();c.moveTo(X,Y);c.lineTo(X+w,Y+sh);c.lineTo(X+w,Y+h+sh);c.lineTo(X,Y+h);c.closePath();c.fillStyle=col;c.fill();if(d){c.globalAlpha=d;c.fillStyle=K;c.fill();c.globalAlpha=1}};
  if(a<1){c.save();c.translate(x,0);c.scale(a,1);c.translate(-x,0)}
  const Q=sin(Math.PI*q);
  if(st===0||st===1){const n=8,pw=w/n*(1-q),X0=st?x+w*q:x;for(let i=0;i<n;i++)pan(X0+i*pw,y+(i&1?26*Q:0),pw+.7,h,i&1?.06+.2*Q:0,i&1?-26*Q:26*Q)}
  else if(st===2)for(const g of l){const k=1-xo(t,t0-.1+g.i*.018,.2);if(k>0)pan(g.x-g.w/2-(g.i?0:22),y,(g.w+(g.i===0||g.i===l.length-1?22:1.5))*k,h,(1-k)*.3+(g.i&1)*.06,(1-k)*30)}
  else{for(const s of[-1,1])for(let i=0;i<4;i++){const pw=w/8*(1-q);pan(s<0?x+i*pw:x+w-(i+1)*pw,y,pw+.7,h,i&1?.06+.2*Q:0,0)}}
  if(a<1)c.restore()}
function disco(t,T,bg,o={}){tone(t,'SCOPERTO',bg);const L=T.L,l=L[L.length-1];say(t,L,bg,{k:o.k??0,skip:['SCOPERTO']});if(t>l.t-.1)letters(l.l,TC[bg][1]);if(!o.no)cover(t,l.l,T.tin,l.t,o.st??0,CV[bg])}
const SC=(ws,tin,ts)=>({L:lay([ws,[['SCOPERTO',ts]]]),tin});
// fondo: una parola enorme, tono su tono, che scorre dietro; pieghe del foglio appena visibili
const tone=(t,s,bg)=>{const im=strip(s,760,bg,DK[bg],.9,.35),u=im.width;for(let x=-((t*150)%u);x<W;x+=u)c.drawImage(im,Math.round(x*4)/4,160);c.fillStyle=K;c.globalAlpha=.035;for(let i=1;i<8;i+=2)c.fillRect(i*240,0,240,H);c.globalAlpha=1};
// pannelli che si aprono uno sotto l'altro, come una cartina
function stack(t,s,ts,cols){const n=ts.length,h=H/n;ts.forEach((t0,i)=>{const k=xo(t,t0-.06,.22);if(k<=0)return;const[bg,col]=cols[i%cols.length],sz=Math.min(h*.74,1740/nat(s,1)),y=i*h;c.save();c.translate(0,y);c.transform(1,0,0,k,0,0);c.translate(0,-y);c.fillStyle=bg;c.fillRect(0,y,W,h+1);const l=word(s,CX-nat(s,1)*sz/2+((i&1?1:-1)*26*sin((t-t0)*2.4)),y+h/2-sz*.5-(/[ÀÈÉÌÒÙ]/.test(s)?sz*.1:0),nat(s,1)*sz,sz+(/[ÀÈÉÌÒÙ]/.test(s)?sz*.25:0),{mn:.9,mx:1.1});letters(l,col);if(k<1){c.globalAlpha=(1-k)*.5;c.fillStyle=K;c.fillRect(0,y,W,h+1);c.globalAlpha=1}c.restore()})}
const flash=(t,t0,col=N)=>{const u=(t-t0+.05)/.15;if(u>0&&u<1){c.globalAlpha=u<.3?1:1-(u-.3)/.7;fill(col);c.globalAlpha=1}};
// ---------- scene:  [inizio, fondo, piega, disegno]
const S=[];const add=(t,bg,tr,d)=>S.push({t,bg,tr,d});
const D1=SC([['NON',.62],['HAI',.7],['ANCORA',.8]],.72,1.06);add(0,N,'',t=>disco(t,D1,N,{st:0}));
const LZ=lay([[['CHE',1.68],['QUATTRO',1.84]],[['ZERI',2.2],['SON',2.4]],[['POCHI',2.64]]]),L0=lay([[['0000',2.2]]],90,75,1740,930,900)[0].l;
add(1.5,V,'su',t=>{const k=xo(t,2.58,.24);tone(t,'0000',V);say(t,LZ,V,{skip:['POCHI']});const q=LZ[4].l;if(t<2.6)for(let i=0;i<4;i++){const g=word('0',q.x0+i*(q.x1-q.x0)/4,q.cy-q.h/2,(q.x1-q.x0)/4-20,q.h,{mn:.9,mx:1.1,al:.5}),a=xo(t,2.14+i*.05,.16);if(a>0){c.save();c.translate(0,q.cy);c.scale(1,a);c.translate(0,-q.cy);letters(g,P);c.restore()}}put(t,q,2.64,A,'half')});
const D2=SC([['NON',3.06],['HAI',3.14],['ANCORA',3.24]],3.2,3.58);add(2.92,P,'fisSx',t=>disco(t,D2,P,{st:2,k:1}));
const LL=lay([[['IL',4.18],['LIMITE',4.34]],[['CHE',4.58],['HANNO',4.76]]]),LO=lay([[['I',4.9],['TUOI',4.98]],[['OCCHI',5.24]]]);
add(4.04,K,'ang',t=>{tone(t,'LIMITE',K);if(t<4.84)return say(t,LL,K,{k:2});say(t,LO,K,{skip:['OCCHI']});const q=LO[2];// le palpebre: la parola si chiude e si riapre
  const bl=(a)=>{const u=(t-a)/.17;return u>0&&u<1?1-sin(Math.PI*u):1},k=Math.max(.05,Math.min(bl(beat(13)-.03)));c.save();c.translate(0,q.l.cy);c.scale(1,k);c.translate(0,-q.l.cy);put(t,q.l,q.t,P,'flap');c.restore()});
const D3=SC([['NON',5.56],['HAI',5.64],['ANCORA',5.74]],5.7,6.04);add(5.44,A,'giu',t=>disco(t,D3,A,{st:3,k:2}));
const LB=lay([[['COME',6.66],['FAR',6.88]],[['STAR',7.08],['BENE',7.28]]]),LT=lay([[['I',7.46]],[['TUOI',7.66]]],90,75,1740,930,560);
add(6.5,N,'dx',t=>{tone(t,'STAR BENE',N);if(t<7.4)say(t,LB,N);else if(t<beat(20)-.06)say(t,LT,N,{k:1});else stack(t,'I TUOI',[beat(20),beat(20.5),beat(21),beat(21.5)],[[V,N],[A,K],[P,K],[K,N]])});
const D4=SC([['NON',9.28],['HAI',9.64],['ANCORA',9.78]],9.4,10.08);add(9.1,V,'mappa',t=>disco(t,D4,V,{st:1,k:3}));
const LS=lay([[['COME',10.72]],[['STARE',11.0],['BENE',11.32]]]),LU=lay([[['TU',11.58,'slam']]],90,75,1740,930,860);
add(10.56,P,'fisDx',t=>{tone(t,'TU',P);if(t<11.52)return say(t,LS,P,{k:1});const g=LU[0].l,z=1+.07*(t-11.58);at(CX*(1-z),CY*(1-z),z,0,()=>put(t,g,11.58,V,'slam',1))});
const LQ=lay([[['MA',12.06],['A',12.16],['QUELLO',12.22]],[['TU',12.42]]]),LP=lay([[['CI',12.78],['PENSI',13.04]],[['POI',13.4]]]);
add(11.92,A,'su',t=>{tone(t,'CI PENSI POI',A);if(t<12.72)return say(t,LQ,A);say(t,LP,A,{k:2})});
const D5={L:lay([[['PERÒ',13.82],['SO',13.95],['CHE',14.16]],[['HAI',14.3]],[['SCOPERTO',14.44]]]),tin:13.9};add(13.66,K,'ang',t=>{disco(t,D5,K,{st:2});flash(t,14.44)});
const LR=lay([[['A',14.84]],[['SORRIDERE',15.04]]],90,60,1740,820,420),LG=lay([[['SE',15.42],['VUOI',15.54]],[['PIANGERE',15.7]]],90,170,1740,760,420);
const arc=(l,a,e=0)=>(X,Y)=>{const u=(X-(l.x0+l.x1)/2)/((l.x1-l.x0)/2);return[X,Y+a*(1-u*u)+e*u*u]};
add(14.72,P,'dx',t=>{tone(t,t<15.36?'SORRIDERE':'PIANGERE',P);if(t<15.36){say(t,LR,P,{skip:['SORRIDERE']});put(t,LR[1].l,15.04,V,'open',1,arc(LR[1].l,150*xo(t,15.1,.25)))}else{say(t,LG,P,{skip:['PIANGERE']});const l=LG[2].l,f=arc(l,0,95*xo(t,15.76,.25)),d=Math.max(0,t-15.95);put(t,l,15.7,V,'half',1,(X,Y,g)=>{const q=f(X,Y);return[q[0],q[1]+(1+sin(g.i*2.3))*d*230*(d>0)]})}});
const LX=lay([[['A',16.34],['PRENDERE',16.58]],[['IL',16.9],['SOLE',17.02]]]);add(16.18,A,'mappa',t=>{tone(t,'SOLE',A);say(t,LX,A)});
const LA=lay([[['IN',17.16]],[['ANTARTIDE',17.3]]]);add(17.1,N,'fisSx',t=>{tone(t,'ANTARTIDE',N);say(t,LA,N,{skip:['ANTARTIDE']});put(t,LA[1].l,17.3,V,'open',1,t>17.5?(X,Y,g)=>[X+5*sin(t*55+g.i*2),Y+4*cos(t*47+g.i*3)]:0)});
const LN=lay([[['APPENDERE',18.04],['I',18.54]],[['PROBLEMI',18.62]],[['AL',18.9],['CHIODO',19.04]]]);
add(17.88,V,'giu',t=>{tone(t,'PROBLEMI',V);say(t,LN,V,{skip:['PROBLEMI']});const l=LN[2].l,d=t-18.7,a=d>0?.026*sin(d*7.6)*Math.exp(-d*1.1):0;rot(l.x0+l.h*.3,l.cy-l.h/2,a,()=>put(t,l,18.62,P,'flap',0))});
const D6=SC([['HAI',19.6]],19.4,19.72);add(19.44,A,'su',t=>disco(t,D6,A,{st:0,no:1}));
const LC=lay([[['SONO',20.08],['TUTTE',20.32]],[['CHIACCHIERE',20.64]]]);
add(19.96,P,'dx',t=>{tone(t,'BLA BLA',P);if(t<beat(50.5)-.06)say(t,LC,P);else stack(t,'CHIACCHIERE',[0,1,2,3].map(i=>beat(50.5)+i*BEAT/4),[[K,N],[N,K],[V,N],[A,K]])});
const D7=SC([['HAI',22.0]],21.95,22.18);add(21.84,N,'fisDx',t=>{if(t<22.6)return disco(t,D7,N,{st:3,k:1});tone(t,'SCOPERTO',N);say(t,LH,N)});const LH=lay([[['CHE',22.66,'half']]],90,75,1740,930,620);
const LF=lay([[['LA',23.1]],[['FELICITÀ',23.36]]]),LE=lay([[['È',23.96]],[['FACILE',24.08,'slam']]]);
add(22.96,V,'ang',t=>{tone(t,'FELICITÀ',V);if(t<23.9)return say(t,LF,V,{k:1});say(t,LE,V);flash(t,24.08)});
const pg=(t0,bg,tr,s,en)=>{const g=lay([[[s,t0+.12,en]]],90,75,1740,930,620);add(t0,bg,tr,t=>{tone(t,s,bg);say(t,g,bg)})};
pg(beat(60),P,'su','FACILE','open');pg(beat(61),A,'dx','FACILE','half');
add(beat(62),K,'fisSx',t=>stack(t,'FELICITÀ',[beat(62),beat(62.5),beat(63),beat(63.5)],[[N,K],[V,N],[P,K],[A,K]]));
const LI=lay([[['TRA',26.68],['ARIA',26.86]],[['DI',27.05],['SALE',27.28]]]),LK=lay([[['E',27.54],['DI',27.76]],[['TABACCO',27.92]]]);
add(26.5,N,'mappa',t=>{tone(t,'SALE',N);say(t,LI,N)});add(27.42,A,'giu',t=>{tone(t,'TABACCO',A);say(t,LK,A,{k:1})});
// SALE: le lettere salgono la scala
const LM=lay([[['SENTO',28.44],['CHE',28.8]]],90,90,1740,300,280);
add(28.3,K,'ang',t=>{tone(t,'SALE',K);say(t,LM,K);const h=400,w=nat('SALE',1)*h,l=word('SALE',CX-w/2,620,w,h,{mn:.9,mx:1.1});for(const g of l){const k=xo(t,28.94+g.i*.035,.2);if(k<=0)continue;c.save();c.translate((g.i-1.5)*60,lerp(700,40-g.i*72,k));c.fillStyle=P;tr(g);c.fill();c.restore()}});
const LJ=lay([[['E',29.26],['TI',29.32],['DO',29.5],['UN',29.62]],[['BACIO',29.84,'meet']]]);add(29.16,P,'dx',t=>{tone(t,'BACIO',P);say(t,LJ,P)});
const LV=lay([[['SCOPIAMO',30.16]],[['IN',30.56],['SALA',30.8]]]);add(30.04,V,'su',t=>{tone(t,'IN SALA',V);say(t,LV,V,{k:2})});
const LW=lay([[['NON',31.1]],[['RIUSCIAMO',31.26]]]),LY=lay([[['NEANCHE',31.8],['A',32.14]],[['SVUOTARE',32.3]]]),Lb=lay([[['IL',32.78]],[['BAGAGLIO',32.98]]]);
add(30.98,N,'fisDx',t=>{tone(t,'NON RIUSCIAMO',N);if(t<31.7)return say(t,LW,N);say(t,LY,N,{k:1,skip:['SVUOTARE']});const l=LY[2].l,e=cl((t-32.42)/.24);if(e<=0)put(t,l,32.3,A,'flap');else{c.lineWidth=7;c.strokeStyle=K;for(const g of l){tr(g);c.stroke()}clip(0,l.cy-l.h/2+l.h*e,W,l.h*1.1,()=>letters(l,A))}});
add(32.62,A,'giu',t=>{tone(t,'BAGAGLIO',A);say(t,Lb,A,{k:2})});
const LD=lay([[['TU',33.5],['MI',33.72]],[['DICI',33.92]]]),Lc=lay([[['DI',34.14],['STAR',34.44]],[['CALMO',34.7,'flap']]]);
add(33.36,P,'ang',t=>{tone(t,'STAR CALMO',P);t<34.08?say(t,LD,P):say(t,Lc,P,{k:3})});
const Lp=lay([[['E',35.0],['POI',35.12],['FAI',35.24]],[['PERDERE',35.52]]]),Lt=lay([[['LA',36.06]],[['TESTA',36.34]]]);
add(34.88,V,'su',t=>{tone(t,'PERDERE',V);if(t<35.98)return say(t,Lp,V,{k:1});say(t,Lt,V,{skip:['TESTA']});const l=Lt[1].l,k=xo(t,36.5,.3);if(k<=0)put(t,l,36.34,A,'half');else{const y=l.cy;clip(0,y,W,l.h,()=>letters(l,A));c.save();c.translate(85*k,-10*k);clip(-W,y-l.h,3*W,l.h,()=>letters(l,N));c.restore()}});
const Ls=lay([[['SIAMO',37.04],['UNA',37.18]],[['COPPIA',37.36]]]),Lz=lay([[['DEL',37.74]],[['CAZZO',38.0,'slam']]]);
add(36.88,A,'mappa',t=>{tone(t,'COPPIA',A);if(t<37.68)return say(t,Ls,A);say(t,Lz,A);flash(t,38.0)});
const Lg=lay([[["C'È",38.6],['CHI',38.74]],[['SCAPPA',38.88,'side']]]),Lr=lay([[["C'È",39.34],['CHI',39.44]],[['RESTA',39.62,'slam']]]);
add(38.46,K,'dx',t=>{tone(t,'SCAPPA',K);say(t,Lg,K,{skip:['SCAPPA']});const l=Lg[2].l;if(t<39.08)put(t,l,38.88,P,'side');else for(const g of l){const o=xi(t,39.06+(l.length-1-g.i)*.022,.16)*2300;c.save();c.translate(o,0);c.transform(1,0,-Math.min(.5,o*.002),1,0,0);c.translate(Math.min(.5,o*.002)*g.by,0);c.fillStyle=P;tr(g);c.fill();c.restore()}});
add(39.2,N,'fisSx',t=>{tone(t,'RESTA',N);say(t,Lr,N)});
// ---------- le pieghe tra una scena e l'altra
const cvs=()=>{const o=document.createElement('canvas');o.width=W;o.height=H;return o},TA=cvs(),TB=cvs();
const into=(o,k,t)=>{const sv=c;c=o.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;fill(S[k].bg);S[k].d(t);c=sv;return o};
const sh=(a,x,y,w,h)=>{if(a>0){c.globalAlpha=a;c.fillStyle=K;c.fillRect(x,y,w,h);c.globalAlpha=1}};
// foglio che si apre a metà, e poi a metà, e poi a metà: s da -1 (chiuso) a 4 (intero)
function map(o,s,back){if(s<=0){const k=cos(Math.PI*cl(-s));c.save();c.translate(CX,CY);c.scale(Math.max(.004,Math.abs(k)),1);if(k>0)c.drawImage(o,0,0,480,270,-240,-135,480,270);else{c.fillStyle=back;c.fillRect(-240,-135,480,270)}c.restore();return}
  const i=Math.min(3,Math.floor(s)),f=io(s-i,0,1),w=480*2**Math.ceil(i/2),h=270*2**Math.floor(i/2),ax=i%2===0,X=(W-w)/2-(ax?w/2*f:0),Y=(H-h)/2-(ax?0:h/2*f),k=-cos(Math.PI*f);c.save();c.translate(X,Y);c.drawImage(o,0,0,w,h,0,0,w,h);const a=sin(Math.PI*f)*.3;if(ax){c.translate(w,0);c.scale(k||.001,1);if(k<0){c.fillStyle=back;c.fillRect(0,0,w,h)}else c.drawImage(o,w,0,w,h,0,0,w,h);sh(a,0,0,w,h)}else{c.translate(0,h);c.scale(1,k||.001);if(k<0){c.fillStyle=back;c.fillRect(0,0,w,h)}else c.drawImage(o,0,h,w,h,0,0,w,h);sh(a,0,0,w,h)}c.restore()}
function fold(a,b,q,ty,bgA,bgB){const k=cos(Math.PI*q),s=Math.sqrt(1-k*k)*.34;
  if(ty==='su'||ty==='giu'){const u=ty==='su',y0=u?0:CY,y1=u?CY:0;c.drawImage(a,0,y0,W,CY,0,y0,W,CY);c.drawImage(b,0,y1,W,CY,0,y1,W,CY);sh((1-q)*.3,0,y1,W,CY);c.save();c.translate(0,CY);const im=k>0?a:b,src=k>0?y1:y0;c.scale(1,Math.max(.002,Math.abs(k)));c.drawImage(im,0,src,W,CY,0,src-CY,W,CY);sh(s,0,src-CY,W,CY);c.restore()}
  else if(ty==='dx'){c.drawImage(b,CX,0,CX,H,CX,0,CX,H);c.drawImage(a,0,0,CX,H,0,0,CX,H);sh((1-q)*.3,CX,0,CX,H);c.save();c.translate(CX,0);const im=k>0?a:b,src=k>0?CX:0;c.scale(Math.max(.002,Math.abs(k)),1);c.drawImage(im,src,0,CX,H,src-CX,0,CX,H);sh(s,src-CX,0,CX,H);c.restore()}
  else if(ty==='fisSx'||ty==='fisDx'){c.drawImage(b,0,0);const n=8,pw=W/n,w=pw*(1-q),L=ty==='fisSx',Q=sin(Math.PI*q),d=70*Q;for(let i=0;i<n;i++){const x=L?i*w:W-(n-i)*w,o=i&1;c.save();c.transform(w/pw,(o?-1:1)*d/pw,0,1,x,o?d:0);c.drawImage(a,i*pw,0,pw,H,0,0,pw+1.5,H);sh(o?.34*Math.min(1,Q*1.5):.06*Q,0,0,pw+1.5,H);c.restore()}}
  else if(ty==='ang'){c.drawImage(b,0,0);const nx=.8,ny=.6,d=q*(W*nx+H*ny)*1.01,px=nx*d,py=ny*d,L=3000;c.save();c.beginPath();c.moveTo(px-ny*L,py+nx*L);c.lineTo(px+ny*L,py-nx*L);c.lineTo(px+ny*L+nx*L,py-nx*L+ny*L);c.lineTo(px-ny*L+nx*L,py+nx*L+ny*L);c.closePath();c.clip();c.drawImage(a,0,0);// il lembo ripiegato è il riflesso della parte tolta
    c.transform(1-2*nx*nx,-2*nx*ny,-2*nx*ny,1-2*ny*ny,2*nx*d,2*ny*d);c.globalAlpha=.25;c.fillStyle=K;c.fillRect(-16,-16,W+32,H+32);c.globalAlpha=1;c.fillStyle=[A,P,V].find(x=>x!==bgA&&x!==bgB);c.fillRect(0,0,W,H);c.restore()}
  else{c.drawImage(a,0,0);sh(.35*q,0,0,W,H);map(b,lerp(-1,4,q),bgB===A?V:A)}}
function draw(t){if(t<.58){fill(V);into(TB,0,t);map(TB,lerp(-1,4,cl((t-.02)/.54)),A);return}
  const E=39.9;if(t>=E){fill(V);into(TB,S.length-1,t);map(TB,lerp(4,-1,cl((t-E)/(DUR-.025-E))),A);return}
  let k=S.length-1;while(k&&S[k].t>t)k--;const s=S[k],u=(t-s.t)/(s.tr==='mappa'?.34:.27);fill(s.bg);if(!k||u>=1){s.d(t);return}
  into(TA,k-1,t);into(TB,k,t);fold(TA,TB,s.tr==='mappa'?cl(u):io(u,0,1)*.6+.4*xo(u,0,1),s.tr,S[k-1].bg,s.bg)}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
