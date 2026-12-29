const L=80,FW=1760;
const lens=(P,h)=>s=>h*Math.pow(Math.max(0,sin(Math.PI*s)),.75);
// bocca-cerniera: labbra, dentini, lingua
function mouth(x,y,w,h,cur,t,lip,ins,tong,z=1){const P=pathF(u=>[x-w+2*w*u,y+cur*4*u*(1-u)]),f=lens(P,h);
  if(h>4){gapPath(P,f);c.fillStyle=ins;c.fill();if(tong){c.save();gapPath(P,f);c.clip();c.beginPath();c.ellipse(x+w*.1*sin(t*9),y+cur+h*.95,w*.5,h*.8,0,0,7);c.fillStyle=tong;c.fill();c.restore()}}
  zip(P,f,null,{z,tc:N,tp:lip})}
const lipsP=(x,y,s,r,col,k)=>at(x,y,s,r,()=>{c.beginPath();c.moveTo(-200,0);c.bezierCurveTo(-140,-60,-90,-120,-50,-112);c.bezierCurveTo(-25,-108,-10,-90,0,-82);c.bezierCurveTo(10,-90,25,-108,50,-112);c.bezierCurveTo(90,-120,140,-60,200,0);c.bezierCurveTo(130,90,70,130,0,130);c.bezierCurveTo(-70,130,-130,90,-200,0);c.fillStyle=col;c.fill();zip(pathF(u=>[-175+350*u,14*sin(u*TAU)*1-12*sin(u*Math.PI)]),lens(0,k),null,{z:.7,tc:N,tp:null})});
const heartP=(x,y,s,col)=>{c.beginPath();c.moveTo(x,y-150*s);c.bezierCurveTo(x-60*s,y-330*s,x-400*s,y-330*s,x-400*s,y-40*s);c.bezierCurveTo(x-400*s,y+150*s,x-150*s,y+290*s,x,y+420*s);c.bezierCurveTo(x+150*s,y+290*s,x+400*s,y+150*s,x+400*s,y-40*s);c.bezierCurveTo(x+400*s,y-330*s,x+60*s,y-330*s,x,y-150*s);c.closePath();c.fillStyle=col;c.fill()};
function jacket(x,y,s,t){const p=io(t,9.0,.75);at(x,y,s*(1+.03*pulse(t)),0,()=>{
  for(const g of[-1,1])for(let i=0;i<5;i++)at(g*(265+i*26),-215+i*112,1,g*-.2,()=>rr(-88,-62,176,124,56,i&1?Q:C));
  const op=v=>90*Math.max(0,1-p*1.0)*Math.max(0,1-v*.9)+0;for(const g of[-1,1])for(let i=0;i<6;i++){const v=i/5,o=130*(1-p)*(1-v*.55);rr(g>0?o+4:-250-o,-300+i*112,246,120,54,i&1?Q:C)}
  for(const g of[-1,1])rr(g>0?6+130*(1-p):-166-130*(1-p),-392,160,106,50,A);
  const P=[[0,372],[0,-370]];zip(P,u=>130*(1-p)*(1-(1-u)*.55)*(u>p?1:.0),p,{z:.9,tc:N,sc:M,sk:K,tp:null})})}
// boccetta: scatola 3D che gira
function bottle(x,y,t){const r=stp(t,7)*.9+t*.5,w=150,h=250,d=95,C1=cos(r),S1=sin(r),pr=(X,Y,Z)=>{const a=X*C1+Z*S1,b=-X*S1+Z*C1,k=1100/(1100+b);return[x+a*k,y+(Y-b*.22)*k,b]};
  const box=(w,h0,h1,d,cols)=>{const F=[[[-w,-d],[w,-d],0],[[w,-d],[w,d],1],[[w,d],[-w,d],0],[[-w,d],[-w,-d],1]].map(([a,b,k])=>{const q=[pr(a[0],h0,a[1]),pr(b[0],h0,b[1]),pr(b[0],h1,b[1]),pr(a[0],h1,a[1])];return{q,k,z:(q[0][2]+q[1][2])/2}}).sort((a,b)=>b.z-a.z).slice(2);
    poly([pr(-w,h0,-d),pr(w,h0,-d),pr(w,h0,d),pr(-w,h0,d)],cols[2]);for(const f of F){poly(f.q,cols[f.k]);if(cols[3]&&!f.k){const m=(u,v)=>[lerp(lerp(f.q[0][0],f.q[1][0],u),lerp(f.q[3][0],f.q[2][0],u),v),lerp(lerp(f.q[0][1],f.q[1][1],u),lerp(f.q[3][1],f.q[2][1],u),v)];poly([m(.16,.3),m(.84,.3),m(.84,.78),m(.16,.78)],cols[3])}}};
  box(w,-60,-60+h*1.75,d,[C,Q,N,N]);box(48,-130,-60,48,[M,'#5FC9A3',N]);const k=14*Math.exp(-Math.max(0,((t-11.1)%.6))*9);box(78,-250+k,-130+k,60,[N,M,'#FFFFFF'])}
const spray=(x,y,t,t0)=>{for(let i=0;i<4;i++){const u=xo(t,t0+i*.07,.4);if(u<=0)continue;const r0=u*(300+i*330),b=150*(1-.55*u);c.beginPath();c.arc(x,y,r0,-.62,.62);c.strokeStyle=['#5A2069',G,'#5A2069',G][i];c.lineWidth=b*u;c.lineCap='round';c.stroke()}};
function face(x,y,r,t,col,i){const k=cl(sp(t,16.28+i*.07,22));at(x,y+(1-k)*700,1+.05*pulse(t),.1*sin(stp(t)*2+i*2),()=>{disc(0,0,r,col);const bl=((bi(t*1)+i)%3===0)?1-.9*Math.exp(-(((bp(t)-.4)/.09)**2)):1;for(const g of[-1,1]){c.save();c.translate(g*r*.36,-r*.28);c.scale(1,bl);disc(0,0,r*.12,K);c.restore()}
  mouth(0,r*.12,r*.62,r*(.05+.17*h2(t+i*.1))*cl((t-16.55)*6),r*.34,t,K,A,C,r/300)})}
const tape=x=>x;
// ---------- scene: [istante, sfondo, disegno, passaggio, durata]
const S=[
[-1,C,t=>{}],
[.0001,M,t=>{for(let i=0;i<13;i++){const x=70+i*148,e=sp(t,.40+hash(i)*.12,9),h=(170+430*hash(i*3+1))*e+1500*xi(t,.42+.08*hash(i),.4);if(t>.36)rr(x-46,870,92+40*xi(t,.5,.3),h,46,A)}
   T(t,'LASCIO',.0,L,70,FW,400,A,'patch',{out:.37,d:.16});T(t,'IL MIO',.41,L,70,FW,300,A,'pull',{out:.9});T(t,'SANGUE',.52,L,430,FW,470,A,'fold',{bk:C,out:.9})},'h'],
[.66,A,t=>{T(t,'PARLI',.74,L,60,FW,360,M,'drop',{out:1.04});T(t,'LA LINGUA',1.09,L,60,FW,360,C,'pull',{out:1.46});T(t,'CHE CONOSCE',1.52,L,60,FW,360,N,'zip',{zs:M});
   const w=t<1.05?h2(t*1):.55+.45*h2(t);mouth(CX,770,820,40+185*w,-30+60*sin(t*5),t,C,K,t>1.0?M:null,1.7)},'drip'],
[2.1,C,t=>{const ro=io(t,2.78,.26)-io(t,3.44,.26);c.save();c.translate(lerp(1480,CX,ro),300);c.rotate(-ro*1.2);c.scale(.63,.63);c.translate(-1430,-540);const u=(t-2.1)*.62,P=pathF(a=>[1430+330*cos(-Math.PI/2+a*TAU),540+330*sin(-Math.PI/2+a*TAU)],90),s=u%1,f=a=>a<s?70*Math.pow(sin(Math.PI*cl(a/Math.max(s,.01))),.6)*cl(s*5):0;
   disc(1430,540,455+14*pulse(t),A);c.beginPath();c.arc(1430,540,330,-Math.PI/2,-Math.PI/2+TAU*s);c.lineWidth=120;c.strokeStyle=M;c.lineCap='butt';c.stroke();zip(P,f,s,{z:1.25,tc:N,sc:C,sk:K});disc(1430,540,130-40*h2(t),C);c.restore();
   T(t,'STO',2.24,L,70,960,470,A,'patch',{out:2.78});T(t,'ASPETTANDO',2.4,L,630,FW,390,K,'unroll',{out:2.78});T(t,"L'IMPORTANTE",2.84,L,630,FW,390,N,'zip',{out:3.44,zc:A,zs:M});T(t,"DI 'STA",3.5,L,70,960,470,A,'pull',{out:3.96});T(t,'VITA',3.66,L,630,FW,390,N,'fold',{bk:A,out:3.96})},'v'],
[3.88,A,t=>{T(t,'IN',4.04,L,70,330,300,N,'patch',{out:4.5});if(t>3.99&&t<4.56){const p=xo(t,3.99,.26),q=xi(t,4.46,.1),ls=sub(word('PELLICCIA',L+20,430-30*0,FW-40,500));c.save();c.translate(0,680);c.scale(1,p*(1-q));c.translate(0,-680);fur(ls,Q,t,115);type(ls,C,t,{pf:2.6});fur(ls,C,t+.3,72);type(ls,N,t,{pf:.35});c.restore()}
   T(t,'DI',4.58,L,70,330,300,N,'patch');T(t,'CAMOSCIO',4.62,L,430,FW,520,C,'unroll',{st:A});if(t>4.62){const e=xo(t,4.62,.4);c.setLineDash([46,30]);c.lineDashOffset=-stp(t,10,.3)*76;c.lineCap='round';c.lineWidth=12;c.strokeStyle=M;c.beginPath();c.moveTo(470,220);c.lineTo(470+1370*e,220);c.stroke();c.setLineDash([])}},'d'],
[5.2,M,t=>{const o={out:5.86};T(t,'PER CHI',5.34,L,90,850,400,A,'pull',o);T(t,'MI ODIA',5.66,L,570,850,420,K,'drop',o);T(t,'DUE',5.92,L,90,850,400,A,'patch');T(t,'BACI',6.04,L,570,850,420,A,'patch',{r:.14});
   const k=(x,y,s,r,col,a)=>{const e=xo(t,a,.2);if(t>a)lipsP(x,y,s*lerp(2.2,1,e),r,col,6+58*(1-xo(t,a+.05,.3))+22*h2(t))};k(1330,330,1.5,-.2,A,5.88);k(1540,760,1.65,.16,C,6.1);if(t<5.95)mouth(1420,540,380,26+30*h2(t),-90,t,A,K,null,1.3)},'v'],
[6.26,A,t=>{const o=io(t,7.02,.3),P=[[-60,540],[W+60,540]],w=s=>620*o*1+0;fill(M);T(t,'SOTTO',7.12,L,220,FW,640,A,'patch',{r:0});
   for(const g of[-1,1]){c.save();c.beginPath();c.rect(-10,g<0?-10-500*o:CY+500*o,W+20,CY+10);c.clip();fill(A);c.translate(0,g*500*o);T(t,'PERCHÉ',6.42,L,50,FW,400,N,'drop');T(t,'MI AMANO',6.67,L,630,FW,390,C,'pull');c.restore()}
   zip(P,s=>500*o,lerp(-.1,1.1,io(t,6.9,.36)),{z:1.3,tc:N,tp:G,sc:C})},'d2'],
[7.62,C,t=>{const e=io(t,8.26,.2),s=lerp(.86,1.55,e)*(1+.06*pulse(t)),x=lerp(1430,CX,e),y=lerp(500,60+36*h2(t),e);heartP(x,y,s,A);zip([[x,y-150*s],[x,y+415*s]],lens(0,(18+60*h2(t))*s),lerp(.05,.95,sp(t,7.7,7)),{z:1.1,tc:N,sc:M});
   const o={out:8.24};T(t,'PER CHI',7.77,L,90,850,400,A,'patch',o);T(t,'MI AMA',8.02,L,570,850,420,N,'patch',o);const q=lerp(1.2,.95,h2(t));T(t,'STO SOTTO',8.35,L,1035-200*q,FW,200*q,K,'pull',{mx:3})},'v'],
[8.74,N,t=>{jacket(1430,560,1.06,t);T(t,'PRESTO',8.92,L,270,850,540,A,'pull',{out:9.16});T(t,'IL MIO',9.17,L,70,850,300,A,'unroll');T(t,'NUOVO',9.3,L,400,850,300,C,'pull');T(t,'GIUBBOTTO',9.51,L,730,850,300,K,'patch',{mn:.5})},'h'],
[9.94,M,t=>{T(t,'PRIMA',10.08,L,70,FW,330,A,'drop');const e=xo(t,10.44,.26);if(t>10.44){const w=1700*e;c.save();c.translate(CX,740);c.rotate(-.035+.012*sin(t*6));rr(-w/2,-260,w,520,26,A);for(const g of[-1,1]){c.setLineDash([30,20]);c.lineWidth=9;c.strokeStyle=C;c.beginPath();c.moveTo(g*(w/2-34),-230);c.lineTo(g*(w/2-34),230);c.stroke();c.setLineDash([])}c.save();c.beginPath();c.rect(-w/2,-260,w,520);c.clip();type(word('ALCOTT',-730,-170,1460,340),N,t);c.restore();c.restore()}},'d'],
[10.92,A,t=>{const e=io(t,11.62,.22);spray(560,330,t,11.18);if(t>11.7)spray(560-240*e,330-90*e,t,11.72);at(lerp(420,300,e),lerp(560,350,e),lerp(1.05,.78,e),0,()=>bottle(0,0,t));
   const o={out:11.66};T(t,'PER IL',11.09,860,150,980,340,N,'pull',o);T(t,'PROFUMO',11.3,860,560,980,360,N,'unroll',o);T(t,'DI',11.74,760,200,600,380,C,'pull');T(t,'ABERCROMBIE',11.82,L,700,FW,330,N,'zip',{zs:C})},'v'],
[12.6,C,t=>{const y=lerp(700,0,io(t,12.75,.5)),P=[[1370,1120+y*.4],[1370,250+y*.4]],s=io(t,12.72,.5);poly([[820,1120],[1370,190+y*.4],[1920,1120]],A);poly([[1240,410+y*.4],[1370,190+y*.4],[1500,410+y*.4],[1440,370+y*.4],[1370,440+y*.4],[1300,370+y*.4]],N);
   const P2=[[1370,1120],[1370,470+y*.4]],f=u=>u<s?(s-u)*230:0;gapPath(P2,f);c.fillStyle=M;c.fill();zip(P2,f,s,{z:1.15,tc:N,sc:M});
   T(t,'MO AL',12.77,L,90,900,400,A,'drop');T(t,'TOP',12.98,L,570,760,430,N,'patch',{r:0})},'d'],
[13.26,K,t=>{const n=24,w=W/n;for(let i=0;i<n;i++){const v=.5+.5*sin(i*1.7+stp(t,12,.3)*2.4)*cos(i*.6+stp(t,12,.3)),h=60+190*v;rr(i*w+7,-40,w-14,h+40,30,[M,C,G][i%3]);rr(i*w+7,H-h*1.0,w-14,h+60,30,[C,G,M][i%3])}
   T(t,'FARE',13.42,L,300,690,480,N,'pull');T(t,'MUSICA',13.6,850,300,990,480,N,'pull',{al:1,dir:-1})},'h'],
[13.94,M,t=>{const e=sp(t,14.3,14);at(1450,520,.9+.35*e+.03*pulse(t),.5+.05*sin(t*4),()=>{c.beginPath();c.moveTo(0,-430);c.bezierCurveTo(330,-250,330,200,0,400);c.bezierCurveTo(-330,200,-330,-250,0,-430);c.fillStyle=A;c.fill();const P=[[0,480],[0,-400]],s=io(t,14.38,.5),f=u=>u<s?110*Math.pow(sin(Math.PI*cl(u/Math.max(.01,s))),.7)*s:0;gapPath(P,f);c.fillStyle=C;c.fill();zip(P,f,s,{z:1.05,tc:N,sc:M})});
   T(t,'E PURE',14.08,L,300,900,460,A,'patch',{out:14.36});T(t,'ECO',14.42,L,90,860,400,A,'unroll');T(t,'FRIENDLY',14.62,L,570,960,430,K,'zip',{zc:A,zs:C})},'v'],
[15.02,N,t=>{const v=[.3,.42,.38,.6,.55,.8,1];const o=1-io(t,15.62,.26);v.forEach((q,i)=>{const h=660*q*sp(t,15.14+i*.04,16)*(1+.05*h2(t));rr(120+i*246,1130-h,206,h,30,i===6?C:i&1?M:A)});T(t,'BUSINESS',15.17,L,60,FW,330,A,'drop');
   if(t>15.58){const g=520*o,P=[[-60,CY],[W+60,CY]];for(const s of[-1,1]){c.save();c.beginPath();c.rect(-10,s<0?-CY-10-g+10:CY+g,W+20,H);if(s<0){c.beginPath();c.rect(-10,-H,W+20,H+CY-g)}c.clip();fill(A);c.translate(0,s*g);if(t>15.6)type(word('NASCOSTI',L,190,FW,700),C,t);c.restore()}
     zip(P,()=>g,lerp(1.1,-.1,io(t,15.66,.34)),{z:1.3,tc:N,tp:G,sc:M})}},'d'],
[16.14,C,t=>{face(330,740,250,t,M,0);face(960,740,280,t,N,1);face(1590,740,250,t,M,2);T(t,'DA FACCE',16.28,L,60,FW,320,A,'pull',{out:16.6});T(t,'SORRIDENTI',16.67,L,60,FW,330,A,'fold',{bk:N})},'v'],
[17.26,A,t=>{const e=io(t,17.42,.24);if(t<17.98)mouth(CX,780,820,230*(1-e)*(t<17.42?1:1)+1,lerp(120,-60,e),t,C,K,M,1.7);T(t,'NON',17.42,L,70,560,400,N,'patch',{out:17.84});T(t,'RISPONDO',17.56,700,70,1140,400,C,'pull',{al:1,dir:-1,out:17.84});
   if(t>17.8){const p=io(t,17.82,.34),P=pathF(u=>{const a=-Math.PI*1.02+u/.72*Math.PI*1.42;if(u<.72)return[1480+250*cos(a),380+250*sin(a)];const b=-Math.PI*1.02+Math.PI*1.42,k=(u-.72)/.28;return[lerp(1480+250*cos(b),1480,Math.pow(k,.6)),lerp(380+250*sin(b),800,k)]},90);const n=Math.max(2,Math.floor(P.length*p));c.save();c.lineJoin=c.lineCap='round';c.beginPath();P.slice(0,n).forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.strokeStyle=C;c.lineWidth=150;c.stroke();c.restore();zip(P.slice(0,n),u=>14*h2(t),1,{z:1.25,tc:N,sc:M});disc(1480,985,72*xo(t,18.06,.2)*(1+.12*h2(t)),C)}
   T(t,'ALLE',17.9,L,90,960,390,N,'drop');T(t,'DOMANDE',18.02,L,560,960,420,M,'drop')},'h'],
[18.34,M,t=>{T(t,'ACCETTO',18.5,L,90,FW,410,A,'patch',{out:19.02});T(t,'SOLO',18.77,L,580,FW,420,K,'unroll',{out:19.0});
   if(t>18.9){const e=io(t,18.9,.2);for(let i=0;i<9;i++){const w=W*io(t,18.9+Math.abs(i-4)*.012,.15);c.fillStyle=A;c.fillRect(i&1?W-w:0,i*120,w,121)}
     for(const y of[130,950]){const P=[[-60,y],[W+60,y]],s=io(t,19.02,.4),f=u=>(u<s?1:0)*70*Math.min(1,(s-u)*3)*(1+.3*h2(t));gapPath(P,f);c.fillStyle=y<500?M:C;c.fill();zip(P,f,y<500?s:s,{z:1.25,tc:N,sc:y<500?C:M})}
     const g=1+.035*Math.exp(-Math.max(0,t-19.1)*6);at(CX,CY,g,0,()=>{c.translate(-CX,-CY);T(t,'COMPLIMENTI',19.08,L,270,FW,540,N,'zip',{zs:M,mn:.4,d:.22})})}},'v'],
[19.6,C,t=>{const p=sp(t,19.72,20)*(1-xi(t,20.12,.18));if(p>.01){c.save();c.beginPath();c.rect(0,0,W,CY-40);c.clip();const y=CY-60-330*p+40*(1-p);type(word('22',330,y,360,300),A,t);type(word('SIMBA',740,y,850,300),N,t);c.restore()}
   },'close']];
const HP=pathF(u=>[-80+u*(W+160),540]);
// cerniera della stoffa cammello: chiusa all'inizio e alla fine (loop)
const rest=t=>zip(HP,()=>0,.13,{z:1.3,tc:N,tp:Q,sc:M});
const PT={h:HP,v:pathF(u=>[CX+110*sin(u*4),-80+u*(H+160)]),d:pathF(u=>[-120+u*(W+240),1180-u*1280+70*sin(u*6)]),d2:pathF(u=>[W+120-u*(W+240),1180-u*1280])};
function draw(t){c.setLineDash([]);
  let k=S.length-1;while(k&&S[k][0]>t)k--;const s=S[k],o=S[k-1],D=s[3]==='h'&&k===1?.24:.3,p=(t-s[0])/D;
  const sc=q=>{fill(q[1]);q[2](t);if(q[3]==='close'||q[0]===-1)rest(t)};
  if(p>=1||!o){sc(s);return}
  if(s[3]==='drip'){sc(o);for(let i=0;i<13;i++){const x=i*148,e=io(t,s[0]+hash(i*5)*.06,D-.06);rr(x-2,-200,152,(H+420)*e,76*(1-e),s[1])}if(p>.75)sc(s);else{c.save();c.beginPath();for(let i=0;i<13;i++){const e=io(t,s[0]+hash(i*5)*.06,D-.06);c.rect(i*148,-10,149,(H+200)*e-90)}c.clip();s[2](t);c.restore()}return}
  if(s[3]==='close'){const g=700*(1-io(p,0,.75));sc(o);for(const q of[-1,1]){c.save();c.beginPath();q<0?c.rect(-10,-H,W+20,H+CY-g):c.rect(-10,CY+g,W+20,H);c.clip();c.translate(0,q*g);fill(s[1]);s[2](t);c.restore()}zip(HP,()=>g,lerp(1.05,.13,io(p,.25,.75)),{z:1.3,tc:N,tp:Q,sc:M});return}
  const P=PT[s[3]],mx=s[3]==='v'?1250:s[3]==='h'?700:1350,s0=lerp(k===1?.13:-.05,1.1,io(p,0,.62)),w=u=>mx*Math.pow(cl((p-.02-.36*u)/.58),1.9);
  sc(o);c.save();gapPath(P,w);c.clip();fill(s[1]);s[2](t);c.restore();
  const tp={[A]:G,[C]:Q,[M]:'#5FC9A3',[N]:'#E3D4BC',[K]:'#33203A'}[o[1]];zip(P,w,s0,{z:1.3,tc:N,tp,sc:o[1]===M?C:M})}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}
  const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
