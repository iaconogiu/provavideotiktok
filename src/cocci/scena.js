const F=__GLYPHS__;
const W=1920,H=1080,DUR=30;
const RED='#E8112D',BLU='#1D3BFF',GRY='#BDB8B2',WHT='#FFFFFF',BLK='#0B0B0C';
const main=document.getElementById('c'),mctx=main.getContext('2d');let x;
/* ---------- tempo: 140 bpm, drop a 14.80 ---------- */
const P=60/140,B0=14.80-34*P;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const ex=(t,k=18)=>t<=0?0:1-Math.exp(-k*t);
const sp=(t,w=20)=>t<=0?0:1-(1+w*t)*Math.exp(-w*t);
const inn=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:(2**(9*u)-1)/511};
const io=(t,a,b)=>{const u=cl((t-a)/(b-a));return u<=0?0:u>=1?1:u<.5?2**(16*u-9):1-2**(7-16*u)};
const pulse=(t,k=7)=>{const p=(((t-B0)/P)%1+1)%1*P;return Math.exp(-k*p)};
const cap=F.cap,GL={};
for(const c in F.G){const g=F.G[c],p=new Path2D();for(const [k,...v] of g.p){if(k==='M')p.moveTo(...v);else if(k==='L')p.lineTo(...v);else if(k==='C')p.bezierCurveTo(...v);else if(k==='Q')p.quadraticCurveTo(...v);else p.closePath()}GL[c]={a:g.a,p}}
const TR=6;
function lay(s){const o=[];let X=0;for(let i=0;i<s.length;i++){o.push([s[i],X]);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return{o,w:X}}
function glyphs(s,X,Y,w,h,col,al){const L=lay(s);let k=h/cap,kx=Math.min(w/L.w,k*1.25);if(kx<k*.64)k=kx/.64;const rw=L.w*kx,rh=cap*k;x.save();x.translate(X+(w-rw)*al,Y+(h-rh)/2+rh);x.scale(kx,k);x.fillStyle=col;for(const [c,g] of L.o){x.save();x.translate(g,0);x.fill(GL[c].p);x.restore()}x.restore()}
/* parola tagliata: due meta' lungo una diagonale scorrono e si incastrano */
function cut(s,X,Y,w,h,col,al,d,g=0){for(const q of[-1,1]){x.save();x.beginPath();const m=Y+h/2,sl=h*.16,far=q*h*2;x.moveTo(X-60,m+sl-q*.5);x.lineTo(X+w+60,m-sl-q*.5);x.lineTo(X+w+60,m+far);x.lineTo(X-60,m+far);x.clip();x.translate(q*d,q*g-0*d);glyphs(s,X,Y,w,h,col,al);x.restore()}}
let ONLY=null,XO=0,GA=1;
function say(...a){if(ONLY){const k=x;x=ONLY;say0(...a);x=k}else say0(...a)}
function say0(l,t,X,Y,w,h,col,al=.5,end=99){let i=-1;while(i+1<l.length&&t>=l[i+1][0])i++;if(i<0)return;const e=ex(t-l[i][0],52),D=w+140,c=j=>typeof col==='function'?col(j):col;x.save();x.beginPath();x.rect(X-50,Y-h*.45,w+100,h*1.9);x.clip();
  if(i>0&&e<.995)cut(l[i-1][1],X,Y,w,h,c(i-1),al,D*e);const o=t>end?inn(t,end,end+.13):0,age=t-l[i][0],z=1+.03*ex(age-.05,3);
  cut(l[i][1],X-(z-1)*w*al,Y-(z-1)*h/2,w*z,h*z,c(i),al,-D*(1-e)+D*o+D*XO,3*Math.exp(-9*age)*0+pulse(t,10)*2.5);x.restore()}
const circ=(a,b,r,c)=>{if(r<=0)return;x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
const poly=(p,c)=>{x.fillStyle=c;x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill()};
const rot=(p,a,cx,cy)=>{const c=Math.cos(a),s=Math.sin(a);return p.map(([X,Y])=>[cx+(X-cx)*c-(Y-cy)*s,cy+(X-cx)*s+(Y-cy)*c])};
const q=(X,Y,w,h)=>[[X,Y],[X+w,Y],[X+w,Y+h],[X,Y+h]];
const hit=(t,a,k=9)=>t<a?0:Math.exp(-k*(t-a));
const beatN=t=>Math.floor((t-B0)/P);
/* ---------- FIGURE: sempre 16 cocci ---------- */
// ogni figura: {T inizio, bg, seam, f(t)->16 [poligono,colore,z], back, front, l parole}
const FG=[];const add=o=>FG.push(o);
// lastra di vetro: ventaglio dal punto d'impatto
const PL=(()=>{const X0=180,X1=1740,Y0=110,Y1=970,b=[[180,110],[520,110],[900,110],[1310,110],[1740,110],[1740,330],[1740,560],[1740,800],[1740,970],[1400,970],[1010,970],[640,970],[180,970],[180,720],[180,480],[180,270]];const I=[1130,470];return b.map((p,i)=>[I,p,b[(i+1)%16]])})();
const plate=(d,c)=>PL.map((p,i)=>{const mx=(p[1][0]+p[2][0])/2-1130,my=(p[1][1]+p[2][1])/2-470,l=Math.hypot(mx,my),a=((i*7)%5-2)*.035*d;return[rot(p,a,1130+mx*.6,470+my*.6).map(([X,Y])=>[X+mx/l*46*d,Y+my/l*46*d]),c(i),0]});
const L0=[[0,'QUESTA'],[.23,'TROIA'],[.56,'HA FATTO'],[.98,'MALE']];
add({T:-1,bg:RED,seam:0,f:t=>{const d=.32*ex(t-.02,30)+.35*ex(t-.23,26)+.4*ex(t-.56,26)+1.5*ex(t-.98,22);return plate(d,i=>WHT)},front:t=>say(L0,t,250,390,1420,300,j=>BLK)});
// punte
const L1=[[1.51,'IO MI SON'],[2.11,'FATTO'],[2.48,'PEGGIO']];
add({T:1.50,bg:BLK,seam:0,f:t=>{const g=1+.35*ex(t-2.11,18)+.55*ex(t-2.48,18)+.18*pulse(t,8),r=[];for(let i=0;i<5;i++){const w=W/5;r.push([[[i*w,-20],[i*w+w,-20],[i*w+w*.5+(i%2?30:-40),120*g+(i%2)*40]],i%2?RED:WHT,0]);r.push([[[i*w,H+20],[i*w+w,H+20],[i*w+w*.5+(i%2?-30:40),H-120*g-((i+1)%2)*40]],i%2?WHT:RED,0])}
  for(let i=0;i<3;i++){const h=H/3;r.push([[[-20,i*h],[-20,i*h+h],[110*g+(i%2)*40,i*h+h/2]],i%2?RED:BLU,1]);r.push([[[W+20,i*h],[W+20,i*h+h],[W-110*g-(i%2)*40,i*h+h/2]],i%2?BLU:RED,1])}return r},front:t=>say(L1,t,330,410,1260,260,WHT)});
// passamontagna
const MH=[[[0,-480],[230,-430],[0,-120]],[[230,-430],[370,-230],[270,-150]],[[230,-430],[270,-150],[60,-90],[0,-120]],[[370,-230],[390,60],[280,-40],[270,-150]],[[0,-120],[60,-90],[90,-20],[0,140]],[[90,-20],[280,-40],[390,60],[0,140]],[[390,60],[310,330],[0,300],[0,140]],[[310,330],[150,480],[0,500],[0,300]]];
const mask=(cx,cy,s,dx,dy,an)=>{const r=[];for(const m of[-1,1])MH.forEach((p,i)=>r.push([rot(p.map(([a,b])=>{const an2=(i===2||i===3)&&b<-100?an*(a>200?-1:1)*26:0;return[cx+m*(a*s+dx),cy+(b+an2)*s+m*dy]}),0,cx,cy),[BLK,RED,BLK,BLK,RED,BLK,BLK,BLK][i],0]));return r};
const eyes=(cx,cy,s,dx,dy,lk)=>{for(const m of[-1,1]){const p=[[50,-100],[285,-165],[295,-25],[80,-5]].map(([a,b])=>[cx+m*(a*s+dx),cy+b*s+m*dy]);poly(p,WHT);circ(cx+m*(175*s+dx)+lk,cy-72*s+m*dy,30*s,BLK)}};
const L2=[[3.38,'VORREI'],[3.67,'SAPER'],[3.92,'FARMI'],[4.30,'ODIARE']];
add({T:3.36,bg:GRY,seam:5,f:t=>mask(480,540,1.02+.02*pulse(t),0,0,sp(t-4.28,18)),back:t=>eyes(480,540,1.02+.02*pulse(t),0,0,18*Math.sin(t*5)),front:t=>say(L2,t,960,390,890,300,j=>j===3?RED:BLK,0)});
const L3=[[4.98,'NON'],[5.18,'ODIARE'],[5.76,'ME STESSO']];
add({T:4.97,bg:RED,seam:5,f:t=>mask(960,540,1.02,540+20*ex(t-5.76,12),130*sp(t-5.0,16)+60*ex(t-5.74,14),1).map(a=>[a[0],a[1]===RED?WHT:BLK,0]),back:t=>eyes(960,540,1.02,540+20*ex(t-5.76,12),130*sp(t-5.0,16)+60*ex(t-5.74,14),0),front:t=>say(L3,t,440,400,1040,280,WHT)});
// luna che sparisce
const L4=[[6.78,'QUESTA'],[7.06,'SERA'],[7.42,'SONO'],[7.75,'ASSENTE']];
add({T:6.76,bg:BLU,seam:3,f:t=>{const th=mix(.40,.0,io(t,7.72,8.2)),R=400,cx=1450,cy=540,r=[],o=k=>{const a=-Math.PI/2+k/8*Math.PI;return[cx+Math.cos(a)*R,cy+Math.sin(a)*R]},n=k=>{const a=-Math.PI/2+k/8*Math.PI;return[cx+Math.cos(a)*R*(1-2*th*1),cy+Math.sin(a)*R]};for(let k=0;k<8;k++){r.push([[o(k),o(k+1),n(k)],k%2?WHT:GRY,0]);r.push([[o(k+1),n(k+1),n(k)],k%2?GRY:WHT,0])}return r.map(a=>[rot(a[0],.45+.12*(t-6.8),cx-150,cy),a[1],0])},front:t=>say(L4,t,80,400,1010,280,WHT,0)});
// schermo
const L5=[[8.34,'FISSO'],[8.60,'ESENTE'],[8.98,'LO SCHERMO']];
add({T:8.32,bg:GRY,seam:0,f:t=>{const r=[],n=beatN(t+.02),cr=ex(t-9.42,20);for(let i=0;i<16;i++){const c=i%4,l=i>>2,on=(i*5+n*3)%16;const p=q(210+c*375,90+l*205,376,206);r.push([p.map(([X,Y])=>[X+(X+Y*.6>1300?1:-1)*26*cr,Y+(X+Y*.6>1300?1:-1)*20*cr]),on<2?RED:on<4?BLU:BLK,0])}return r},back:t=>{const a=ex(t-8.4,18);poly(q(860,900,200,110*a),BLK);poly(q(660,1000+80*(1-a),600,34),BLK)},front:t=>say(L5,t,290,360,1340,280,WHT)});
// sagoma senza volto
const L6=[[10.02,'DI TE'],[10.42,'IO NON HO'],[11.18,'PRESENTE']];
add({T:10.0,bg:WHT,seam:4,f:t=>{const r=[],cx=1430,go=io(t,11.12,11.42),up=go*620,R=215;for(let k=0;k<8;k++){const a=k/8*Math.PI*2+.39,b=(k+1)/8*Math.PI*2+.39;r.push([rot([[cx,330],[cx+Math.cos(a)*R*.86,330+Math.sin(a)*R],[cx+Math.cos(b)*R*.86,330+Math.sin(b)*R]],go*1.6,cx,330).map(([X,Y])=>[X+go*240,Y-up]),k===5?RED:BLK,1])}
  const T=[[cx-130,600],[cx-60,585],[cx,580],[cx+60,585],[cx+130,600]],M=[-330,-165,0,165,330];for(let k=0;k<4;k++){const A=[cx+M[k],700-Math.abs(M[k])*.05],B=[cx+M[k+1],700-Math.abs(M[k+1])*.05];r.push([[T[k],T[k+1],B,A],k%2?BLK:BLU,0]);r.push([[A,B,[cx+M[k+1]*1.25,H+30],[cx+M[k]*1.25,H+30]],BLK,0])}return r},front:t=>{const g=ex(t-11.22,18);if(g>0){x.strokeStyle=RED;x.lineWidth=12;x.setLineDash([46,30]);x.lineDashOffset=-t*120;x.beginPath();x.ellipse(1430,330,185*g,215*g,0,0,7);x.stroke();x.setLineDash([]);glyphs('?',1330,230,200,200*g,RED,.5)}say(L6,t,70,400,980,280,BLK,0)}});
// telefono che squilla
const L7=[[11.84,'GIÀ'],[12.08,'MI CHIAMI'],[12.51,'"FRATELLO"?']];
const phR=t=>.10+.13*Math.sin(t*46)*(hit(t,11.95,6)+hit(t,12.38,6)+hit(t,12.80,6)+hit(t,13.2,6));
add({T:11.82,bg:RED,seam:0,f:t=>{const r=[],cx=400,cy=540,w=440,h=880;for(let i=0;i<14;i++){const c=i%2,l=i>>1;r.push([q(cx-w/2+c*w/2,cy-h/2+l*h/7,w/2+1,h/7+1),BLK,0])}const p=1+.12*pulse(t,8);for(const m of[-1,1])r.push([[[0,-62],[62,0],[0,62],[-62,0]].map(([a,b])=>[cx+m*105+a*p,cy+290+b*p]),m<0?RED:BLU,2]);return r.map(a=>[rot(a[0],phR(t),cx,cy),a[1],a[2]])},front:t=>{x.save();x.translate(400,540);x.rotate(phR(t));const a=ex(t-11.98,16);circ(0,-190,105*a,GRY);x.save();x.beginPath();x.arc(0,-190,105*a,0,7);x.clip();circ(0,-215,42,BLK);circ(0,-90,82,BLK);x.restore();x.fillStyle=WHT;for(let i=0;i<3;i++)x.fillRect(-46+i*36,40,20*a,20);x.restore();say(L7,t,740,400,1110,280,j=>WHT,0)}});
// dal niente: la linea si azzera
const L8=[[13.48,'MY G'],[13.98,'VENIAMO'],[14.38,'DAL']];
add({T:13.46,bg:BLK,seam:0,f:t=>{const w=1700*(1-inn(t,13.6,14.72)*.985)*(1-.15*pulse(t,6)),r=[];for(let i=0;i<16;i++)r.push([q(960-w/2+i*w/16,800,w/16+1,54),i%4===1?RED:WHT,0]);return r},front:t=>say(L8,t,300,330,1320,330,WHT)});
// DROP
const L9=[[14.75,'NIENTE']];
add({T:14.76,D:.16,bg:BLK,seam:0,f:t=>{const r=[];const n=beatN(t+.02);for(let i=0;i<16;i++){const c=i%4,l=i>>2,k=(c+l+n)%4;r.push([q(c*480-1,l*270-1,482,272),[RED,BLU,RED,BLK][k],0])}return r},front:t=>say(L9,t,70,330,1780,420,WHT)});
// X
const L10=[[15.31,'NON ENTRAVO'],[16.0,"ALL'OLD"],[16.36,'FASHION']];
add({T:15.30,bg:BLK,seam:0,f:t=>{const r=[],th=(95+34*pulse(t,7)),g=ex(t-15.26,11);for(const m of[-1,1]){const A=[960-m*980,-60],B=[960+m*980,H+60],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy),nx=-dy/l*th,ny=dx/l*th;for(let k=0;k<8;k++){const a=k/8,b=(k+1)/8+.002,j=(k*37%7-3)*5;r.push([[[A[0]+dx*a+nx,A[1]+dy*a+ny+j],[A[0]+dx*b+nx,A[1]+dy*b+ny-j],[A[0]+dx*b-nx,A[1]+dy*b-ny+j],[A[0]+dx*a-nx,A[1]+dy*a-ny-j]],RED,m])}}return r},front:t=>say(L10,t,90,400,1740,280,WHT)});
// Saronno: palazzi -> gente
const L11=[[16.98,'SARONNO'],[17.78,'LA MIA'],[18.08,'GENTE'],[18.48,'NON']];
const bh=(t,i)=>{const g=io(t,17.96,18.24),n=beatN(t);const h=k=>200+((i*53+k*97)%7)*52;const k=ex(t-(B0+n*P),16);return mix(mix(h(n-1),h(n),k),250+((i*5)%4)*38+14*Math.sin(t*7+i),g)};
add({T:16.96,bg:GRY,seam:0,f:t=>{const r=[],g=io(t,17.96,18.24);for(let i=0;i<16;i++){const h=bh(t,i),X=i*120,w=mix(121,100,g),o=(121-w)/2,s=30*g;r.push([[[X+o+s,H-h],[X+o+w-s,H-h],[X+o+w,H+20],[X+o,H+20]],i%5===2?RED:i%5===4?BLU:BLK,0])}return r},front:t=>{const g=ex(t-18.08,20);for(let i=0;i<16;i++){const h=bh(t,i);if(g>0)circ(i*120+60,H-h-34*g,44*g,i%5===2?RED:i%5===4?BLU:BLK);else{x.fillStyle=GRY;for(let k=0;k<Math.floor((h-60)/75);k++)for(const m of[0,1])if((i*3+k*5+m+beatN(t))%3)x.fillRect(i*120+28+m*40,H-h+34+k*75,24,34)}}say(L11,t,120,130,1680,270,BLK)}});
// bicchiere 3D
const L12=[[18.68,'CONOSCE'],[19.28,"L'OLD"],[19.62,'FASHION']];
const GX=1440;function gl(t){const yaw=(t-18.6)*1.9+1.2*ex(t-19.6,6),pit=.38+.10*Math.sin((t-18.6)*2.2),cp=Math.cos(pit),sp_=Math.sin(pit);return(a,R,y)=>{const X=Math.cos(a+yaw)*R,Z=Math.sin(a+yaw)*R,y2=y*cp+Z*sp_,z2=Z*cp-y*sp_,k=2400/(2400-z2);return[GX+X*k,540+y2*k,z2]}}
add({T:18.66,bg:BLU,seam:4,f:t=>{const p=gl(t),r=[],A=Math.PI/4;for(let k=0;k<8;k++)for(const [y0,y1,R0,R1,c] of[[-330,20,330,305,0],[20,340,305,280,1]]){const a=p(k*A,R0,y0),b=p(k*A+A,R0,y0),d=p(k*A+A,R1,y1),e=p(k*A,R1,y1),z=(a[2]+b[2]+d[2]+e[2])/4,ar=(b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0]),fr=ar<0;r.push([[a,b,d,e].map(v=>v.slice(0,2)),c?(fr?(k%2?RED:'#B30A20'):'#7E0616'):(fr?(k%2?'#FEFEFE':'#D9DDFF'):'#8E9BFF'),z])}return r},
 mid:t=>{ // superficie del liquido e ghiaccio, tra le facce dietro e quelle davanti
   const p=gl(t),A=Math.PI/4,g=ex(t-18.95,12);if(g<=0)return;poly([...Array(8)].map((_,k)=>p(k*A,303*g,20)),RED);
   const cu=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[Math.atan2(b,a),Math.hypot(a,b)*95*g]);const up=cu.map(([a,R])=>p(a+.3,R*1.25,-190)),lo=cu.map(([a,R])=>p(a+.3,R*1.25,10));for(let k=0;k<4;k++)poly([up[k],up[(k+1)%4],lo[(k+1)%4],lo[k]],k%2?WHT:GRY);poly(up,WHT)},
 front:t=>say(L12,t,70,400,960,280,WHT,0)});
// corridoio 3D
const L13=[[20.45,'SONO'],[20.68,'ENTRATO'],[21.18,'NEL TUO'],[21.60,'AMBIENTE']];
add({T:20.43,bg:BLK,seam:0,f:t=>{const r=[],u=(t-20.4),z0=((u*2.6+1.2*ex(t-20.66,9))%2);const s=k=>{const z=.55+Math.max(0,k*1-z0+1)*.62;return 1/z};for(let k=0;k<4;k++){const a=k===0?2.4:s(k),b=s(k+1)*1,hw=960*.95,hh=540*.95,cor=(m)=>[[960-hw*m,540-hh*m],[960+hw*m,540-hh*m],[960+hw*m,540+hh*m],[960-hw*m,540+hh*m]],A=cor(a),B=cor(b);const id=(k+Math.floor((u*2.6+1.2*ex(t-20.66,9))/2)*2);for(let w=0;w<4;w++)r.push([[A[w],A[(w+1)%4],B[(w+1)%4],B[w]],(id%2)?[WHT,GRY,WHT,GRY][w]:[RED,'#B30A20',RED,'#B30A20'][w],4-k])}return r},front:t=>{const s=say;x.fillStyle=BLK;const g=ex(t-20.5,16);x.fillRect(960-800*g,370,1600*g,340);s(L13,t,230,425,1460,230,WHT)}});
// centro: grafico radiale
const L14=[[22.0,'DA'],[22.28,'RIMASTO'],[22.90,'DEL CENTRO']];
add({T:21.98,bg:WHT,seam:4,f:t=>{const r=[],cx=470,cy=540,n=beatN(t),k=ex(t-(B0+n*P),14),c=io(t,22.86,23.2),h=(i,m)=>190+((i*31+m*17)%8)*38;for(let i=0;i<16;i++){const a=i/16*Math.PI*2+.35*(t-22),b=a+Math.PI/8,R=mix(mix(h(i,n-1),h(i,n),k),440,c),I=mix(120,0,c);const g=(q2,R2)=>[cx+Math.cos(q2)*R2,cy+Math.sin(q2)*R2];r.push([[g(a,I),g(a,R),g(b,R),g(b,I)],i%4===0?RED:i%4===2?BLU:BLK,0])}return r},front:t=>{const c=io(t,22.86,23.2);circ(470,540,300*c,WHT);circ(470,540,190*c,RED);circ(470,540,(70+14*pulse(t))*c,WHT);say(L14,t,960,400,890,270,j=>j===2?RED:BLK,0)}});
// fuori contesto
const L15=[[23.70,'TI SEMBRO'],[24.46,'FUORI'],[24.86,'CONTESTO']];
add({T:23.68,bg:GRY,seam:0,f:t=>{const r=[],o=io(t,24.40,24.68);for(let i=0;i<16;i++){const c=i%4,l=i>>2;let X=80+c*232,Y=84+l*232,s=208;if(i===7){const p=q(mix(X,1490,o),mix(Y,90,o),mix(s,240,o),mix(s,240,o));const cx=mix(X+s/2,1610,o),cy=mix(Y+s/2,210,o);r.push([rot(p,o*(.32+.5*(t-24.5)),cx,cy),RED,2]);continue}const b=8*Math.sin(t*Math.PI/P)*(1-o)*0+pulse(t,9)*5;r.push([q(X+b,Y+b,s-2*b,s-2*b),BLK,0])}return r},front:t=>say(L15,t,1030,470,820,250,j=>j===1?RED:BLK,0)});
// fiore
const L16=[[25.52,'RINGRAZIO'],[26.16,'DEL'],[26.40,'COMPLIMENTO']];
add({T:25.5,bg:BLK,seam:3,f:t=>{const r=[],cx=1530,cy=370,op=mix(.6,1,sp(t-26.36,9))*(1+.04*pulse(t));r.push([[[cx-16,cy],[cx+16,cy],[cx+26,H+20],[cx-6,H+20]],GRY,-2]);for(const m of[-1,1])r.push([[[cx+8,860],[cx+m*150,720],[cx+m*300,760],[cx+m*140,870]],GRY,-1]);r.push([[[cx-50,cy-50],[cx+50,cy-50],[cx+50,cy+50],[cx-50,cy+50]].map(p=>rot([p],t*1.2,cx,cy)[0]),WHT,3]);for(let i=0;i<12;i++){const inr=i>=7,n=inr?5:7,a=(i%7)/n*Math.PI*2*(1)+(inr?.4:0)+.25*(t-25.5)*(inr?-1:1)-Math.PI/2,R=(inr?190:320)*op,w=(inr?.42:.36)*mix(.5,1,op);const a2=a;r.push([[[cx,cy],[cx+Math.cos(a2-w)*R*.62,cy+Math.sin(a2-w)*R*.62],[cx+Math.cos(a2)*R,cy+Math.sin(a2)*R],[cx+Math.cos(a2+w)*R*.62,cy+Math.sin(a2+w)*R*.62]],inr?WHT:RED,inr?2:1])}return r},front:t=>say(L16,t,70,400,1080,260,WHT,0)});
// occhio
const L17=[[27.28,'CI PIACE'],[27.70,'FARCI'],[28.08,'GUARDARE']];
const eyeO=t=>.04+.30*ex(t-27.3,10)*(1-Math.exp(-(((t-27.66)/.06)**2)))+.66*sp(t-28.04,16);
add({T:27.26,bg:RED,seam:0,f:t=>{const o=eyeO(t),cx=960,cy=390,r=[],e=(u,s)=>[cx-820+u*1640,cy+s*Math.sin(u*Math.PI)*330*o];for(let k=0;k<8;k++){const a=k/8,b=(k+1)/8;r.push([[[cx-820+a*1640,cy+1],e(a,-1),e(b,-1),[cx-820+b*1640,cy+1]],WHT,0]);r.push([[[cx-820+a*1640,cy-1],e(a,1),e(b,1),[cx-820+b*1640,cy-1]],WHT,0])}return r},front:t=>{const o=eyeO(t),cx=960,cy=390,lk=mix(-260,0,io(t,27.95,28.15));x.save();x.beginPath();for(let k=0;k<=40;k++)x.lineTo(cx-820+k*41,cy-Math.sin(k/40*Math.PI)*330*o);for(let k=40;k>=0;k--)x.lineTo(cx-820+k*41,cy+Math.sin(k/40*Math.PI)*330*o);x.clip();circ(cx+lk,cy,270,BLU);circ(cx+lk,cy,(120+30*pulse(t))*(1+.35*sp(t-28.1,8)),BLK);circ(cx+lk+80,cy-90,34,WHT);x.restore();say(L17,t,130,800,1660,220,WHT)}});
// SECONDO DROP: 16 occhi puntati
const L18=[[27,'GUARDARE'],[28.86,"MO'"]];
const EC=i=>[120+(i%8)*240,(i<8?150:930)];
const eo=(t,i)=>{const n=beatN(t+.02),b=(i*5+n*3)%8===0?1-.95*hit(t,B0+n*P,7):1;return b};
add({T:28.51,D:.18,bg:BLK,seam:0,f:t=>{const r=[];for(let i=0;i<16;i++){const [X,Y]=EC(i),h=105*eo(t,i)*(1+.12*pulse(t,8));r.push([[[X-116,Y],[X,Y-h*1.15],[X+116,Y],[X,Y+h*1.15]],i%5===1?RED:WHT,0])}return r},front:t=>{for(let i=0;i<16;i++){const [X,Y]=EC(i),h=105*eo(t,i)*(1+.12*pulse(t,8)),a=Math.atan2(540-Y,960-X),k=ex(t-28.58,18);x.save();x.beginPath();x.moveTo(X-116,Y);x.lineTo(X,Y-h*1.15);x.lineTo(X+116,Y);x.lineTo(X,Y+h*1.15);x.clip();circ(X+Math.cos(a)*24,Y+Math.sin(a)*24,50*k,i%5===1?BLK:BLU);circ(X+Math.cos(a)*32,Y+Math.sin(a)*32,24*k,i%5===1?WHT:BLK);x.restore()}say(L18,t,80,mix(400,335,ex(t-28.86,24)),1760,mix(280,410,ex(t-28.86,24)),j=>j?RED:WHT)}});
// firma: la lastra torna intera
const L19=[[29.32,'22SIMBA']];
add({T:29.30,D:.26,bg:RED,seam:0,f:t=>plate(1.3*(1-io(t,29.45,29.9)),()=>WHT),front:t=>say(L19,t,270,390,1380,300,BLK,.5,29.78)});
/* ---------- passaggi: ogni coccio cerca il posto piu' vicino nella figura dopo ---------- */
const pad=p=>p.length===4?p:[p[0],p[1],p[2],[(p[2][0]+p[0][0])/2,(p[2][1]+p[0][1])/2]];
const cen=p=>[p.reduce((a,b)=>a+b[0],0)/p.length,p.reduce((a,b)=>a+b[1],0)/p.length];
const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0);
FG.forEach((g,n)=>{if(!n){g.pm=[...Array(16).keys()];return}const A=FG[n-1].f(g.T),B=g.f(g.T+.22),pr=FG[n-1].pm,ca=pr.map(i=>cen(A[i][0])),cb=B.map(b=>cen(b[0])),d=(i,j)=>(ca[i][0]-cb[j][0])**2+(ca[i][1]-cb[j][1])**2;const m=[...Array(16).keys()];for(let z=0;z<40;z++){let ch=0;for(let i=0;i<16;i++)for(let j=i+1;j<16;j++)if(d(i,m[j])+d(j,m[i])<d(i,m[i])+d(j,m[j])-1e-6){[m[i],m[j]]=[m[j],m[i]];ch=1}if(!ch)break}g.pm=m;
  g.al=m.map((j,i)=>{const a=pad(A[pr[i]][0]);let b=pad(B[j][0]);const rev=area(a)*area(b)<0;if(rev)b=b.slice().reverse();let bs=0,bv=1e18;const ca2=cen(a),cb2=cen(b);for(let s=0;s<4;s++){let v=0;for(let k=0;k<4;k++){const u=b[(k+s)%4];v+=(a[k][0]-ca2[0]-u[0]+cb2[0])**2+(a[k][1]-ca2[1]-u[1]+cb2[1])**2}if(v<bv){bv=v;bs=s}}return[rev,bs]})});
const ali=(p,[rev,s])=>{p=pad(p);if(rev)p=p.slice().reverse();return[0,1,2,3].map(k=>p[(k+s)%4])};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const cm=(a,b,k)=>{if(a===b||k<=0)return a;if(k>=1)return b;const u=rgb(a),v=rgb(b);return`rgb(${u.map((n,i)=>Math.round(mix(n,v[i],k)))})`};
function shards(l,seam,sc,mid){const o=l.map((a,i)=>[a,i]).sort((a,b)=>a[0][2]-b[0][2]||a[1]-b[1]);let md=!mid;for(const [[p,c,z]] of o){if(!md&&z>0){mid();md=1}x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.closePath();x.globalAlpha=GA<1&&(c==='#FEFEFE'||c==='#D9DDFF')?GA:1;x.fillStyle=c;x.fill();x.globalAlpha=1;x.lineJoin='round';if(seam>.3){x.strokeStyle=sc;x.lineWidth=seam;x.stroke()}else{x.strokeStyle=c;x.lineWidth=1;x.stroke()}}}
function scene(t){let n=FG.length-1;while(n>0&&t<FG[n].T-.07)n--;const g=FG[n],D=g.D||.27,s=g.T-.07,e=s+D+.07;
  const push=1+.014*(t-Math.max(0,g.T))+.05*hit(t,g.T+.05,9)*(n?1:0),fin=n===FG.length-1?1-io(t,29.5,29.9):1,z=1+(push-1)*fin;
  x.fillStyle=g.bg;x.fillRect(-2,-2,W+4,H+4);
  const tr=n&&t<e;
  if(tr){const p=FG[n-1],k=io(t,s-.02,s+D*.85),X=mix(-700,W+700,k);if(k<1){x.fillStyle=p.bg;x.beginPath();x.moveTo(X+420,-5);x.lineTo(W+900,-5);x.lineTo(W+900,H+5);x.lineTo(X-420,H+5);x.fill()}}
  x.save();x.translate(W/2,H/2);x.scale(z,z);x.translate(-W/2,-H/2);
  if(tr){const p=FG[n-1],A=p.f(t),B=g.f(t);const L=g.pm.map((j,i)=>{const d=((i*5)%16)/16*.07,k=io(t,s+d,s+d+D);const a=pad(A[p.pm[i]][0]),b=ali(B[j][0],g.al[i]);const sn=Math.sin(k*Math.PI)*(i%2?1:-1)*.55;let q2=a.map((v,m)=>[mix(v[0],b[m][0],k),mix(v[1],b[m][1],k)]);const c=cen(q2);q2=rot(q2,sn,c[0],c[1]);return[q2,cm(A[p.pm[i]][1],B[j][1],cl(k*2-.5)),mix(Math.abs(A[p.pm[i]][2])>9?0:A[p.pm[i]][2],Math.abs(B[j][2])>9?B[j][2]/300:B[j][2],k)]});
    shards(L,0,g.bg)}
  else{if(g.back)g.back(t);GA=g.mid?mix(1,.42,ex(t-18.98,9)):1;shards(g.f(t),g.seam,g.bg,g.mid&&(()=>g.mid(t)))}
  const inT=tr?ex(t-g.T,1e3):1;if(!tr||g.fe)g.front(t);else{const u=ex(t-s,30);if(u<.99){XO=u;wordsOnly(FG[n-1],t,1);XO=0}wordsOnly(g,t)}
  x.restore()}
// durante il passaggio le parole ci sono gia', i dettagli arrivano a figura composta
const _c=circ;
const mute=document.createElement('canvas').getContext('2d');
function wordsOnly(g,t,f){if(!f&&t<g.T-.02)return;const k=x;ONLY=k;x=mute;x.save();g.front(t);x.restore();ONLY=null;x=k}

const FAST=[...FG.slice(1).map(g=>g.T+.08),...[L0,L1,L2,L3,L4,L5,L6,L7,L8,L9,L10,L11,L12,L13,L14,L15,L16,L17,L18,L19].flat().map(a=>a[0]+.03),11.25,14.65,24.54,28.1,29.7,29.84];
const acc=document.createElement('canvas');acc.width=W;acc.height=H;const ax=acc.getContext('2d');
window.DUR=DUR;
window.seek=function(t,exact){t=((t%DUR)+DUR)%DUR;let n=1;if(!exact&&t>1/60)for(const f of FAST)if(t>f-.11&&t<f+.14)n=4;
  mctx.setTransform(1,0,0,1,0,0);mctx.globalAlpha=1;if(n===1){x=mctx;x.save();scene(t);x.restore();return}
  for(let i=0;i<n;i++){x=ax;ax.setTransform(1,0,0,1,0,0);x.save();scene(Math.min(DUR-1e-4,t+i/n/180));x.restore();mctx.globalAlpha=1/(i+1);mctx.drawImage(acc,0,0)}mctx.globalAlpha=1};
window.seek(0);
