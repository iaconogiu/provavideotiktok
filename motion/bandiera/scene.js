const L=80,FW=1760;
// ---------- figure
const cloud=(x,y,s,col,ln)=>{c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.arc(-210,40,130,Math.PI*.5,Math.PI*1.45);c.arc(-70,-90,170,Math.PI*1.05,Math.PI*1.8);c.arc(150,-30,150,Math.PI*1.35,Math.PI*2.05);c.arc(230,60,110,Math.PI*1.7,Math.PI*.5);c.closePath();if(ln){c.setLineDash([46,34]);c.lineWidth=20;c.lineCap='butt';c.strokeStyle=col;c.stroke();c.setLineDash([])}else{c.fillStyle=col;c.fill()}c.restore()};
const star=(x,y,r,a,col)=>poly(Array.from({length:10},(_,i)=>{const q=a-Math.PI/2+i*Math.PI/5,k=i&1?r*.45:r;return[x+k*cos(q),y+k*sin(q)]}),col);
function clock(x,y,r,t,k){disc(x,y,r,N);disc(x,y,r*.88,K);for(let i=0;i<12;i++){const a=i*TAU/12;line([[x+r*.68*cos(a),y+r*.68*sin(a)],[x+r*.78*cos(a),y+r*.78*sin(a)]],r*.05,P,'butt')}const a=stp(t,16,BEAT/4)*.9;line([[x,y],[x+r*.62*cos(a),y+r*.62*sin(a)]],r*.09,N);line([[x,y],[x+r*.42*cos(a/5),y+r*.42*sin(a/5)]],r*.12,R);disc(x,y,r*.09,N)}
function ball(x,y,r,t,f){c.save();c.translate(x,y+r*(f)*.75);c.scale(1+.35*f,1-.75*f);disc(0,0,r,N);c.beginPath();c.arc(0,0,r,0,7);c.clip();const a0=stp(t)*.9;for(let i=-1;i<5;i++){const a=a0+i*TAU/5,cx=i<0?0:r*.86*cos(a),cy=i<0?0:r*.86*sin(a);poly(Array.from({length:5},(_,j)=>[cx+r*.3*cos(a0+j*TAU/5+(i<0?0:Math.PI/5)),cy+r*.3*sin(a0+j*TAU/5+(i<0?0:Math.PI/5))]),K);if(i>=0)line([[0,0],[cx,cy]],r*.05,K,'butt')}c.restore()}
const bust=(x,y,s,col,head)=>at(x,y,s,0,()=>{disc(0,-170,120,head??col);c.beginPath();c.moveTo(-230,250);c.bezierCurveTo(-230,20,-150,-20,0,-20);c.bezierCurveTo(150,-20,230,20,230,250);c.closePath();c.fillStyle=col;c.fill()});
function face2(x,y,r,m,col,fg){disc(x,y,r,col);const e=cl(m);for(const g of[-1,1])rr(x+g*r*.36-r*.1,y-r*.28-r*.15*e,r*.2,r*(.06+.3*e),r*.1,fg);if(m>-.9){const k=(1+Math.min(0,m));c.beginPath();c.moveTo(x-r*.5*k,y+r*.32-r*.12*e);c.quadraticCurveTo(x,y+r*(.32+.62*e),x+r*.5*k,y+r*.32-r*.12*e);c.lineWidth=r*.13;c.lineCap='round';c.strokeStyle=fg;c.stroke()}}
// cubo 3D con una faccia diversa su ogni lato
function cube(x,y,s,a,b){const Ca=cos(a),Sa=sin(a),Cb=cos(b),Sb=sin(b),pr=(X,Y,Z)=>{const u=X*Ca+Z*Sa,v=-X*Sa+Z*Ca,w=Y*Cb-v*Sb,z=Y*Sb+v*Cb,k=1500/(1500+z*s);return[x+u*s*k,y+w*s*k,z]};
  const fc=[[[0,0,-1],[1,0,0],[0,1,0],P,B],[[1,0,0],[0,0,1],[0,1,0],R,N],[[0,0,1],[-1,0,0],[0,1,0],N,K],[[-1,0,0],[0,0,-1],[0,1,0],K,P],[[0,-1,0],[1,0,0],[0,0,-1],N,R],[[0,1,0],[1,0,0],[0,0,1],K,N]];
  fc.map((f,i)=>{const p=(u,v)=>pr(f[0][0]+f[1][0]*u+f[2][0]*v,f[0][1]+f[1][1]*u+f[2][1]*v,f[0][2]+f[1][2]*u+f[2][2]*v);return{f,i,p,z:p(0,0)[2],q:[p(-1,-1),p(1,-1),p(1,1),p(-1,1)]}}).filter(o=>{const q=o.q;return(q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])>0}).sort((a,b)=>b.z-a.z).forEach(({f,i,p,q})=>{poly(q,f[3]);if(i>3)return;const g=f[4],S=(pts,w)=>line(pts.map(v=>p(...v)),w*s,g);
    for(const e of[-1,1]){if(i===0)S([[e*.42-.001,-.42],[e*.42,-.18]],.2);if(i===1)S([[e*.6,-.55],[e*.25,-.3]],.16);if(i===2)S([[e*.42-.16,-.3],[e*.42+.16,-.3]],.16);if(i===3)S([[e*.42-.17,-.25],[e*.42,-.45],[e*.42+.17,-.25]],.15)}
    S(Array.from({length:11},(_,j)=>{const u=-1+j/5;return[u*.5,i===0?.55-.3*u*u:i===1?.35+.25*u*u:i===2?.4:.45+.1*sin(j*1.9)]}),.17)})}
const fist=(x,y,s,g,col,ln,cuff)=>at(x,y,s,0,()=>{c.scale(g,1);rr(-900,-120,640,250,20,cuff);rr(-300,-150,90,310,30,ln);rr(-230,-165,250,340,70,col);for(let i=0;i<4;i++)rr(-90,-165+i*86,170,82,40,col);for(let i=1;i<4;i++)line([[-60,-165+i*86-2],[60,-165+i*86-2]],9,ln);rr(-190,-60,190,86,43,col);line([[-170,30],[-30,30],[0,-10],[-20,-55]],9,ln)});
function gear(x,y,r,a,n,col,hole){const p=[];for(let i=0;i<n;i++)for(const[k,q]of[[.0,.82],[.18,.82],[.27,1],[.66,1],[.75,.82]]){const b=a+(i+k)*TAU/n;p.push([x+r*q*cos(b),y+r*q*sin(b)])}poly(p,col);disc(x,y,r*.46,hole)}
function cup(x,y,s,col,k){at(x,y,s,0,()=>{c.lineWidth=44;c.strokeStyle=col;for(const g of[-1,1]){c.beginPath();c.ellipse(g*190,-150,110,120,0,0,7);c.stroke()}c.beginPath();c.moveTo(-220,-300);c.lineTo(220,-300);c.bezierCurveTo(220,-40,120,60,40,90);c.lineTo(40,180);c.lineTo(-40,180);c.lineTo(-40,90);c.bezierCurveTo(-120,60,-220,-40,-220,-300);c.closePath();c.fillStyle=col;c.fill();rr(-150,170,300,60,12,col);rr(-190,225,380,90,12,col);star(0,-140,95,0,k)})}
// ---------- scene: [istante, sfondo, disegno, passaggio]
const S=[
[-1,P,t=>{}],
[.0001,B,t=>{T(t,'PER LE MIE',.085,L,50,FW,300,N,'slam',{d:.16});T(t,'GENERAZIONI',.5,L,380,FW,340,P,'slide');
   for(let r=0;r<2;r++)for(let i=0;i<9;i++){const x=(r?0:110)+i*225,k=sp(t,.18+.05*i+(r?.0:.12),14),hop=46*Math.pow(Math.abs(sin((bp(t)+i*.11)*Math.PI)),2);bust(x,lerp(1500,(r?1090:1010)-hop,k),.62+.1*hash(i+r*9),[[R,N,P][(i+r)%3],K,K][0],[N,P,R][(i+r*2)%3])}},'grow'],
[1.14,P,t=>{const g=io(t,2.2,.3);cloud(1440,560,1.32,B,1);const s=1+.03*pulse(t);at(1440+g*300,560-g*1300,s,g*.5,()=>{cloud(0,0,1.32,N);star(-110,-60,95,stp(t)*.6,R);star(120,40,62,-stp(t)*.6,B)});
   T(t,'PRIVATE',1.28,L,70,840,300,B,'rise');T(t,'DEI LORO',1.74,L,400,840,290,R,'slide',{dir:-1});T(t,'SOGNI',2.26,L,720,840,300,K,'flap')},'whip'],
[2.5,K,t=>{T(t,'DR*GA',2.64,L,60,FW,460,R,'slam');const f=xi(t,3.0,.3);T(t,'AMM*ZZA',2.95,L,560,FW,460,N,'tilt',{r:.4})},'drop'],
[3.16,R,t=>{const q=io(t,3.5,.24);clock(lerp(1440,1440,q),540-1200*q,390*(1+.03*h2(t)),t);ball(1440,lerp(1750,620,q),330,t,.95*io(t,3.82,.16));
   T(t,'IL',3.28,L,150,430,300,N,'rise',{out:3.52});T(t,'TEMPO',3.36,L,500,860,430,K,'slam',{out:3.52});T(t,'E GLI',3.56,L,150,700,330,N,'slide',{dir:-1});T(t,'HOBBY',3.76,L,530,880,420,K,'slam')},'hoist'],
[3.94,B,t=>{const y=0;for(let i=0;i<9;i++){const a=4.0+i*BEAT/4*.9,u=(t-a)/.3;if(u>0&&u<1){const yy=lerp(-120,560,u*u);c.save();c.beginPath();c.rect(900,-10,1100,430);c.clip();at(1450,yy,1,0,()=>{c.scale(Math.abs(cos(u*6+i))*.8+.2,1);disc(0,0,100,P);disc(0,0,70,R)});c.restore()}}
   const lv=cl((t-4.15)/1.1);disc(1450,640,330,N);c.save();c.beginPath();c.arc(1450,640,330,0,7);c.clip();for(let i=0;i<Math.floor(lv*9);i++)rr(1100,900-i*66,700,58,20,i&1?R:P);c.restore();rr(1310,300,280,46,20,K);rr(1390,930,120,200,20,N);rr(1130,1030,640,200,90,P);
   T(t,'PENSI',4.08,L,60,900,300,N,'rise');T(t,'SOLAMENTE',4.36,L,395,940,270,P,'slide',{dir:-1});T(t,'AI SOLDI',4.72,L,710,940,310,N,'slam')},'fold'],
[5.2,P,t=>{const m=1-io(t,5.58,.16)-1*io(t,6.0,.2);face2(1450,540,400*(1+.03*pulse(t)),m,m<-.5?R:B,m<-.5?R:N);if(m<-.5){for(const g of[-1,1])line([[1450+g*145-55,430],[1450+g*145+55,430]],40,K)}
   T(t,'PERDI',5.36,L,60,880,300,B,'slam');T(t,'PURE',5.58,L,390,700,290,K,'slide',{dir:-1});T(t,'LE EMOZIONI',5.82,L,720,900,300,R,'rise',{mn:.62})},'whipL'],
[6.42,N,t=>{const k=bi(t*1)*1,n=8,sh=stp(t,14,BEAT/2);c.save();c.beginPath();c.rect(1010,-60,1000,H+120);c.clip();fill(P);for(let i=-2;i<n+2;i++){c.fillStyle=[R,P,B,N][((i-0)%4+4)%4];const y=((i+sh%4)*170)-340;c.fillRect(1000,y,1000,171)}c.restore();bust(1465,690,1.75,K,K);disc(1465,392,120,N);
   T(t,'MA RESTI',6.62,L,60,860,300,K,'slam');T(t,'QUELLO',7.04,L,390,860,300,B,'rise');T(t,'DI SEMPRE',7.28,L,720,860,300,R,'flap')},'drop'],
[7.98,B,t=>{const a=-.35+Math.max(0,stp(t,8,BEAT/2)-24)*Math.PI/2;cube(1440,560,275*(1+.04*h2(t)),a,-.38+.08*sin(t*OM*10));
   const o={out:8.76};T(t,'PURE SE',8.18,L,150,860,350,P,'slide',{dir:-1,out:8.76});T(t,'IN GIRO',8.44,L,560,860,370,N,'slam',o);T(t,'CAMBI',8.8,L,150,860,350,P,'flap');T(t,'I MODI',9.12,L,560,860,370,N,'rise')},'hoist'],
[9.52,R,t=>{const hit=t<10.45?io(t,9.95,.16):1,k=t<10.45?0:1-Math.exp(-bp(t)*9)*1,back=t<10.45?1-hit:.35*(1-Math.pow(1-cl(bp(t)*1.0),2))*(bp(t)<.75?1:cl((1-bp(t))*4)),gx=back*760;
   fist(CX-78-gx,700,1.35,1,P,K,B);fist(CX+78+gx,700,1.35,-1,N,K,K);
   T(t,'I LOVE',9.76,L,50,880,380,N,'slide',{dir:-1});T(t,'YOU',9.98,1010,50,350,380,K,'rise');T(t,'BRO',10.12,1400,50,440,380,N,'slam')},'whip'],
[11.5,P,t=>{for(let i=0;i<6;i++){const e=sp(t,11.6+i*.045,15),x=i*330-40;poly([[x,1200],[x,lerp(1250,860,e)],[x+330,lerp(1250,700,e)],[x+330,1200]],i&1?B:K);for(let j=0;j<2;j++)rr(x+60+j*130,lerp(1250,930,e),86,86,8,(i+j+bi(t))%3?P:N)}
   T(t,'CLASSE',11.76,L,50,FW,300,B,'slam');T(t,'OPERAIA',12.08,L,380,FW,300,R,'rise')},'fold'],
[12.5,K,t=>{const a=stp(t,10,BEAT/2)*TAU/24,z=1+.03*pulse(t),e=sp(t,12.52,14),b1=PH+20*BEAT,w1=io(t,b1-.08,.2),w2=io(t,b1+BEAT-.08,.2),m=w2>.5?2:w1>.5?1:0;c.fillStyle=B;c.fillRect(-10,H*(1-w1),W+20,H+20);c.fillStyle=R;c.fillRect(-10,-20,W+20,(H+40)*w2);gear(1190,540,430*e*z,a*1,12,[P,P,N][m],[K,B,R][m]);gear(1190+430*.91+300*.91,540-330,300*e,-a*12/9+.17,9,[R,N,P][m],[K,B,R][m]);gear(1190+430*.91+220,1010,250*e,-a*12/8,8,[B,R,K][m],[K,B,R][m]);
   T(t,'C',12.66,L,120,560,840,N,'slam',{mx:1.4});disc(745,895,68*sp(t,12.72,20),[R,R,K][m])},'hoist'],
[14.14,B,t=>{const v=[[930,1010],[1050,840],[1160,910],[1300,620],[1430,700],[1640,330]],p=io(t,14.3,1.15);const seg=[];let d=0;const Ls=[];for(let i=1;i<v.length;i++)Ls.push(Math.hypot(v[i][0]-v[i-1][0],v[i][1]-v[i-1][1]));const tot=Ls.reduce((a,b)=>a+b),D=tot*cl((t-14.25)/1.1);let q=v[0],acc=0;const pts=[v[0]];for(let i=0;i<Ls.length;i++){if(acc+Ls[i]<=D){pts.push(v[i+1]);acc+=Ls[i];q=v[i+1]}else{const u=(D-acc)/Ls[i];q=[lerp(v[i][0],v[i+1][0],u),lerp(v[i][1],v[i+1][1],u)];pts.push(q);break}}
   for(let i=0;i<7;i++){const h=[70,110,140,300,250,460,640][i]*sp(t,14.22+i*.1,14);rr(700+i*170,1100-h,140,h+40,10,i===6?R:'#3149F2')}
   if(D>2)line(pts,44,P);const f=xo(t,15.34,.24);if(f>0)flag(1640,330-240*f,250*f,150*f,t,R,{pole:240*f,pc:N});disc(q[0],q[1],42,N);
   T(t,'POVERI',14.34,L,60,820,330,N,'slam',{out:15.12});T(t,'GIURO',14.88,L,420,640,290,P,'rise',{out:15.12});T(t,'MAI',15.16,L,60,900,390,N,'slam');T(t,'PIÙ',15.36,L,440,800,570,P,'slam')},'whipL'],
[15.84,R,t=>{for(let i=0;i<9;i++){const u=((i+stp(t,12,BEAT/2))%9)/9;}for(let i=6;i>0;i--){const r=(i+stp(t,12,BEAT/2)%2)*170;disc(CX,CY,r,(i+0)&1?P:R)}
   T(t,'EHI',16.0,L+40,110,FW-80,860,K,'slam')},'drop'],
[16.5,P,t=>{const s=stp(t,8),y=lerp(1250,560,io(t,16.7,1.1)),r=300*(1+.04*pulse(t));for(let i=0;i<16;i++){const a=i*TAU/16+s*.2,l=1.34+.2*((i+bi(t))&1);poly([[1470+r*1.12*cos(a-.09),y+r*1.12*sin(a-.09)],[1470+r*l*cos(a),y+r*l*sin(a)],[1470+r*1.12*cos(a+.09),y+r*1.12*sin(a+.09)]],R)}disc(1470,y,r,R);
   const k=cl((t-17.96)/.2);if(k>0){const A=[1330,y+10],M=[1430,y+120],Z=[1620,y-120];line(k<.35?[A,[lerp(A[0],M[0],k/.35),lerp(A[1],M[1],k/.35)]]:[A,M,[lerp(M[0],Z[0],(k-.35)/.65),lerp(M[1],Z[1],(k-.35)/.65)]],64,N)}c.fillStyle=B;c.beginPath();c.moveTo(900,1200);c.quadraticCurveTo(1460,830,2050,1000);c.lineTo(2050,1200);c.fill();
   const o={out:17.44};T(t,'SE',16.68,L,120,420,370,K,'rise',o);T(t,'DOMANI',16.84,L,540,900,420,B,'slam',o);T(t,'SARÀ',17.5,L,60,860,420,K,'slide',{dir:-1});T(t,'OKAY',17.94,L,540,900,440,B,'slam')},'fold'],
[18.56,R,t=>{for(const[x,a,g]of[[470,18.76,0],[1450,19.22,1]]){if(t>a-.05)for(let i=5;i>0;i--){const e=xo(t,a-.05+(5-i)*.02,.3);disc(x,540,(i*150-60*h2(t))*e,(i&1)?(g?B:P):(g?N:R))}}
   T(t,'OH',18.78,150,200,640,680,K,'slam',{al:.5});T(t,'EH',19.24,1130,200,640,680,K,'slam',{al:.5})},'whip'],
[19.62,B,t=>{const q=xo(t,20.2,.22);cup(1500,lerp(1500,430,sp(t,19.72,13))-900*io(t,20.14,.18),1.15,P,R);
   for(let r=0;r<4;r++)for(let i=0;i<8;i++){const up=r<2,y=up?[-10,130][r]:[800,940][r-2],e=xo(t,20.14+((i*3+r*5)%8)*.02,.26)*(1-io(t,21.2,.4));if(e>0)flag(20+i*245+(r&1)*-90,y+(up?-420:420)*(1-e),205,116,t,[P,R,N][(i+r)%3],{pole:190,ph:i*.7+r,pc:K,st:[R,N,B][(i+r)%3]})}
   T(t,'ME LO',19.8,L,120,860,400,N,'slam',{out:20.18});T(t,'SON',20.02,L,560,860,420,P,'rise',{out:20.18});T(t,'MERITATO',20.28,L,300,FW,480,N,'slam',{mx:1.4,out:21.12})},'hoist'],
[20.98,P,t=>{},'shrink']];
S.forEach((s,i)=>{s.end=i+1<S.length?S[i+1][0]:DUR});
const FR=[330,330,480,300];// bandiera piccola di inizio/fine
const home=(t)=>{const o=xo(t,21.12,.26)*(1-xi(t,DUR-.3,.2));fill(P);if(t>20&&o>.005){c.save();c.beginPath();c.rect(890,0,W,H);c.clip();c.translate(-(1-o)*900,0);type(word('22',900,385,200,210),R,t);type(word('SIMBA',1130,385,470,210),K,t);c.restore()}};
// bandiera che contiene una scena, da piccola (0) a tutto schermo (1)
function big(src,t,g){const[x,y,w,h]=FR,X=lerp(x,0,g),Y=lerp(y,0,g),w1=lerp(w,W,g),h1=lerp(h,H,g),am=lerp(26,amp(t),g);
  rr(X-lerp(22,60,g),Y-36,22,H*2,11,K);
  for(let q=0;q<W;q+=ST){const u=q/W,d=Math.pow(u,lerp(.7,0,g)),yy=am*d*lerp(sin(u*7-t*OM*36),wv(q,t),g);c.drawImage(src,q,0,ST,H,X+u*w1,Y+yy-26*g,ST*w1/W+1,h1+52*g)}
  if(g<.98){c.save();c.fillStyle=K;c.globalAlpha*=.16*(1-g);for(let b=-1;b<3;b++){const a=((t*OM*36)/7+b*TAU/7)%(TAU*3/7),u0=cl(a),u1=cl(a+.17);if(u1>u0){c.beginPath();for(let i=0;i<=6;i++){const u=lerp(u0,u1,i/6);c.lineTo(X+u*w1,Y+am*Math.pow(u,.7)*sin(u*7-t*OM*36))}for(let i=6;i>=0;i--){const u=lerp(u0,u1,i/6);c.lineTo(X+u*w1,Y+h1+am*Math.pow(u,.7)*sin(u*7-t*OM*36))}c.fill()}}c.restore()}}
function sheet(cv,s,t){const o=c;c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.setLineDash([]);fill(s[1]);s[2](t);c=o;return cv}
function draw(t){let k=S.length-1;while(k&&S[k][0]>t)k--;const s=S[k],m=s[3],D=m==='grow'?.2:.26,p=(t-s[0])/D;
  if(k===0){fill(P);home(t);sheet(SA,S[1],0);big(SA,t,0);return}
  if(m==='shrink'){home(t);const g=1-io(p,0,1);sheet(SA,S[k-1],t);big(SA,t,g);return}
  sheet(SA,s,t);if(p>=1){fill(s[1]);cloth(SA,t);folds(t);return}
  if(m==='grow'){home(t);big(SA,t,io(p,0,1));return}
  const old=S[k-1];sheet(SB,old,t);const e=io(p,0,1);
  if(m==='whip'||m==='whipL'){const g=m==='whip'?1:-1,X=g>0?lerp(-30,W+80,e):lerp(W+30,-80,e);fill(old[1]);cloth(SB,t);folds(t);const a=70*(1-e)+30*sin(Math.PI*p);cloth(SA,t,x=>(g>0?x<X:x>X)?[x,a*sin(x*.008-p*9*g)*Math.min(1,Math.abs(X-x)/400)]:null);folds(t,1.6,()=>c.rect(g>0?-10:X,-10,g>0?X+10:W+20-X,H+20));rr(X-18,-60,36,H+120,0,K);disc(X,30+0,0,N)}
  else if(m==='hoist'){fill(old[1]);cloth(SB,t);folds(t);cloth(SA,t,x=>[x,(H+90)*(1-e)+90*sin(Math.PI*p)*sin(x*.006-p*8)])}
  else if(m==='drop'){fill(s[1]);cloth(SA,t);folds(t);cloth(SB,t,x=>{const u=cl(p*1.55-.55*x/W);return u>=1?null:[x,1250*u*u*u+60*u*sin(x*.012+p*6)]})}
  else if(m==='fold'){fill(s[1]);cloth(SA,t);folds(t);const z=1-e;cloth(SB,t,x=>[x*z,26*sin(x/120*Math.PI)*e,ST*z+1]);c.save();c.fillStyle=K;c.globalAlpha*=.22*cl(p*3);for(let i=0;i<8;i++)c.fillRect((i*240+120)*z,-30,120*z,H+60);c.restore();rr(W*z-10,-60,30,H+120,0,K)}}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc)oc=mk();const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
