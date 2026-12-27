// ---------- forme della linea
const line=(y=CY)=>pen().m(-40,y).l(W+40,y).e();
const scales=t=>{const r=.42*(io(t,.86,.3)*1.5-.75*io(t,.6,.25))+.05*sin(t*9),x=1430,y=300,R=330,
  lx=x-R*cos(r),ly=y-R*sin(r),rx=x+R*cos(r),ry=y+R*sin(r),pan=(q,X,Y)=>q.l(X-130,Y+300).a(X,Y+300,130,80,Math.PI,0).l(X-130,Y+300).l(X+130,Y+300).l(X,Y);
  let q=pen().m(1100,930).l(1760,930,x,930,x,y-70,x,y,lx,ly);q=pan(q,lx,ly);q.l(rx,ry);return pan(q,rx,ry).e()};
const neq=t=>{const g=130+20*pulse(t),r=.06*sin(stp(t)*2);return trf(pen().m(-360,-g).l(360,-g,g*.52,-g,-g*.52,g,360,g,-360,g,-g*.52,g,-210,400,210,-400).e(),1420,540,1,r)};
const ics=(t,x,y,dir)=>{const a=dir*(stp(t,10)*Math.PI/2),q=pen().m(-290,-350).l(290,350,0,0,290,-350,-290,350).e();return trf(q,x,y,1,.0,cos(a*0)*(1-.35*pulse(t)),1)};
const shirt=(t,x,y,hem=400,rag=0)=>{const s=1+.03*pulse(t),q=pen().m(20,-455).a(-15,-430,38,38,-.6,-4.2).l(0,-390,0,-345).l(-120,-330).l(-250,-290,-430,-90,-300,30,-215,-60);
  const n=14;for(let i=0;i<=n;i++){const u=i/n,j=rag*((i%2?1:-1)*38+hash(i)*60-30);q.l(lerp(-225,225,u),hem+j)}
  q.l(215,-60,300,30,430,-90,250,-290,120,-330).c(80,-230,-80,-230,-120,-330);if(!rag)q.l(120,-330);
  return trf(q.e(),x,y,s,.05*sin(t*5))};
const NT=70,rags=t=>{const h=lerp(400,60,io(t,6.3,1.1)),q=pen().m(225,h).l(215,-60,300,30,430,-90,250,-290,120,-330).c(80,-230,-80,-230,-120,-330).l(-250,-290,-430,-90,-300,30,-215,-60,-225,h);
  for(let i=0;i<=14;i++)q.l(lerp(-225,225,i/14),h+(i===14?0:(i%2?1:-1)*38+hash(i)*60-30));
  const P=trf(q.e(),480,520,1+.03*pulse(t),.05*sin(t*5)),o=[];for(let i=0;i<M-NT;i++)o.push(P[Math.round(i*(M-1)/(M-NT-1))]);
  const[a,b]=o[o.length-1];for(let i=0;i<NT;i++){const u=(i+1)/NT;o.push([a+(60*sin(u*24+t*9)+90)*Math.min(1,u*3),lerp(b,1130,u)])}return o}; // l'ultimo tratto è il filo che si sfila
const eye=(t,x,y,R,o)=>{const h=R*.62*o;return pen().m(x-R,y).c(x-R*.45,y-h*1.35,x+R*.45,y-h*1.35,x+R,y).c(x+R*.45,y+h*1.35,x-R*.45,y+h*1.35,x-R,y).e()};
const eyeA=t=>eye(t,CX,745,500+20*pulse(t),1-.9*Math.exp(-(((t-8.36)/.05)**2)));
const lookX=t=>lerp(0,1,sp(t,9.72,18));
const eyeB=t=>eye(t,CX+330*lookX(t)-330*sp(t,10.1,16),735,500,(1-.95*io(t,10.66,.26)));
const smile=t=>{const k=io(t,12.66,.2),w=.5+.5*k,o=pen(),y=600;const tg=k*(225+40*sin(t*22));
  o.m(CX-760*w,y-140*k).c(CX-560*w,y+170*k,CX-330,y+210*k,CX-70,y+215*k).c(CX-70,y+215*k+tg*1.25,CX+290,y+205*k+tg*1.25,CX+290,y+190*k).c(CX+480*w,y+150*k,CX+640*w,y+50*k,CX+760*w,y-140*k);return trf(o.e(),0,0)};
const box=t=>{const sh=t>14.5?.16*sin(t*42)*cl((t-14.5)*8):0,r=Math.PI*.86*io(t,14.42,.26)+sh,o=lerp(.1,1,xo(t,13.95,.3));
  return trf(pen().m(-250-150*o,-190-90*o).l(-250,-190,-250,230,250,230,250,-190,250+150*o,-190-90*o).e(),1420,lerp(600,430,io(t,14.42,.26)),.86,r)};
const hA=t=>-Math.PI/2+TAU*2.0*io(t,15.6,1.1);
const clock=t=>{const x=1420,y=540,R=370+14*pulse(t),a=hA(t),m=-Math.PI/2+TAU*6*io(t,15.6,1.1);return pen().a(x,y,R,R,a,a+TAU).l(x,y).l(x+250*cos(m),y+250*sin(m)).e()};
const glass=(t,x=1580,y=540,s=1)=>trf(pen().m(-245,-400).l(-185,390).c(-180,420,180,420,185,390).l(245,-400).e(),x,y,s,.07*sin(stp(t)*Math.PI/2+.5));
const fr=t=>-Math.PI*io(t,19,.42),fs=t=>1-.2*sin(-fr(t)),DH=300,dy_=t=>lerp(840,875,pulse(t));
const cloche=t=>{const u=sp(t,18.55,20),y=dy_(t),h=DH*u;return trf(pen().m(300,y).l(1620,y).c(1680,y,1680,y+70,1600,y+70).l(320,y+70).c(260,y+70,260,y,320,y).l(CX-430,y-14).c(CX-430,y-h*1.25,CX-60,y-h-14,CX-34,y-h-14).a(CX,y-h-44,40,40,2.4,7.0).c(CX+60,y-h-14,CX+430,y-h*1.25,CX+430,y-14).e().map(([a,b])=>[a-CX,b-CY]),CX,CY,fs(t),fr(t))};
const coinP=t=>{const g=io(t,21.02,.5);return{x:lerp(1370,CX,g)+130*sin((t-21)*4)*g*(1-io(t,21.4,.4)),y:lerp(560,470,g)+260*sin(Math.PI*io(t,21.0,.8)),r:lerp(400,60,io(t,20.98,.62))*(1+.05*pulse(t)),a:1.1*cos(stp(t,8)*1.3)*(1-g)+g*(t-21)*11}};
const coinL=t=>{const q=coinP(t),k=Math.max(.04,Math.abs(cos(q.a)));return pen().a(q.x,q.y,q.r*k,q.r,-Math.PI/2,TAU-Math.PI/2).e()};
const road=t=>pen().m(-60,1100).l(CX-40,470).l(CX+40,470).l(W+60,1100).e();
const recH=t=>lerp(90,900,cl(.28*sp(t,22.1,20)+.22*sp(t,22.5,20)+.25*sp(t,23.27,20)+.25*sp(t,23.57,20)));
const receipt=t=>{const x=1160,w=600,h=recH(t),q=pen().m(x-60,70).l(x,70,x,h);for(let i=0;i<=14;i++)q.l(x+w*i/14,h+(i%2?46:0));return q.l(x+w,70,x+w+60,70).e()};
const spir=(x,y,R0,R1,n,r)=>{const q=pen(),k=320;for(let i=0;i<=k;i++){const u=i/k,a=r+u*n*TAU,R=lerp(R0,R1,u);q.l(x+R*cos(a),y+R*sin(a))}return q.e()};
const think=t=>spir(lerp(1430,CX,sp(t,24.86)),lerp(540,720,sp(t,24.86)),8,lerp(400,290,sp(t,24.86))+20*pulse(t),4.5,-t*5);
const ringL=t=>pen().a(CX,CY,820+30*pulse(t),820+30*pulse(t),0,TAU).e();
const fil=t=>spir(1500,360,Math.max(12,290*(1-cl(io(t,26.2,1.1)*.98))),292,7,t*2);
const plusS=(x,y,a,b,r)=>trf(pen().m(-b,-a).l(b,-a,b,-b,a,-b,a,b,b,b,b,a,-b,a,-b,b,-a,b,-a,-b,-b,-b,-b,-a).e(),x,y,1,r);
const plus=t=>plusS(1450,540,390,125+18*pulse(t),(stp(t,9))*Math.PI/2);
const neck=t=>{const s=60*sin(t*5.2);return pen().m(250,-60).c(300,560,700+s*.5,820,CX+s,830).c(1220+s*.5,820,1620,560,1670,-60).e()};
// serpente: corre sul bordo attorno al testo
const SX=130,SY=110,SP=[[SX,SY],[W-SX,SY],[W-SX,H-SY],[SX,H-SY]],SLn=2*(W-2*SX)+2*(H-2*SY);
const perim=s=>{s=((s%SLn)+SLn)%SLn;const a=W-2*SX,b=H-2*SY;return s<a?[SX+s,SY]:s<a+b?[W-SX,SY+s-a]:s<2*a+b?[W-SX-(s-a-b),H-SY]:[SX,H-SY-(s-2*a-b)]};
const snS=t=>-300+stp(t,11)*0+ (t-29.6)*2350,snLn=t=>500+ 420*Math.max(0,Math.floor((t-29.7)/BEAT*2)/2);
const snake=t=>{const h=snS(t),L=snLn(t),o=[];for(let i=0;i<M;i++)o.push(perim(h-L*(1-i/(M-1))));return o};
const heartS=(x,y,s)=>trf(pen().m(0,-150).c(-60,-330,-400,-330,-400,-40).c(-400,150,-150,290,0,420).c(150,290,400,150,400,-40).c(400,-330,60,-330,0,-150).e(),x,y,s);
const heart=t=>heartS(1420,510,(1+.13*pulse(t))*(1-.12*xo(t,31.6,.2)));
const frR=t=>.16*xo(t,32.34,.4)*(1)+.03*sin(t*9);
const frame=t=>trf(pen().m(0,-330).l(-430,-330,-430,330,430,330,430,-330,0,-330).l(0,-430).e(),1390,590,1,frR(t));
const flameS=(t,x,y,s,k=0)=>{const a=30*sin(t*13+k),b=34*sin(t*17+1+k),d=26*sin(t*11+2+k);return trf(pen().m(0,380).c(-260,380,-370,150,-270,-40).c(-250,40,-210,70,-170,60).c(-240,-160+a,-90+a,-260,-60+b,-460+a).c(60,-330,60+d,-240,110,-130).c(150,-170,160,-210,150+d,-260+b).c(300,-90,340,60,280,190).c(230,330,120,380,0,380).e(),x,y,s)};
const flame=t=>flameS(t,1430,590,1.02+.05*pulse(t));
// fronte di fuoco a tutta larghezza
const front=(t,y,h,k)=>{const q=pen(),n=9;q.m(-80,y+h*.3);for(let i=0;i<n;i++){const x0=-80+i*(W+160)/n,w=(W+160)/n,z=h*(.65+.6*hash(i+k*7)+.22*sin(t*11+i*2.1+k)),l=38*sin(t*9+i+k);q.c(x0+w*.05,y+h*.1,x0+w*.35+l,y-z*.4,x0+w*.45+l,y-z).c(x0+w*.62+l*.5,y-z*.45,x0+w*.95,y-h*.05,x0+w,y+h*.3)}return q.e()};
const frY=t=>1010-70*sp(t,34.5)-50*sp(t,34.88)-40*sp(t,35.1);
const fireF=t=>front(t,frY(t),190,0);
const upY=t=>lerp(900,520,io(t,35.5,.9))-0;
const fireU=t=>front(t,lerp(850,-330,io(t,35.86,.62)),lerp(190,260,io(t,35.86,.3)),0);

// ---------- tempi della linea: [istante, forma, durata]
const KF=[[0,()=>line()],[.6,scales,.3],[1.36,neq,.34],[2.32,t=>ics(t,1500,540,1),.3],[3.06,t=>ics(t,420,540,-1),.3],[3.76,t=>shirt(t,1420,590),.36],[5.62,rags,.36],
 [7.38,eyeA,.36],[9.2,eyeB,.2],[10.98,()=>line(905),.2],[11.92,smile,.4],[13.64,box,.32],[15.48,clock,.34],[16.62,t=>glass(t),.3],[17.9,cloche,.34],[19.62,coinL,.34],[21.04,road,.42],[21.94,receipt,.36],
 [23.76,think,.36],[25.3,ringL,.24],[26.0,fil,.36],[27.54,plus,.36],[28.74,neck,.4],[29.48,snake,.36],[31.26,heart,.36],[32.12,frame,.3],[33.1,flame,.36],[34.18,fireF,.34],[35.94,fireU,.3],[36.76,()=>line(),.36]];
const lineK=(k,t)=>{const[a,f,d]=KF[k];const D=f(t);return k&&t<a+d?morph(lineK(k-1,t),D,t,a,d):D};
const lineAt=t=>{let k=KF.length-1;while(k&&KF[k][0]>t)k--;return lineK(k,t)};

// ---------- scene: sfondo, colore della linea, figure, testo
const pat=(k,t)=>{const o=stp(t)*60;if(k%4===0){for(let i=-14;i<16;i++)rect(900,i*80+o,1100,40,i&1?O:N)}
  else if(k%4===1){for(let i=0;i<14;i++)for(let j=0;j<14;j++)if((i+j)&1)rect(940+i*76,60+j*76+o%152,76,76,K)}
  else if(k%4===2){for(let i=0;i<13;i++)for(let j=0;j<13;j++)disc(940+i*84+(j&1)*42,50+j*80+o%160,27,B)}
  else{c.save();c.translate(1420,590);c.rotate(.7);for(let i=-12;i<12;i++)rect(-900,i*96+o,1800,48,i&1?S:B);c.restore()}};
const pbg=[S,N,O,N];
const num=(s,x,y,h,col,al=0,w=9999)=>{const n=nat(s,1)*h;type(word(s,x-n*al,y,n,h),col)};
const heat=k=>(t=>(X,Y)=>[X+k*sin(Y*.016-t*15)*.9,Y+k*.5*sin(X*.011+t*12)]);
const SC=[
{t:0,bg:B,ln:S,lw:22,x(t){T(t,'E F*NCULO',.05,90,230,1740,620,N,'slit',{out:.56,k:1});T(t,'ALLE TUE',.68,90,170,850,330,N,'cut');T(t,'MORALI',.88,90,560,850,350,O,'cut')}},
{t:1.36,bg:S,ln:B,lw:44,tr:'flood',x(t){T(t,'NON SIAMO',1.58,90,150,850,350,B,'roll');T(t,'UGUALI',1.9,90,560,850,370,B,'roll')}},
{t:2.32,bg:O,ln:B,lw:50,tr:'push',dx:1,x(t){T(t,'MAI',2.4,90,110,1000,470,K,'tall');T(t,'LO SAREMO',2.58,90,650,1000,310,K,'side')}},
{t:3.06,bg:K,ln:O,lw:50,tr:'push',dx:-1,x(t){T(t,'MAI',3.14,830,110,1000,470,N,'tall');T(t,'LO SIAMO STATI',3.28,830,650,1000,310,N,'side',{dir:1})}},
{t:3.76,bg:B,ln:N,lw:18,tr:'flood',f(t,P){const k=Math.max(0,bi(t)-8);inside(P.slice(24),()=>{fill(pbg[k%4]);pat(k,t)})},
  x(t){const o={out:4.76};T(t,'VESTITI',3.96,90,130,800,370,N,'thin',o);T(t,'DI GUCCI',4.44,90,570,800,380,O,'thin',o);T(t,'SIAM TROPPO',4.94,90,130,800,370,N,'roll');T(t,'PACCHIANI',5.34,90,570,800,380,S,'roll')}},
{t:5.62,bg:N,ln:B,lw:16,tr:'push',dx:1,f(t,P){inside(P.slice(0,M-NT),()=>{fill(O);for(let i=0;i<9;i++){c.save();c.translate(260+hash(i)*440,330+hash(i+9)*420);c.rotate(hash(i+3)*3);rect(-60,-50,120,100,i%3?S:B);c.restore()}for(let i=0;i<5;i++)disc(320+hash(i+20)*330,380+hash(i+31)*330,(18+34*hash(i))*sp(t,5.8+i*.2),N)})},
  x(t){const o={out:6.66,al:1};T(t,'VESTITI',5.72,1010,130,820,370,B,'cut',o);T(t,'DI STRACCI',6.18,1010,570,820,380,B,'cut',o);T(t,'MICA MI',6.76,1010,130,820,370,K,'up',{al:1});T(t,'APPREZZAVI',7.06,1010,570,820,380,O,'up',{al:1})}},
{t:7.38,bg:S,ln:B,lw:26,tr:'flood',f(t,P){eyeIn(P,CX+110*sin(stp(t)*1.6)*(1-sp(t,8.4)),lerp(860,610,sp(t,8.46,16)),B,t)},
  x(t){T(t,'SAI IMPARI',7.6,90,70,1740,300,B,'slit',{out:8.36});T(t,'A ALZARE',8.46,90,40,820,300,B,'up');T(t,'LO SGUARDO',9-.04,980,40,850,300,B,'up',{al:1})}},
{t:9.2,bg:O,ln:B,lw:26,tr:'push',dx:-1,f(t,P){const l=lookX(t);eyeIn(P,CX+330*l-330*sp(t,10.1,16)+240*l*(1-2*sp(t,10.1,16)),735,K,t)},
  x(t){const o={out:10.04};T(t,'LO SPOSTI',9.3,90,60,960,310,K,'side',{...o});T(t,'SEMPRE',9.74,1100,60,730,310,N,'side',{...o,al:1});T(t,'FINO A NON',10.14,90,60,960,310,K,'side',{dir:1});T(t,'VEDERE',10.86,1100,60,730,310*1,K,'slit',{al:1})}},
{t:10.96,bg:K,ln:O,lw:26,tr:'lid',x(t){domino(t)}},
{t:11.92,bg:S,ln:B,lw:34,tr:'split',f(t,P){const k=xo(t,12.7,.3);if(k>0){const g=225+40*sin(t*22);c.beginPath();c.moveTo(CX-70,815);c.bezierCurveTo(CX-70,815+g*1.25,CX+290,805+g*1.25,CX+290,790);c.fillStyle=O;c.fill()}const y=430,b=1-.92*Math.exp(-(((t-13.2)/.06)**2));for(const s of[-1,1]){c.save();c.translate(CX+s*330,lerp(490,545,k));c.scale(1,b*(1-.3*pulse(t)));disc(0,0,56,B);c.restore()}},
  x(t){T(t,'IO NEL MENTRE',12.1,90,90,1740,330,B,'thin',{out:12.68});const f=(X,Y)=>[X,Y+70*(((X-CX)/900)**2)*-1+14*sin(X*.01+t*20)];T(t,"SBEFFEGGIO",12.76,90,110,1080,330,B,'side',{fn:f});T(t,"'STA VITA",13.32,1230,110,600,330,B,'side',{fn:f,dir:1,al:1})}},
{t:13.64,bg:B,ln:O,lw:34,tr:'flood',x(t){T(t,'SÌ PERCHÉ',13.86,90,190,840,310,N,'cut',{out:14.36});T(t,'LA VITA',14.18,90,580,840,370,S,'cut',{out:14.36});T(t,'NON CI HA',14.54,90,130,840,270,N,'roll');T(t,'DATO',14.9,90,460,840,250,N,'roll');
  const p=t-15.12;if(p>0)type(word('NIENTE',90,770,840,220,{wf:(u,i)=>cl(1.25-p*4+u*.5)*1}),S)}},
{t:15.48,bg:N,ln:K,lw:26,tr:'push',dx:1,f(t){const x=1420,y=540,a=hA(t),u=io(t,15.6,1.1)*2;c.beginPath();c.moveTo(x,y);c.arc(x,y,345,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,u));c.fillStyle=O;c.fill();if(u>1){c.beginPath();c.moveTo(x,y);c.arc(x,y,345,-Math.PI/2,-Math.PI/2+TAU*(u-1));c.fillStyle=S;c.fill()}for(let i=0;i<12;i++){const q=i*TAU/12;c.beginPath();c.moveTo(x+300*cos(q),y+300*sin(q));c.lineTo(x+335*cos(q),y+335*sin(q));c.strokeStyle=K;c.lineWidth=12;c.stroke()}},
  x(t){T(t,'PRIMA',15.58,90,110,790,250,B,'up');T(t,'CAMPAVO',15.88,90,415,790,250,K,'up');T(t,'NEL TURNO',16.34,90,720,790,250,B,'up')}},
{t:16.62,bg:O,ln:B,lw:26,tr:'iris',f(t,P){const y=lerp(960,230,cl(.4*sp(t,16.8)+.3*sp(t,17.26)+.3*sp(t,17.64)));inside(P,()=>{c.beginPath();c.moveTo(1200,1100);for(let x=1200;x<=1920;x+=20)c.lineTo(x,y+24*sin(x*.017+t*13));c.lineTo(1920,1100);c.fillStyle=B;c.fill();for(let i=0;i<3;i++){c.save();c.translate(1500+i*85,y+55+i%2*100);c.rotate(.5*sin(t*4+i*2)+i);c.fillStyle=S;c.fillRect(-52,-52,104,104);c.restore()}})},
  x(t){['up','roll','slit'];T(t,'CAMPARI',16.84,70,70,1180,280,K,'side');T(t,'CAMPARI',17.28,70,400,1180,280,N,'side',{dir:-1});T(t,'CAMPARI',17.68,70,730,1180,280,K,'side')}},
{t:17.9,bg:K,ln:S,lw:22,tr:'push',dy:1,f(t){flip(t,()=>{const y=dy_(t),h=DH*sp(t,18.55,20);c.beginPath();c.moveTo(CX-430,y-14);c.bezierCurveTo(CX-430,y-h*1.25,CX-60,y-h-14,CX,y-h-14);c.bezierCurveTo(CX+60,y-h-14,CX+430,y-h*1.25,CX+430,y-14);c.fillStyle=B;c.fill()})},
  x(t){flip(t,()=>{T(t,'TORNAVO',18.02,90,80,850,290,N,'thin',{out:19});T(t,'A SERVIRE',18.44,980,80,850,290,O,'thin',{al:1,out:19})});T(t,'CHE MI',19.04,560,330,800,190,N,'slit',{al:.5});
   if(t>19.26){const ls=word('CAPPOTTAVO',90,620,1740,400,{wf:breath(t)});type(ls,O,(X,Y,l)=>{const r=Math.PI*(1-io(t,19.26+l.i*.028,.24)),C=cos(r),Z=sin(r),k=xo(t,19.26,.1);X-=l.x;Y-=l.y;return[l.x+(X*C-Y*Z)*k,l.y+(X*Z+Y*C)*k]})}}},
{t:19.62,bg:S,ln:B,lw:20,tr:'spill',f(t){coin(t)},x(t){T(t,'PRENDEVO',19.86,90,110,780,250,B,'cut');T(t,'DUE EURO',20.34,90,415,780,250,K,'cut');T(t,'BUCATI',20.8,90,720,780,250,B,'cut')}},
{t:21.04,bg:B,ln:N,lw:20,tr:'split',f(t,P){c.beginPath();c.moveTo(-60,1100);c.lineTo(CX-40,470);c.lineTo(CX+40,470);c.lineTo(W+60,1100);const g=xo(t,21.04,.4);c.save();c.globalAlpha=1;c.clip();rect(0,lerp(1100,470,g),W,700,K);for(let i=0;i<9;i++){const z=((i+(t-21)*7)%9)/9,q=z*z,y=470+q*640,w=6+q*70;rect(CX-w/2,y,w,q*90,O)}c.restore();coin(t)},
  x(t){T(t,'BUTTATI',21.2,90,70,900,320,N,'side');T(t,'PER STRADA',21.58,1040,70,790,320,O,'side',{dir:1,al:1})}},
{t:21.94,bg:O,ln:K,lw:16,tr:'push',dy:-1,f(t,P){area(P,N);inside(P,()=>{const h=recH(t),tot=Math.floor(2000*io(t,22.3,1.5));for(let i=0;i<9;i++){const y=130+i*68+(h-900)*0;rect(1210,y+8,[190,250,150,220,270,170,240,200,260][i],22,i%3===1?O:B);num(String([20,45,110,80,250,35,400,160,900][i]),1710,y,36,K,1)}rect(1210,745,500,10,K);num('€ '.trim()+tot,1710,775,84,K,1)})},
  x(t){const o={out:23.12};T(t,'ORA CON',22.08,90,140,880,360,K,'roll',o);T(t,'PERMESSO',22.52,90,570,880,370,N,'roll',o);T(t,'COMPRO',23.3,90,140,880,360,K,'tall');T(t,'E SPENDO',23.6,90,570,880,370,B,'tall')}},
{t:23.76,bg:K,ln:S,lw:34,tr:'flood',f(t){tunnel(t)},x(t){T(t,'FINCHÉ',23.98,90,190,800,310,N,'thin',{out:24.8});T(t,'PENSO',24.52,90,580,800,350,S,'thin',{out:24.8});buco(t)}},
{t:26.0,bg:N,ln:O,lw:44,tr:'flood',x(t){T(t,'CHE COSÌ',26.22,90,150,980,230,K,'cut');T(t,'LO',26.82,90,420,460,210,K,'cut');const p=t-27.06;if(p>0)type(word('RIEMPIO',90,690,1740,320,{wf:u=>cl(p*3.4-u*.55)}),B)}},
{t:27.54,bg:S,ln:B,lw:26,tr:'iris',f(t,P){const e=io(t,28.74,.4);if(e<=0)area(P,O);else{const q=neck(t)[150];plusFill(lerp(1450,q[0],e),lerp(540,q[1]+110,e),lerp(390,95,e),lerp(125,30,e),.35*sin(t*5.2)*e,t)}},ch:1,
  x(t){T(t,'CHE COSA',27.76,90,110,800,250,B,'side',{out:28.62});T(t,'HO',28.08,90,415,800,250,B,'side',{out:28.62});T(t,'DI PIÙ',28.24,90,750,800,240,K,'side',{out:28.62});T(t,'SE IO',28.8,560,170,800,330,B,'slit',{al:.5})}},
{t:29.48,bg:K,ln:S,lw:58,tr:'flood',f(t){for(let x=SX;x<=W-SX+1;x+=(W-2*SX)/22)for(const y of[SY,H-SY])disc(x,y,6,N);for(let y=SY;y<=H-SY+1;y+=(H-2*SY)/12)for(const x of[SX,W-SX])disc(x,y,6,N);const h=snS(t);for(let i=0;i<6;i++){const s=1150+i*1037*.9;if(s>h){const q=perim(s),r=34*(1+.3*pulse(t))*sp(t,29.6);rect(q[0]-r,q[1]-r,2*r,2*r,O)}}},
  g(t,P){const a=P[M-1],b=P[M-6],r=Math.atan2(a[1]-b[1],a[0]-b[0]);if(t<29.92)return;c.save();c.translate(a[0],a[1]);c.rotate(r);disc(6,-15,9,K);disc(6,15,9,K);c.restore()},
  x(t){const o={out:30.76,al:.5};T(t,'IL GIOCO',29.7,270,230,1380,280,N,'cut',o);T(t,'MI HA',30.34,270,570,420,270,N,'cut',o);T(t,'F*TTUTO',30.54,750,570,900,270,O,'cut',o);T(t,'DA TEMPO',30.92,270,260,1380,540,S,'tall',{al:.5})}},
{t:31.26,bg:O,ln:K,lw:26,tr:'iris',f(t,P){area(P,B);},g(t){for(let i=0;i<5;i++){const p=xo(t,31.56+i*.03,.16),x=1060+i*180;if(p>0)rect(x-20,-60+(p-1)*1200,40,1200,K)}for(const y of[150,900]){const p=xo(t,31.72,.16);if(p>0)rect(980+(1-p)*1000,y,900,40,K)}},
  x(t){T(t,'MI BLOCCANO',31.48,90,150,830,360,N,'slit');T(t,'IL CUORE',31.9,90,570,830,370,K,'slit')}},
{t:32.12,bg:S,ln:B,lw:36,tr:'push',dx:1,f(t,P){paint(t)},x(t){T(t,'NE PERDERÀ',32.22,90,190,770,300,B,'roll');T(t,"L'ARTE",32.82,90,560,770,400,O,'roll',{c:1})}},
{t:33.1,bg:B,ln:N,lw:20,tr:'flood',f(t,P){const e=1-io(t,34.18,.3);area(P,O);if(e>0){area(flameS(t,1430,690,.7*e,1),N);area(flameS(t,1430,790,.42*e,2),S)}},
  x(t){T(t,'HO UN',33.34,90,120,800,260,N,'up',{out:34.12});T(t,'FUOCO',33.8,90,440,800,310,O,'up',{out:34.12});T(t,'CHE',34,90,810,800,170,N,'up',{out:34.12})}},
{t:34.18,bg:B,ln:N,lw:20,f(t,P){fuoco(t,P,frY(t))},x(t){const o={out:34.88,fn:heat(13)(t)};T(t,'MI BRUCIA',34.18,90,80,1740,270,N,'slit',o);T(t,'DENTRO',34.58,90,400,1740,270,O,'slit',o);const u={out:35.52,fn:heat(17)(t)};T(t,'CHE MI',34.94,90,70,700,210,N,'slit',u);T(t,'UCC*DERÀ',35.16,90,310,1740,250,S,'slit',u)}},
{t:35.5,bg:B,ln:N,lw:20,f(t,P){fuoco(t,P,lerp(850,-330,io(t,35.86,.62)))},x(t){T(t,'SE CONTINUA AD',35.6,90,60,1740,250,N,'cut',{out:36.0,fn:heat(10)(t)});
  if(t>36.1){const p=xo(t,36.14,.62),h=lerp(120,860,p),ls=word('ALZARSI',90,980-h,1740,h,{mx:2,wf:breath(t)});type(ls,K,heat(14)(t))}}},
{t:36.78,bg:B,ln:S,lw:22,tr:'line',x(t){const p=sp(t,36.86,20)*(1-xi(t,37.62,.2));if(p>.01){c.save();c.beginPath();c.rect(0,0,W,CY-8);c.clip();type(word('22',210,CY-50-330*p+(1-p)*30,400,330,{al:1,wf:breath(t)}),O);type(word('SIMBA',660,CY-50-330*p+(1-p)*30,1050,330,{wf:breath(t)}),N);c.restore()}}}
];
// ---------- figure
function eyeIn(P,x,y,col,t){area(P,N);inside(P,()=>{disc(x,y,215+16*pulse(t),col);disc(x,y,110-18*pulse(t),col===B?O:B);disc(x+70,y-80,36,N)})}
function domino(t){const ls=word('CONSEGUENZE',110,410,1600,480,{al:0,wf:()=>1}),n=ls.length;
  type(ls,N,(X,Y,l)=>{const i=l.i,q=xo(t,11.08+i*.0,.2),h=11.44+i*.045,u=cl((t-h)/.2),mxa=i===n-1?1.3:.92,r=mxa*u*u,px=l.x+l.w*.42,py=l.by;const s=.25+.75*q;X=px+(X-px);Y=py+(Y-py)*s;
    const dx=X-px,dy=Y-py;return[px+dx*cos(r)-dy*sin(r)*1,py+dx*sin(r)*.55+dy*cos(r)]})}
function flip(t,g){const r=fr(t);c.save();c.translate(CX,CY);c.rotate(r);const s=fs(t);c.scale(s,s);c.translate(-CX,-CY);g();c.restore()}
function coin(t){const q=coinP(t),k=cos(q.a),z=sin(q.a),th=q.r*.24,n=14;const el=(dx,col)=>{c.beginPath();c.ellipse(q.x+dx,q.y,Math.max(2,q.r*Math.abs(k)),q.r,0,0,TAU);c.ellipse(q.x+dx,q.y,Math.max(1,q.r*.3*Math.abs(k)),q.r*.3,0,0,TAU,true);c.fillStyle=col;c.fill('evenodd')};
  const d=k<0?-1:1;for(let i=n;i>0;i--)el(z*th*i/n*d,t>21.04?S:B);el(0,O);c.beginPath();c.ellipse(q.x,q.y,Math.max(2,q.r*.68*Math.abs(k)),q.r*.68,0,0,TAU);c.ellipse(q.x,q.y,Math.max(1,q.r*.3*Math.abs(k)),q.r*.3,0,0,TAU,true);c.fillStyle=N;c.fill('evenodd');
  if(Math.abs(k)>.15){for(let i=0;i<12;i++){const a=i*TAU/12+t;c.save();c.translate(q.x+cos(a)*q.r*.84*Math.abs(k),q.y+sin(a)*q.r*.84);c.scale(Math.abs(k),1);disc(0,0,q.r*.045,K);c.restore()}}}
function tunnel(t){if(t<25.58)return;const e=Math.pow(150,io(t,25.58,.26)-1),ph=(t-25.4)*3.2,col=[B,O,S,N];for(let i=9;i>=0;i--){const u=i-(ph%1)*-1,r=560*Math.pow(1.32,u)*e,k=((i-Math.floor(ph))%4+4)%4;disc(CX,CY,r,col[k])}disc(CX,CY,560*e,K)}
function buco(t){T(t,'CHE OGNI',24.98,CX-870,90,1740,240,N,'cut',{out:25.24});
  if(t>25.4&&t<25.86){const p=xo(t,25.38,.16),z=Math.pow(60,io(t,25.56,.28)),ls=word('BUCO',90,200,1740,680,{al:.5,wf:()=>.62}),o=ls[3];
    if(z<59)type(ls,S,(X,Y)=>{Y=CY+(Y-CY)*p;return[lerp(o.x,CX,xo(t,25.54,.2))+(X-o.x)*z,CY+(Y-CY)*z]})}
  T(t,'DENTRO',25.8,CX-500,CY-150,1000,300,N,'thin',{al:.5})}
function plusFill(x,y,a,b,r,t){area(plusS(x,y,a,b,r),O);ink(plusS(x,y,a,b,r),B,12,1)}
function paint(t){const r=frR(t),d=xi(t,32.4,.75)*760;c.save();c.translate(1390,590);c.rotate(r);c.beginPath();c.rect(-430,-330,860,660);c.fillStyle=N;c.fill();c.clip();
  // il quadro cola via, una colonna alla volta
  for(let i=0;i<20;i++){const x=-430+i*43,s=d*(.6+.8*hash(i+4));c.save();c.beginPath();c.rect(x,-330+s,43.6,660);c.clip();c.translate(0,s);rect(-430,-330,860,660,O);disc(130,-60,150,N);c.beginPath();c.moveTo(-430,120);c.lineTo(-190,-150);c.lineTo(30,130);c.lineTo(210,-20);c.lineTo(430,170);c.lineTo(430,330);c.lineTo(-430,330);c.fillStyle=B;c.fill();rect(-430,210,860,120,S);c.restore()}c.restore()}
function fuoco(t,P,y){const f=(Q,col)=>{c.beginPath();Q.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineTo(W+90,2400);c.lineTo(-90,2400);c.fillStyle=col;c.fill()};
  f(P,O);f(front(t,y+170,190,1),N);f(front(t,y+330,170,2),S);if(t>35.5){f(front(t,y+500,200,3),O)}}

// ---------- montaggio
const body=(s,t,P)=>{fill(s.bg);if(s.f)s.f(t,P)};
function stroke(s,t,P){if(s.ch&&t>28.74){const e=io(t,28.74,.4);ink(P,s.ln,lerp(s.lw,8,e));for(let i=4;i<M;i+=7){const a=P[i-3],b=P[Math.min(M-1,i+3)],r=Math.atan2(b[1]-a[1],b[0]-a[0]);c.save();c.translate(P[i][0],P[i][1]);c.rotate(r);c.beginPath();c.ellipse(0,0,24*e,(i%2?17:7)*e,0,0,TAU);c.strokeStyle=s.ln;c.lineWidth=9;c.stroke();c.restore()}}
  else ink(P,s.ln,s.lw*(1+.18*pulse(t)));if(s.g)s.g(t,P)}
function draw(t){
  let k=SC.length-1;while(k&&SC[k].t>t)k--;const s=SC[k],o=SC[k-1],P=lineAt(t),D=s.tr==='flood'||s.tr==='iris'?.25:.3,u=o&&s.tr?cl((t-s.t)/D):1;
  const all=q=>{body(q,t,P);if(q.g)q.g(t,P);q.x(t)};
  if(u>=1){body(s,t,P);stroke(s,t,P);s.x(t);return}
  const e=xi(t,s.t,D),x=xo(t,s.t,D),m=io(t,s.t,D);
  if(s.tr==='push'){const dx=(s.dx||0)*W,dy=(s.dy||0)*H;c.save();c.translate(-dx*m,-dy*m);all(o);c.restore();c.save();c.translate(dx*(1-m),dy*(1-m));c.beginPath();c.rect(0,0,W,H);c.clip();body(s,t,P);s.x(t);c.restore();stroke(s,t,P);return}
  if(s.tr==='split'){body(s,t,P);stroke(s,t,P);s.x(t);for(const g of[-1,1]){c.save();c.translate(0,g*H*.62*m);c.beginPath();c.rect(0,g<0?0:CY,W,CY);c.clip();all(o);c.restore()}return}
  all(o);
  const nw=()=>{body(s,t,P)};
  if(s.tr==='flood'){const w=s.lw*Math.pow(4600/s.lw,u*u*.4+u*.6);if(u<.98){ink(P,s.bg,w)}else nw();if(s.f&&u>.4){c.save();s.f(t,P);c.restore()}}
  else if(s.tr==='iris'){let X=0,Y=0;P.forEach(q=>{X+=q[0]/M;Y+=q[1]/M});const z=Math.pow(26,u);c.save();way(P.map(q=>[X+(q[0]-X)*z,Y+(q[1]-Y)*z]),1);c.clip();fill(s.bg);c.restore();if(u>.9)fill(s.bg);if(s.f)s.f(t,P)}
  else if(s.tr==='lid'){const y=lerp(730,540,x);rect(0,-10,W,(730+10)*x,s.bg);rect(0,lerp(H+10,730,x),W,H,s.bg)}
  else if(s.tr==='spill'){c.save();c.beginPath();c.moveTo(0,0);for(let i=0;i<=24;i++)c.lineTo(i*80,(H+260)*m-130+70*sin(i*.7+t*12)*(1-m)-(i%5)*50*(1-m));c.lineTo(W,0);c.clip();nw();c.restore()}
  else if(s.tr==='line'){const y=lerp(0,CY,x);rect(0,-10,W,y+10,s.bg);rect(0,H-y,W,y+10,s.bg)}
  stroke(s,t,P);s.x(t)}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;main.globalCompositeOperation='source-over';
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}
  const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
