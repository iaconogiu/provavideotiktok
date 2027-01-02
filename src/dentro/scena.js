const F=__GLYPHS__,WD=__WORDS__;
/* SEMPRE PIU' DENTRO: una sola camera che entra; ogni scena vive in un dettaglio di quella prima */
const W=1920,H=1080,DUR=60.2;
const N='#1F2C3D',R='#7C2F2B',O='#DACDB4',K='#0D0D0E',I='#F4EFE5';
const mctx=document.getElementById('c').getContext('2d');let x;
const P=60/82,B0=.17;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const ex=(t,k=18)=>t<=0?0:1-Math.exp(-k*t);
const sp=(t,w=20)=>t<=0?0:1-(1+w*t)*Math.exp(-w*t);
const inn=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:(2**(9*u)-1)/511};
const io=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:u<.5?2**(16*u-9):1-2**(7-16*u)};
const pulse=(t,k=7)=>{const p=(((t-B0)/P)%1+1)%1*P;return Math.exp(-k*p)};
const cap=F.cap,GL={};
for(const c in F.G){const g=F.G[c],p=new Path2D();for(const [k,...v] of g.p){if(k==='M')p.moveTo(...v);else if(k==='L')p.lineTo(...v);else if(k==='C')p.bezierCurveTo(...v);else if(k==='Q')p.quadraticCurveTo(...v);else p.closePath()}GL[c]={a:g.a,p}}
const {sin,cos,PI,abs,hypot,max,min,floor}=Math,TAU=2*PI;
const beat=t=>floor((t-B0)/P+1e-6),bt=n=>B0+n*P,hit=(t,a,k=9)=>t<a?0:Math.exp(-k*(t-a));
const s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(u*6-15)+10)};
const step=(t,f,w=22)=>{const n=beat(t);return mix(f(n-1),f(n),sp(t-bt(n),w))}; // scatta a ogni battito
/* ---- disegno, come una stampa su legno ---- */
const C=(a,b,r,c)=>{if(r<=0)return;x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
const El=(a,b,r,s,c,rot=0)=>{if(r<=0||s<=0)return;x.fillStyle=c;x.beginPath();x.ellipse(a,b,r,s,rot,0,7);x.fill()};
const Po=(p,c)=>{x.fillStyle=c;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fill()};
const Re=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
const Ln=(p,w,c,cap2='butt')=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=cap2;x.lineJoin='round';x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()};
const Ri=(a,b,r,w,c,f=0,g=TAU)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap='butt';x.beginPath();x.arc(a,b,max(0,r),f,g);x.stroke()};
const at=(a,b,rot,s,f)=>{x.save();x.translate(a,b);x.rotate(rot);x.scale(s,s);f();x.restore()};
const clip=(p,f)=>{x.save();x.clip(p);f();x.restore()};
const pa=(d)=>new Path2D(d);
// tratteggio a cuneo, come le sgorbiate
const Ha=(path,a,b,w,h,ang,gap,c,k=.55)=>clip(path,()=>{x.translate(a,b);x.rotate(ang);x.fillStyle=c;const L=hypot(w,h);for(let i=-L/2,j=0;i<L/2;i+=gap,j++){const l=L*(.55+.45*abs(sin(j*2.3)))*k;x.beginPath();x.moveTo(-L/2,i-gap*.26);x.lineTo(-L/2+l,i);x.lineTo(-L/2,i+gap*.26);x.fill()}});
const el=(a,b,r,s=r)=>{const p=new Path2D();p.ellipse(a,b,r,s,0,0,7);return p};
const arch=(a,b,w,h)=>{const p=new Path2D();p.moveTo(a-w/2,b+h/2);p.lineTo(a-w/2,b-h/2+w/2);p.arc(a,b-h/2+w/2,w/2,PI,0);p.lineTo(a+w/2,b+h/2);p.closePath();return p};
const poly=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p};
const cross=(a,b,h,w,c)=>{Re(a-w/2,b-h/2,w,h,c);Re(a-h*.31,b-h*.22,h*.62,w,c)};
/* ---- parole: mai stirate, ogni riga riempie il suo blocco ---- */
const TR=14,lw=s=>{let X=0;for(let i=0;i<s.length;i++)X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0);return X};
function glyphs(s,X,Y,k,c){x.save();x.translate(X,Y);x.scale(k,k);x.fillStyle=c;let g=0;for(let i=0;i<s.length;i++){x.save();x.translate(g,0);x.fill(GL[s[i]].p);x.restore();g+=GL[s[i]].a+(F.K[s[i]+s[i+1]]||0)+TR}x.restore()}
function prep(b,ws){const [X,Y,w,h,al]=b.b,ls=b.l.split('|').map(l=>l.split(' ')),sp0=230;const wd=ls.map(l=>l.reduce((a,q)=>a+lw(q),0)+sp0*(l.length-1));const mx=b.m||300;let ks=wd.map(v=>min(w/v,mx/cap));const gap=.34;let H0=ks.reduce((a,k)=>a+k*cap,0);H0+=gap*ks.slice(1).reduce((a,k)=>a+k*cap,0);const f=min(1,h/H0);ks=ks.map(k=>k*f);H0*=f;let y=Y+(h-H0)/2,j=0;b.ws=[];ls.forEach((l,i)=>{const k=ks[i];if(i)y+=gap*k*cap;y+=k*cap;let g=X+(w-wd[i]*k)*al;for(const q of l){b.ws.push({s:q,X:g,Y:y,k,t:ws[j].t});if(ws[j].s!==q)throw Error(q+' '+ws[j].s);g+=(lw(q)+sp0)*k;j++}});b.t=b.ws[0].t;ws.splice(0,j)}
function text(sc,t){const B=sc.B;B.forEach((b,i)=>{if(t<b.t)return;const nx=B[i+1]?B[i+1].t:b.out||1e9,o=ex(t-nx,40);if(o>.985)return;const fl=b.f?cl(hit(t,b.f===1?b.t:b.f,11)*1.6-.3):0;for(const w of b.ws){if(t<w.t)continue;const e=ex(t-w.t,42),hh=cap*w.k;x.save();x.beginPath();x.rect(w.X-hh*.3,w.Y-hh*1.38,lw(w.s)*w.k+hh*.6,hh*1.72);x.clip();const a=cl((t-w.t-.16)/.14),c=fl>.35?(sc.bg===O?I:K):a<1&&sc.ac?cmx(sc.ac,sc.tx,a):sc.tx;glyphs(w.s,w.X,w.Y+hh*1.75*(1-e)-hh*1.75*o,w.k,c);x.restore()}})}
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),cmx=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const u=rgb(a),v=rgb(b);return`rgb(${u.map((n,i)=>Math.round(mix(n,v[i],k)))})`};
const Lb=[90,170,860,740,0],Bb=[80,770,1760,230,.5],Tb=[80,80,1760,230,.5];
const SC=[],sc=o=>SC.push(o);
/* ================= SCENE ================= */
// 1 chiesa
const church=(t,c,d)=>{const X=1400;Po([[X-330,1100],[X-330,560],[X-250,560],[X-250,470],[X-170,470],[X-170,380],[X-110,330],[X-60,260],[X,215],[X+60,260],[X+110,330],[X+170,380],[X+170,470],[X+250,470],[X+250,560],[X+330,560],[X+330,1100]],c);cross(X,135,190,26,c);
  for(const s of[-1,1]){x.fillStyle=d;x.fill(arch(X+s*92,455,70,120));const a=.34*sin((t-B0)*PI/P+s);at(X+s*92,400,a,1,()=>{Po([[-20,46],[-12,8],[12,8],[20,46]],R);C(0,50,7,R)});x.fill(arch(X+s*215,640,58,110))}
  x.fillStyle=d;x.fill(el(X,345,30));Ha(poly([[X-330,560],[X-120,560],[X-120,1100],[X-330,1100]]),X-225,830,210,540,0,24,d,.5)};
sc({bg:N,tx:I,ac:O,p:[960,608,116],hole:()=>arch(960,624.5,125.4,231),
 d:t=>{for(let i=0;i<9;i++){const y=120+i*95,o=((i*337+t*26*(1+i%3))%2600)-400;Po([[o,y],[o+190,y-10],[o+420,y],[o+190,y+8]],'#2B3B50')}x.save();x.translate(960,740);x.scale(.66,.66);x.translate(-1400,-1080);church(t,O,N);x.restore();Re(-4000,738,10000,3000,K)},
 o:t=>{x.strokeStyle=K;x.lineWidth=10;x.stroke(arch(960,624.5,125.4,231));Re(-4000,738,10000,3000,K)},
 B:[{l:'PROTEGGIMI',b:Bb},{l:'DAGLI INFAMI',b:Bb}]});
// 2 occhi nel buio
const EY=[[300,190,120],[640,120,80],[1330,130,95],[1650,240,130],[150,430,90],[1760,480,90],[520,360,110],[1400,390,100]];
const eye=(a,b,r,t,i,pup=true)=>{const bl=1-.96*(beat(t)%5===i%5?hit(t,bt(beat(t)),9):0),h=r*.56*bl,p=pa(`M${a-r} ${b}Q${a} ${b-h*2} ${a+r} ${b}Q${a} ${b+h*2} ${a-r} ${b}Z`);x.fillStyle=O;x.fill(p);if(pup)clip(p,()=>{const k=r*.2*step(t,n=>[-1,1,.3,-.5][(n+i+40)%4]);C(a+k,b,r*.42,R);C(a+k,b,r*.2,K)})};
sc({bg:K,tx:I,ac:O,p:[960,400,150],hole:()=>el(960,400,92),
 d:t=>{EY.forEach((e,i)=>eye(...e,t,i));const p=pa('M620 400Q960 40 1300 400Q960 760 620 400Z');x.fillStyle=O;x.fill(p);C(960,400,178,R);for(let i=0;i<28;i++){const a=i/28*TAU+.1*t;Po([[960+cos(a-.05)*176,400+sin(a-.05)*176],[960+cos(a+.05)*176,400+sin(a+.05)*176],[960+cos(a)*104,400+sin(a)*104]],K)}C(960,400,98+6*pulse(t),K)},
 B:[{l:'CHE MI VOGLIONO|SOLTANTO',b:[80,690,1760,330,.5],m:150},{l:'MALE',b:[80,690,1760,330,.5],f:1}]});
// 3 labirinto
const MZ=[[130,.3],[200,2.1],[270,4.0],[340,5.5],[410,1.2]];
sc({bg:O,tx:K,ac:R,p:[1420,540,112],hole:()=>el(1420,540,72),
 d:t=>{MZ.forEach(([r,a],i)=>{const q=a+step(t,n=>n*(i%2?-.5:.5),14);Ri(1420,540,r,30,N,q+.38,q+TAU-.05);const b=q+1.9+i;Ln([[1420+cos(b)*(r+12),540+sin(b)*(r+12)],[1420+cos(b)*(r+58),540+sin(b)*(r+58)]],30,i<4?N:O)});
  const a=step(t,n=>n*.9,16),r=235-35*(beat(t)%2);C(1420+cos(a)*r,540+sin(a)*r,21,R)},
 o:t=>Ri(1420,540,72,20,N),
 B:[{l:'DAGLI|SBAGLI',b:Lb,m:230},{l:'CHE SO BENE|ANCORA|DEVO FARE',b:Lb}]});
// 4 bilancia
sc({bg:R,tx:I,ac:O,p:[1420,290,104],hole:()=>el(1420,290,62),
 d:t=>{const a=.30*step(t,n=>n%2?1:-.55,9)+.05;Po([[1400,290],[1440,290],[1452,900],[1388,900]],O);Po([[1260,960],[1290,895],[1550,895],[1580,960]],O);Ha(poly([[1290,895],[1550,895],[1580,960],[1260,960]]),1420,930,320,70,0,14,R,.6);
  at(1420,290,a,1,()=>{Po([[-360,-10],[0,-26],[360,-10],[360,10],[0,26],[-360,10]],O)});for(const s of[-1,1]){const X=1420+s*350*cos(a),Y=290+s*350*sin(a);Ln([[X,Y],[X-105,Y+270]],7,O);Ln([[X,Y],[X+105,Y+270]],7,O);x.fillStyle=O;x.beginPath();x.arc(X,Y+268,130,0,PI);x.fill();if(s>0){Re(X-52,Y+176,104,92,K);Re(X-16,Y+150,32,30,K)}else C(X,Y+236,32,N)}},
 o:t=>Ri(1420,290,66,18,O),
 B:[{l:'DALLE|INGIUSTIZIE',b:[90,170,790,740,0]},{l:'IN CUI MI|METTERANNO|IN MEZZO|GLI ALTRI',b:[90,170,790,740,0]}]});
// 5 martello
const crack=(t,X,Y,c,g)=>{for(let i=0;i<9;i++){const a=i/9*TAU+.25,l=(170+((i*71)%150))*g;const p=[[X+cos(a)*60,Y+sin(a)*60],[X+cos(a+.16)*l*.55,Y+sin(a+.16)*l*.55],[X+cos(a-.03)*l,Y+sin(a-.03)*l]];Ln(p,15,c);Ln([p[1],[X+cos(a+.5)*l*.85,Y+sin(a+.5)*l*.85]],9,c)}};
sc({bg:N,tx:I,ac:O,p:[960,500,118],hole:()=>poly([...Array(18)].map((_,i)=>{const a=i/18*TAU,r=i%2?74:104;return[960+cos(a)*r,500+sin(a)*r]})),
 d:t=>{crack(t,960,500,K,.55+.28*cl(beat(t)-12,0,4)+.1*pulse(t))},
 o:t=>{const n=beat(t+.0),ph=(t-bt(n))/P,sw=ph<.14?0:ph<.62?sp((ph-.14)*P,12):1-inn(ph,.66,1),s=(n%2)?1:-1,out=ex(t-11.66,9),q=sw*(1-out);at(960+s*860,930,0,1,()=>{x.rotate(-s*(.35+.757*q));const L=-960;Re(-22,L,44,1000,O);const hd=poly([[-s*200,L-95],[s*70,L-95],[s*70,L+95],[-s*200,L+95]]);x.fillStyle=R;x.fill(hd);Ha(hd,-s*65,L,270,190,0,26,K,.5);Re(-30,L-118,60,236,O)});Re(0,772,W,320,N)},
 B:[{l:'DALLE',b:Bb},{l:'MAZZATE',b:Bb,f:1},{l:'CHE DEVO ANCORA',b:Bb,m:170},{l:'PRENDERE E DARE',b:Bb,m:170}]});
// 6 grafico
const GR=[[80,640],[300,520],[500,585],[700,420],[900,500],[1080,880],[1290,800],[1560,230]];
sc({bg:O,tx:K,ac:R,p:[1560,230,118],hole:()=>el(1560,230,76),
 d:t=>{for(let i=-6;i<=14;i++)Re(-900,130+i*100,W+1800,3,'#BDB096');for(let i=-8;i<25;i++)Re(60+i*120,-600,3,H+1200,'#BDB096');
  const ts=[11.9,12.05,12.2,12.37,12.5,12.66,13.3,13.87];let p=[GR[0]];for(let i=1;i<8;i++){const k=i===5?inn(t,12.5,12.82):io(t,ts[i]-.12,ts[i]+.16);if(k<=0)break;p.push([mix(GR[i-1][0],GR[i][0],k),mix(GR[i-1][1],GR[i][1],k)]);if(k<1)break}
  const e=p[p.length-1];Po([...p,[e[0],2400],[80,2400]],'#C4B799');Ln(p,34,N);for(let i=0;i<p.length-1;i++)C(...GR[i],24,i===5?R:N);C(e[0],e[1],30,R)},
 o:t=>{const e=ex(t-14.05,16);if(e>0)Ri(1560,230,76+30*pulse(t)*e,16,R)},hk:t=>ex(t-13.98,16),
 B:[{l:'CHE I|FALLIMENTI',b:[90,90,1060,300,0]},{l:'NON|SPEZZINO',b:[90,90,1060,300,0]},{l:"L'AMBIZIONE",b:[90,110,1200,260,0]}]});
// 7 citta'
sc({bg:N,tx:I,ac:O,p:[1440,270,230],hole:()=>el(1440,270,150),
 d:t=>{for(let i=0;i<26;i++){const a=(i*733)%1880,b=(i*277)%470;const s=7+3*sin(t*5+i);Po([[a,b-s],[a+s*.3,b],[a,b+s],[a-s*.3,b]],O)}
  for(let l=0;l<2;l++)for(let i=-5;i<20;i++){const w=150,h=l?170+(((i+10)*67)%5)*55:330+(((i+10)*43)%5)*62,X=i*142-40-l*30;Re(X,H-h,w-(l?8:4),h+900,l?K:'#31435A');if(l||i%2)for(let r=0;r<floor(h/58);r++)for(let q=0;q<3;q++)if(((i+10)*7+r*5+q*3+(beat(t)+4)*(1+(i+10+r)%2)+l)%4===0)Re(X+22+q*40,H-h+26+r*58,20,30,l?O:R)}},
 o:t=>{Ri(1440,270,150,10,O)},
 B:[{l:'CHE LE|SERATE',b:[90,110,900,400,0]},{l:'NON PERDANO|LA RAGIONE',b:[90,140,1040,330,0]}]});
// 8 alloro
sc({bg:R,tx:I,ac:O,p:[960,400,300],hole:()=>el(960,400,190),
 d:t=>{for(const s of[-1,1])for(let i=0;i<11;i++){const g=sp(t-17.9-i*.07,20),a=PI/2+s*(.28+i*.245),r=268,X=960+cos(a)*r,Y=400+sin(a)*r;for(const q of[-1,1])at(X,Y,a+s*PI/2+q*s*.55+.06*sin(t*3+i),g*(1+.08*pulse(t)),()=>{const p=pa('M0 0Q40 -34 104 0Q40 34 0 0Z');x.fillStyle=q>0?O:'#B5A788';x.fill(p);Ln([[8,0],[88,0]],4,R)})}
  Ri(960,400,268,9,O,PI/2+.15,PI/2+TAU*.44);Ri(960,400,268,9,O,PI/2-TAU*.44,PI/2-.15)},
 o:t=>Ri(960,400,190,12,O),
 B:[{l:'E SE UN DOMANI',b:Bb,m:170},{l:'SÌ IO DIVERRÒ',b:Bb,m:170},{l:'LEGGENDA',b:Bb,f:1}]});
// 9 libro 3D
sc({bg:N,tx:I,ac:O,p:[1210,395,330],hole:()=>poly([[975,235],[1445,205],[1445,585],[975,615]]),
 d:t=>{const pg=(a,c,h)=>{const k=cos(a),z=1+.34*sin(a);const X=960+480*k;const p=[[960,230],[X,mix(200,200-60*sin(a),1)*1],[X,(590+40*(z-1)*6)],[960,620]];Po(p,c);if(h)for(let i=0;i<6;i++)Ln([[960+480*k*.12,282+i*52],[960+480*k*.88,280+i*52-28*abs(k)*.9]],9,h)};
  Po([[960,655],[1480,620],[1480,180],[960,215],[440,180],[440,620]],R);pg(0,I);pg(PI,O,N);for(let j=0;j<5;j++){const a=PI*s3(t,20.55+j*P*.5,20.55+j*P*.5+.5);if(a>0&&a<PI)pg(a,a>PI/2?O:'#C4B799',a>PI/2?N:0)}},
 o:t=>{for(let j=0;j<5;j++){const u=20.55+j*P*.5,a=PI*s3(t,u,u+.5);if(a>0&&a<PI){const k=cos(a),X=960+480*k;Po([[960,230],[X,200-60*sin(a)],[X,590+80*sin(a)],[960,620]],a>PI/2?O:'#C4B799');for(let i=0;i<6;i++)Ln([[960+480*k*.12,282+i*52],[960+480*k*.88,280+i*52-28*abs(k)]],9,N)}}Re(954,228,12,394,K)},
 B:[{l:"SIA PER L'ESEMPIO DATO",b:Bb,m:170},{l:'NON PER LA LEZIONE',b:Bb,m:170}]});
// 10 bocca
const teeth=(t,o)=>{for(const s of[-1,1])for(let i=-4;i<=4;i++){const X=1380+i*78,y=540+s*(330*o)*Math.sqrt(max(0,1-(i/5.4)**2));Po([[X-36,y+s*6],[X+36,y+s*6],[X+26,y-s*88],[X-26,y-s*88]],I)}};
sc({bg:O,tx:K,ac:R,p:[960,400,190],hole:()=>el(960,405,144,114),
 d:t=>{x.save();x.translate(960,390);x.scale(.76,.76);x.translate(-1380,-540);const o=.72+.28*max(pulse(t,5),ex(t-25.3,12)),p=el(1380,540,430,350*o);x.fillStyle=R;x.fill(el(1380,540,490,410*o));clip(p,()=>{Re(800,0,1120,H,K);El(1380,540+330*o,250,130,R);teeth(t,o)});for(let i=0;i<22;i++){const a=i/22*TAU,r=1+.06*pulse(t);Po([[1380+cos(a-.035)*520*r,540+sin(a-.035)*445*o*r],[1380+cos(a+.035)*520*r,540+sin(a+.035)*445*o*r],[1380+cos(a)*(600+70*(i%2))*r,540+sin(a)*(520+70*(i%2))*r]],K)}x.restore();Re(0,765,W,330,O)},
 B:[{l:'SO CHE NON ASCOLTI MAI',b:Bb,m:170},{l:'CHI GRIDA',b:Bb,m:170},{l:'VENDETTA',b:Bb,f:1}]});
// 11 figlio e ombra
const devil=(X,Y,s,c)=>{at(X,Y,0,s,()=>{x.fillStyle=c;x.fill(pa('M-150 20C-170 -130 -90 -190 0 -190C90 -190 170 -130 150 20C140 150 70 215 0 235C-70 215 -140 150 -150 20Z'));for(const q of[-1,1]){x.save();x.scale(q,1);x.fill(pa('M60 -150C110 -190 165 -230 150 -370C250 -290 250 -140 138 -60Z'));x.restore()}})};
sc({bg:O,tx:K,ac:R,p:[1400,420,170],hole:()=>el(1400,425,118,130),
 d:t=>{Re(-4000,900,10000,3000,N);const g=sp(t-26.2,7),s=mix(.5,1.15,g)*(1+.03*pulse(t));x.fillStyle=K;x.save();x.translate(1400,900);x.scale(mix(.6,1,g),mix(.5,1,g));x.fill(pa('M-330 10C-330 -230 -170 -290 0 -300C170 -290 330 -230 330 10Z'));x.restore();devil(1400,900-470*mix(.5,1,g),s,K);
  at(1400,900,.03*sin(t*6),1,()=>{C(0,-175,44,R);Po([[-44,-126],[44,-126],[56,-20],[-56,-20]],R);Re(-40,-22,30,50,R);Re(10,-22,30,50,R)})},
 B:[{l:'E CHE ERO|ANCORA|FIGLIO',b:[90,120,800,640,0]},{l:'DEL TUO|NEMICO',b:[90,120,840,640,0]}]});
// 12 testa in gabbia
const HEAD='M1180 1100L1190 900C1080 820 1040 690 1050 560C1060 340 1220 190 1420 190C1640 190 1760 340 1760 530C1760 560 1790 620 1830 680C1840 705 1825 722 1785 728L1780 800C1778 850 1750 872 1690 868L1610 862L1630 1100Z';
sc({bg:N,tx:I,ac:O,p:[1400,470,240],hole:()=>el(1400,470,165),
 d:t=>{const p=pa(HEAD);x.fillStyle=O;x.fill(p);Ha(p,1330,900,620,520,-.5,26,'#B5A788',.5);Ln([[1640,590],[1690,606],[1738,592]],14,K,'round');Ln([[1726,792],[1786,786]],11,K,'round')},
 o:t=>{Ri(1400,470,172,18,K);const e=s3(t,30.36,30.75);for(let i=-3;i<=3;i++){const X=1400+i*52+(i<0?-1:i>0?1:-1)*e*190,h=Math.sqrt(max(0,172*172-(i*52)**2));x.globalAlpha=1;const c=1-e;if(c>.02)Re(X-8,470-h*c,16,2*h*c,K)}if(e<1)Re(1400-172*(1-e),462,344*(1-e),16,K)},
 B:[{l:'ALLORA|AIUTAMI',b:Lb},{l:'E PER|PRIMA COSA',b:Lb,m:200},{l:'LIBERA|LA TESTA',b:Lb}]});
// 13 globo 3D nel mirino
sc({bg:R,tx:I,ac:O,p:[1400,540,150],hole:()=>el(1400,540,96),
 d:t=>{C(1400,540,360,N);const rot=t*.9;const pr=(la,lo)=>{const X=cos(la)*sin(lo+rot),y=sin(la),z=cos(la)*cos(lo+rot),c=cos(.35),s=sin(.35);return[1400+360*(X*c-y*s),540-360*(X*s+y*c),z]};x.save();x.clip(el(1400,540,360));
  const LAND=[[[.9,-.4],[1.1,.3],[.7,.9],[.3,.6],[.1,.1],[.45,-.5]],[[.2,1.5],[.5,2.1],[.1,2.6],[-.5,2.3],[-.7,1.8]],[[.9,3],[.6,3.9],[.1,3.6],[.3,2.9]],[[-.1,4.4],[.4,4.9],[-.2,5.5],[-.9,5.0]],[[-.3,.1],[-.1,.7],[-.7,.9],[-.9,.3]]];
  for(const l of LAND){const q=[];l.forEach((a,i)=>{const b=l[(i+1)%l.length];for(let k=0;k<6;k++)q.push(pr(mix(a[0],b[0],k/6),mix(a[1],b[1],k/6)))});if(q.reduce((a,b)=>a+b[2],0)>0)Po(q.map(v=>{if(v[2]<0){const l2=hypot(v[0]-1400,v[1]-540)||1;return[1400+(v[0]-1400)/l2*362,540+(v[1]-540)/l2*362]}return[v[0],v[1]]}),O)}
  for(let m=0;m<12;m++){let s=[];for(let i=0;i<=24;i++){const v=pr(-PI/2+i/24*PI,m*PI/6);if(v[2]>0)s.push([v[0],v[1]]);else{if(s.length>1)Ln(s,4,'#4A6078');s=[]}}if(s.length>1)Ln(s,4,'#4A6078')}for(const la of[-.9,-.45,0,.45,.9]){let s=[];for(let i=0;i<=48;i++){const v=pr(la,i/48*TAU);if(v[2]>0)s.push([v[0],v[1]]);else{if(s.length>1)Ln(s,4,'#4A6078');s=[]}}if(s.length>1)Ln(s,4,'#4A6078')}x.restore()},
 o:t=>{const r=mix(430,0,0)+18*pulse(t),q=step(t,n=>n*PI/4,18);Ri(1400,540,96,14,K);Ri(1400,540,r,16,K);at(1400,540,q,1,()=>{for(let i=0;i<4;i++){x.rotate(PI/2);Re(-8,190,16,310,K)}})},
 B:[{l:'O LIBERA|LA TERRA',b:[80,170,800,740,0]},{l:'DA CHI|SPARA',b:[80,170,800,740,0],f:33.33},{l:"E FA|L'AMICO",b:[80,170,800,740,0]}]});
// 14 fratelli e satana
sc({bg:O,tx:K,ac:R,p:[960,370,180],hole:()=>el(960,380,126,140),
 d:t=>{const g=ex(t-35.74,9),s=mix(.7,1.22,g)*(1+.025*pulse(t));x.fillStyle=K;x.save();x.translate(960,760);x.scale(mix(.7,1,g),1);x.fill(pa('M-430 60C-420 -140 -200 -170 0 -175C200 -170 420 -140 430 60Z'));x.restore();devil(960,mix(470,400,g),s,K);for(const q of[-1,1]){const X=960+q*mix(330,430,g);at(X,0,0,1,()=>{C(0,430+6*sin(t*4+q),88,q<0?N:R);x.fillStyle=q<0?N:R;x.fill(pa('M-150 800C-150 610 -90 545 0 540C90 545 150 610 150 800Z'))})}Re(0,735,W,400,O)},
 B:[{l:'PERCHÉ CON|MIO FRATELLO',b:[80,797,1760,255,.5],m:125},{l:'SATANA',b:[80,797,1760,255,.5],f:1},{l:'È COSÌ VICINO?',b:[80,797,1760,255,.5],m:190}]});
// 15 collana
sc({bg:N,tx:I,ac:O,p:[1400,560,92],hole:()=>el(1400,560,56),
 d:t=>{const q=[];for(let i=0;i<=34;i++){const a=i/34*2-1;q.push([1400+a*330,-60+440*(1-a*a)**.62])}q.forEach((v,i)=>C(v[0],v[1],17+5*((i+beat(t))%4===0?pulse(t):0),i%2?O:'#B5A788'));const X=1400,Y=560;Re(X-9,370,18,60,O);const p=new Path2D();p.rect(X-52,Y-165,104,480);p.rect(X-170,Y-52,340,104);x.fillStyle=O;x.fill(p);Ha(p,X+20,Y+70,340,480,PI,22,'#A89A7C',.55);for(const [a,b] of[[X,Y-165],[X,Y+315],[X-170,Y],[X+170,Y]])C(a,b,52,O)},
 o:t=>Ri(1400,560,62,14,R),
 B:[{l:'ANCHE CON|LE CROCI|AL COLLO',b:Lb},{l:'IL|COINQUILINO',b:Lb}]});
// 16 sigaretta -> mostro
sc({bg:K,tx:I,ac:O,p:[1420,455,150],hole:()=>el(1420,470,132,86),
 d:t=>{const m=sp(t-42.45,10),bu=cl((t-39.6)/3);const Lc=mix(620,420,bu);Re(1900-Lc,940,Lc,62,I);Re(1700,940,260,62,'#B98A58'.replace('#B98A58',R));Re(1900-Lc-34,940,36,62,O);Re(1900-Lc-44,946,14,50,R);
  const sx=1900-Lc-30,pts=[];for(let i=0;i<=40;i++){const u=i/40;pts.push([mix(sx,1420,u**.7)+(60*(1-u)*sin(u*9-t*3.2)),mix(930,640,u)])}for(let i=0;i<40;i++)Ln([pts[i],pts[i+1]],mix(14,90,i/40),O,'round');
  for(let i=0;i<14;i++){const a=i/14*TAU,r=mix(150,235,m)+22*sin(t*3+i*1.9);C(1420+cos(a)*r*1.12,400+sin(a)*r*.9,mix(85,112,m),O)}El(1420,400,mix(190,290,m),mix(160,240,m),O);if(m>0){for(const s of[-1,1]){Po([[1420+s*60,330],[1420+s*190,330-70*m],[1420+s*170,330+34*m]],R);Po([[1420+s*120,210],[1420+s*250,210-150*m],[1420+s*250,300]],O)}}},
 hk:t=>.45+.55*sp(t-42.45,10),
 o:t=>{const m=sp(t-42.45,10);if(m>0)for(let i=-3;i<=3;i++){const X=1420+i*36,d=86*Math.sqrt(max(0,1-(i/3.7)**2));Po([[X-18,470-d-6],[X+18,470-d-6],[X,470-d+40*m]],I);Po([[X-18,470+d+6],[X+18,470+d+6],[X,470+d-34*m]],I)}},
 B:[{l:'MI ACCOLLO|QUESTO VIZIO|DI FUMARE',b:Lb},{l:'PER NON|ESTERNARE',b:Lb,m:200},{l:'IL|MOSTRO',b:Lb,m:260,f:42.56}]});
// 17 fantasmi
const gh=(X,Y,s,t,i,c,big)=>at(X,Y,.07*sin(t*2.4+i),s,()=>{x.fillStyle=c;x.beginPath();x.moveTo(-150,210);x.lineTo(-150,-40);x.bezierCurveTo(-150,-250,150,-250,150,-40);x.lineTo(150,210);for(let k=0;k<=24;k++){const u=1-k/24;x.lineTo(-150+300*u,205+26*sin(u*TAU*3+t*7+i))}x.fill();for(const q of[-1,1])El(q*52,-62,24,34,K);if(!big)El(0,30,30,42,K)});
sc({bg:R,tx:I,ac:O,p:[1400,600,110],hole:()=>el(1400,600,62,84),
 d:t=>{const u=inn(t,45.42,45.95)*900;gh(1020,300-u,.72,t,2,O);gh(1740,330-u*1.1,.8,t,4,O);gh(1060,810-u*.9,.62,t,1,O);gh(1730,830-u,.66,t,3,O);gh(1400,540,1.95,t,0,I,1)},
 B:[{l:'DIO',b:[80,250,800,560,0],f:1,m:360},{l:'TOGLIMI|SÌ ALMENO',b:[80,250,780,560,0]},{l:'QUESTI|FANTASMI|DI DOSSO',b:[80,200,760,680,0]}]});
// 18 scudo
const SH='M960 60C1060 130 1180 150 1290 150C1300 420 1210 640 960 760C710 640 620 420 630 150C740 150 860 130 960 60Z';
sc({bg:N,tx:I,ac:O,p:[960,370,140],hole:()=>el(960,370,92),
 d:t=>{for(let i=0;i<10;i++){const n=beat(t*1),s=i%2?1:-1,ph=((t-B0)/P+i*.5)%2/2,Y=110+i*58,far=mix(1250,330,inn(ph,0,.5)),bk=ph>.5?(ph-.5)*2:0;at(960+s*(far+bk*260),Y+bk*bk*560,s*bk*2.6,1,()=>{Re(s>0?0:-230,-6,230,12,O);Po([[0,-26],[-s*54,0],[0,26]],R);for(let k=0;k<3;k++)Po([[s*(190+k*18),0],[s*(220+k*18),-22],[s*(232+k*18),-22],[s*(206+k*18),0],[s*(232+k*18),22],[s*(220+k*18),22]],O)})}
  const k=1+.035*pulse(t,8);at(960,400,0,k,()=>{x.translate(-960,-400);x.fillStyle=O;x.fill(pa(SH));at(960,400,0,.86,()=>{x.translate(-960,-400);x.fillStyle=R;x.fill(pa(SH));clip(pa(SH),()=>{Re(915,0,90,900,O);Re(600,325,720,90,O)})})})},
 o:t=>{Re(0,778,W,320,N);Ri(960,370,98,18,K)},
 B:[{l:'E PROTEGGIMI',b:Bb,f:46.27,m:200},{l:'DAGLI INFAMI',b:Bb,m:200}]});
// 19 lame
sc({bg:O,tx:K,ac:R,p:[960,390,170],hole:()=>el(960,390,112),
 d:t=>{for(let i=0;i<14;i++){const a=i/14*TAU+.09*sin(t*1.2),n=beat(t),pu=((i+n)%2?1:.25)*hit(t,bt(n),6),d=mix(900,178,sp(t-47.95-(i%7)*.04,11))+70*(1-pu)*.6;at(960+cos(a)*d,390+sin(a)*d,a,1,()=>{Po([[0,0],[120,-30],[330,-30],[330,30],[90,30]],i%2?N:K);Ln([[40,0],[320,0]],4,O);Re(330,-46,24,92,R);Re(354,-22,190,44,R)})}},
 o:t=>{Re(0,772,W,320,O);Ri(960,390,112,16,R)},
 B:[{l:'CHE MI VOGLIONO',b:[80,790,1760,210,.5],m:150},{l:'SOLTANTO MALE',b:[80,790,1760,210,.5],m:190,f:49.38}]});
// 20 muro con le tacche
sc({bg:K,tx:I,ac:O,p:[1400,360,300],hole:()=>{const p=new Path2D();p.rect(1210,230,380,260);return p},
 d:t=>{for(let r=-8;r<20;r++)for(let i=-5;i<14;i++)Re(i*240-(r%2)*120+5,r*92+5,230,82,'#1A1A1D');const n=max(0,floor((t-49.9)/(P/2)));for(let i=0;i<min(10,n);i++){const g=floor(i/5),j=i%5,X=1120+g*310,Y=640,e=ex(t-49.9-(i+1)*P/2,26);if(j<4)Ln([[X+j*52,Y],[X+j*52-10,Y+230*e]],20,O,'round');else Ln([[X-50,Y+190],[mix(X-50,X+220,e),mix(Y+190,Y+40,e)]],22,R,'round')}},
 o:t=>{for(let i=0;i<5;i++)Re(1210+i*88+6,230,20,260,'#3A3A40');x.strokeStyle='#3A3A40';x.lineWidth=26;x.strokeRect(1210,230,380,260)},oz:1,
 B:[{l:'DAGLI|SBAGLI',b:Lb,m:230},{l:'CHE SO BENE|ANCORA|DEVO FARE',b:Lb}]});
// 21 folla
const man=(X,Y,s,c)=>{C(X,Y,62*s,c);x.fillStyle=c;x.beginPath();x.moveTo(X-120*s,Y+290*s);x.bezierCurveTo(X-120*s,Y+120*s,X-60*s,Y+82*s,X,Y+80*s);x.bezierCurveTo(X+60*s,Y+82*s,X+120*s,Y+120*s,X+120*s,Y+290*s);x.fill()};
sc({bg:O,tx:K,ac:R,p:[1400,530,78],hole:()=>el(1400,530,52),
 d:t=>{for(let r=0;r<4;r++)for(let i=0;i<6;i++){const X=970+i*172+(r%2)*86,Y=180+r*230-22*(((i+r+beat(t))%2)?pulse(t,6):0);man(X,Y,1.05,(i+r)%2?N:'#31435A')}
  const g=sp(t-54.6,12);man(1400,530,1.35,O);man(1400,530,1.18+.1*g,R)},
 B:[{l:'DALLE|INGIUSTIZIE',b:[80,170,720,740,0]},{l:'IN CUI MI|METTERANNO|IN MEZZO|GLI ALTRI',b:[80,170,720,740,0]}]});
// 22 guantoni
const glove=(s,t)=>{x.save();x.scale(s,1);x.fillStyle=R;const p=pa('M-40 -150C90 -170 190 -110 196 -10C200 90 120 150 0 150L-130 146L-130 -110C-110 -140 -80 -148 -40 -150Z');x.fill(p);Ha(p,20,20,340,320,2.6,26,'#5A1F1D',.5);x.fillStyle='#93403A';x.fill(pa('M-20 -60C60 -90 130 -70 126 -10C122 40 50 40 -20 30Z'));Re(-215,-120,90,272,I);Re(-215,-10,90,20,K);Re(-900,-85,690,200,N);x.restore()};
sc({bg:K,tx:I,ac:O,p:[960,390,210],hole:()=>poly([...Array(24)].map((_,i)=>{const a=i/24*TAU,r=i%2?140:205;return[960+cos(a)*r,390+sin(a)*r]})),
 d:t=>{const q=.5+.5*pulse(t,5);for(let i=0;i<20;i++){const a=i/20*TAU+.15*(beat(t)%2),r0=250,r1=mix(340,760,q)*(i%2?1:.7);Po([[960+cos(a-.05)*r0,390+sin(a-.05)*r0],[960+cos(a+.05)*r0,390+sin(a+.05)*r0],[960+cos(a)*r1,390+sin(a)*r1]],i%2?O:R)}Re(0,772,W,330,K)},
 o:t=>{const n=beat(t),h=(t-bt(n))/P,g=(h<.5?sp(h*P,11):1-inn(h,.5,1)),op=ex(t-58.56,8)*700,a=n%2;at(960-205-(a?330:120)*g-op,390,.05,1.05,()=>glove(1,t));at(960+205+(a?120:330)*g+op,390,-.05,1.05,()=>glove(-1,t))},
 B:[{l:'DALLE',b:Bb},{l:'MAZZATE',b:Bb,f:1},{l:'CHE DEVO ANCORA',b:Bb,m:170},{l:'PRENDERE E DARE',b:Bb,m:170,f:58.47}]});
// 23 firma
sc({bg:R,tx:I,ac:O,p:[960,400,290],hole:()=>arch(960,410,330,540),
 d:t=>{for(let i=0;i<3;i++){x.strokeStyle=[K,O,K][i];x.lineWidth=[150,86,46][i]-0;x.stroke(arch(960,410,330,540))}Re(700,690,520,34,O)},
 B:[{l:'22SIMBA',b:Bb}]});
/* ================= MONTAGGIO ================= */
WD.push([[58.92,'22SIMBA']]);
SC.forEach((s,i)=>{const ws=WD[i].map(([t,q])=>({t,s:q}));s.T=i?ws[0].t:0;s.B.forEach(b=>prep(b,ws));if(ws.length)throw Error('avanzano '+ws[0].s)});
SC.push({...SC[0],T:DUR,B:[],loop:1});
const FL=SC.flatMap(s=>s.B.filter(b=>b.f).map(b=>b.f===1?b.t:b.f));
const ZA=.46,ZB=.10,zs=n=>n>=SC.length-1?[DUR-.62,DUR]:[SC[n].T-ZA,SC[n].T+ZB];
function art(s,t,n,child,dp=0){x.fillStyle=s.bg;x.fillRect(-6000,-6000,14000,14000);s.d(t);const hk=s.hk?s.hk(t):1;if(hk>.01){x.save();const p=s.hole();if(hk<.999){x.translate(s.p[0],s.p[1]);x.scale(hk,hk);x.translate(-s.p[0],-s.p[1])}x.clip(p);if(child)child();else if(dp>0&&SC[n+1]){const c=SC[n+1];x.translate(s.p[0],s.p[1]);x.scale(s.p[2]/W,s.p[2]/W);x.translate(-W/2,-H/2);art(c.loop?SC[0]:c,c.loop?max(0,t-DUR):t,c.loop?0:n+1,null,dp-1)}else{x.fillStyle=SC[n+1]?SC[n+1].bg:K;x.fillRect(0,0,W,H)}x.restore()}if(s.o)s.o(t)}
function scene(t){let n=SC.length-2;while(n>0&&t<SC[n].T+ZB)n--;const s=SC[n],c=SC[n+1],[a,b]=zs(n+1),t0=n?SC[n].T+ZB:0;
  const age=t-t0,push=.035*(1-Math.exp(-age*.55))*(n===0||1),k=mix(push,1,s3(t,a,b)),[px,py,w0]=s.p,w=W*(w0/W)**k,f=(W-w)/(W-w0),mx=mix(W/2,px,f),my=mix(H/2,py,f),z=W/w;
  x.save();x.translate(W/2,H/2);x.scale(z,z);x.translate(-mx,-my);
  const ct=c.loop?max(0,t-DUR):t;
  art(s,t,n,()=>{x.translate(px,py);x.scale(w0/W,w0/W);x.translate(-W/2,-H/2);art(c.loop?SC[0]:c,ct,c.loop?0:n+1,null,1)});
  x.restore();x.save();{const w=W*(w0/W)**s3(t,a,b),f=(W-w)/(W-w0),z=W/w;x.translate(W/2,H/2);x.scale(z,z);x.translate(-mix(W/2,px,f),-mix(H/2,py,f))}
  // lampo a schermo intero, sotto alle parole
  for(const q of FL)if(t>=q&&t<q+.34){const al=cl(hit(t,q,11)*1.6-.3);if(al>0&&s.T<=q+.01&&t<a+.2){x.globalAlpha=al;Re(-500,-500,3000,2200,s.bg===O?R:I);x.globalAlpha=1}}
  text(s,t);
  if(!c.loop&&t>=c.T){x.save();x.translate(px,py);x.scale(w0/W,w0/W);x.translate(-W/2,-H/2);for(const q of FL)if(t>=q&&t<q+.34&&c.T<=q+.01){const al=cl(hit(t,q,11)*1.6-.3);if(al>0){x.globalAlpha=al;Re(-500,-500,3000,2200,c.bg===O?R:I);x.globalAlpha=1}}text(c,t);x.restore()}
  x.restore()}
const WN=SC.slice(1).map((_,i)=>zs(i+1)),WT=SC.flatMap(s=>s.B.flatMap(b=>b.ws.map(w=>w.t)));
const acc=document.createElement('canvas');acc.width=W;acc.height=H;const ax=acc.getContext('2d');
window.DUR=DUR;
window.seek=function(t,exact){t=((t%DUR)+DUR)%DUR;let n=1;if(!exact&&t>1/60&&t<DUR-1/60){for(const [a,b] of WN)if(t>a+.06&&t<b-.04)n=4;if(n===1)for(const f of WT)if(t>f-.005&&t<f+.08)n=3}
  mctx.setTransform(1,0,0,1,0,0);mctx.globalAlpha=1;if(n===1){x=mctx;x.save();scene(t);x.restore();return}
  for(let i=0;i<n;i++){x=ax;ax.setTransform(1,0,0,1,0,0);ax.globalAlpha=1;x.save();scene(min(DUR-1e-4,t+i/n/180));x.restore();mctx.globalAlpha=1/(i+1);mctx.drawImage(acc,0,0)}mctx.globalAlpha=1};
window.seek(0);
