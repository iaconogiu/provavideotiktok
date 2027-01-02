const F=__GLYPHS__;
/* MANIFESTI: ogni parola e' un pezzo di carta incollato; ogni frase si strappa e sotto c'e' la successiva */
const W=1920,H=1080,DUR=31,LEAD=.035;
const B='#45617A',O='#C9A552',R='#98423C',K='#131211',I='#E6DDCB',FR='#F6F1E6';
const INK={[B]:I,[O]:K,[R]:I,[K]:I,[I]:K},COL={B,O,R,K,I};
const {sin,cos,min,max,abs,floor,PI}=Math;
const mctx=document.getElementById('c').getContext('2d');let x=mctx;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ex=(u,k)=>u<=0?0:1-Math.exp(-k*u),s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(6*u-15)+10)},hit=(t,a,k)=>t<a?0:Math.exp(-k*(t-a));
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lc=(a,b,k)=>{const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.round(mix(v,q[i],cl(k))).toString(16).padStart(2,'0')).join('')};
const rn=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)},rs=(a,b)=>rn(a,b)*2-1;
/* ---- lettere ---- */
const cap=F.cap,TR=4,PT={};for(const c in F.G){const p=new Path2D();for(const [k,...v] of F.G[c].p)k==='M'?p.moveTo(...v):k==='L'?p.lineTo(...v):k==='Q'?p.quadraticCurveTo(...v):k==='C'?p.bezierCurveTo(...v):p.closePath();PT[c]=p}
const wd=s=>{let X=0;const r=[];for(let i=0;i<s.length;i++){r.push(X);X+=F.G[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return[r,X]},lw=s=>wd(s)[1];
const word=(s,cx,cy,k,c)=>{const [r,L]=wd(s);x.fillStyle=c;for(let i=0;i<s.length;i++){x.save();x.translate(cx+(r[i]-L/2)*k,cy+cap*k/2);x.scale(k,k);x.fill(PT[s[i]]);x.restore()}};
const pathWord=(s,cx,cy,k)=>{const [r,L]=wd(s),p=new Path2D();for(let i=0;i<s.length;i++)p.addPath(PT[s[i]],new DOMMatrix([k,0,0,k,cx+(r[i]-L/2)*k,cy+cap*k/2]));return p};
/* ---- manifesti ---- */
const PS=[];
const po=(bg,txt,o={})=>{const rows=txt.split('|').map(r=>{const [q,h]=r.split('^');return Object.assign(q.trim().split(' ').map(v=>{const m=v.match(/^(.+)@([-\d.]+)\*(\w)$/);return{s:m[1],t:+m[2],c:COL[m[3]],L:m[1]==='#'?lw('1000 G'):lw(m[1])}}),{mh:+h||640})});
 // righe giustificate come nei manifesti a caratteri di legno
 const PD=90,M=70,gw=W-2*M,nat=rows.map(r=>min((gw-PD*r.length)/r.reduce((a,c)=>a+c.L,0)*cap,r.mh)),av=H-2*56,pk=1.36;let lo=0,hi=640;for(let i=0;i<30;i++){const m=(lo+hi)/2;nat.reduce((a,h)=>a+min(h,m)*pk,0)>av?hi=m:lo=m}
 const hs=nat.map(h=>min(h,hi)),tot=hs.reduce((a,h)=>a+h*pk,0);let y=(H-tot)/2;
 rows.forEach((r,j)=>{const k=hs[j]/cap,h=hs[j]*pk,ex=(gw-r.reduce((a,c)=>a+c.L*k+PD,0)),sum=r.reduce((a,c)=>a+c.L*k+PD,0);let X=M;r.forEach(c=>{const w=(c.L*k+PD)+ex*(c.L*k+PD)/sum;Object.assign(c,{x:X,y,w,h,k});X+=w});y+=h});
 const ws=rows.flat();PS.push({bg,ws,t:ws[0].t,end:0,...o,i:PS.length})};
po(R,"22SIMBA@-1*I");
po(B,"STIAMO@.58*O|PORTANDO@1.03*I|LA@1.53*K SPERANZA@1.77*R",{tr:'V',ld:.5,du:.66});
po(O,"DOVE@2.28*K NON@2.53*R|PORTI@2.77*B|TUO@3.08*I FIGLIO@3.34*K",{tr:'H'});
po(K,"PORTANDOLA@3.93*I|A@4.5*R TUO@4.6*B FIGLIO@4.76*O|CHE@4.98*I PIANGE@5.17*B",{tr:'D'});
po(I,"GLI@5.44*B SBATTI@5.62*K|A@5.93*O CASA@6.11*R",{tr:'V'});
po(R,"GENERAZIONE@6.6*K|ADULTA@7.28*I|HA@7.69*B MANDATO@7.8*O",{tr:'S'});
po(B,"I@8.11*I GIOVANI@8.28*O|IN@8.58*K CRISI@8.82*R",{tr:'D'});
po(K,"ORA@9.33*O CHE@9.54*B|SONO@9.78*I IN@9.97*R|CRISI@10.16*I",{tr:'H'});
po(O,"PERCHÉ@10.41*B|IL@10.68*K GIOVANE@10.85*I|SI@11.19*R ALZA@11.46*K",{tr:'V'});
po(I,"CI@11.97*B HAN@12.18*K|DATO@12.26*O PER@12.46*B|BRUCIATI@12.75*R",{tr:'C',ld:.36,du:.58});
po(B,"NON@13.18*I CI@13.38*K|HANNO@13.46*R DATO@13.6*O|IMPORTANZA@13.81*I",{tr:'D'});
po(R,"HANNO@14.74*I|PESATO@15.11*K|IN@15.52*O GRAMMI@15.7*B^300|#@15.72*I^190",{tr:'S'});
po(K,"LA@15.98*B NOSTRA@16.1*O|INADEGUATEZZA@16.4*I",{tr:'V'});
po(O,"ORA@17.28*R CERCANO@17.6*K|UN@18.07*B MIO@18.22*I|AMICO@18.36*I",{tr:'H',tabs:1});
po(B,"MENTRE@18.68*K LUI@18.92*O|CERCA@19.1*R|LA@19.36*K CALMA@19.68*I^150",{tr:'D'});
po(I,"NON@20.21*K ABBIAMO@20.45*B|MAI@20.73*O|UCCISO@20.91*R",{tr:'V'});
po(R,"VOLEVAM@21.45*B|FELICE@21.87*O|MAMMA@22.38*I",{tr:'S',rep:[22.72,23.06,23.4]});
po(K,"GIOVANE@23.95*B|CLASSE@24.6*I|OPERAIA@24.9*O",{tr:'H'});
po(O,"MANDA@25.46*K DA@25.85*I|BERE@25.98*R|IN@26.17*K QUARTIERE@26.35*B",{tr:'V'});
po(B,"NON@26.75*I HO@26.98*K|MAI@27.13*R VISTO@27.32*I|UN@27.54*K BORGHESE@27.72*O",{tr:'D'});
po(I,"FAR@28.1*K LO@28.33*R|STESSO@28.54*B",{tr:'H'});
po(R,"PER@28.74*K LA@29.02*O|GENTE@29.28*I",{tr:'V'});
po(R,"22SIMBA@30.35*I",{tr:'S'});
/* ---- carta ---- */
// rettangolo dai bordi strappati; d = quanto sporge il bordo bianco
const torn=(X,Y,w,h,sd,d,am)=>{const p=new Path2D(),st=26;let f=1;const L=(a,b)=>{f?p.moveTo(a,b):p.lineTo(a,b);f=0};const n=Math.ceil(w/st),m=Math.ceil(h/st);
 for(let i=0;i<n;i++)L(X+w*i/n,Y-d+rs(sd,i)*am);for(let i=0;i<m;i++)L(X+w+d+rs(sd+1,i)*am,Y+h*i/m);for(let i=n;i>0;i--)L(X+w*i/n,Y+h+d+rs(sd+2,i)*am);for(let i=m;i>0;i--)L(X-d+rs(sd+3,i)*am,Y+h*i/m);p.closePath();return p};
function paper(X,Y,w,h,sd,c){x.fillStyle='rgba(12,10,8,.28)';x.save();x.translate(7,11);x.fill(torn(X,Y,w,h,sd+9,3,4));x.restore();x.fillStyle=FR;x.fill(torn(X,Y,w,h,sd+5,4,5));x.fillStyle=c;x.fill(torn(X,Y,w,h,sd,-3,4.5))}
const cam=(p,t)=>{let r=null;for(const c of p.ws){const e=ex(t-c.t+.07,15);if(c!==p.ws[0]&&t-c.t+.07<=0)break;const q=[c.x,c.y,c.x+c.w,c.y+c.h+(p.tabs&&c.s==='AMICO'?190:0)];if(!r){r=q;continue}const n=[min(r[0],q[0]),min(r[1],q[1]),max(r[2],q[2]),max(r[3],q[3])];r=r.map((v,i)=>mix(v,n[i],e))}
 const z=min(W/(r[2]-r[0]+150),H/(r[3]-r[1]+110),2.1)*(p.ws.length<2?1:1+.03*(t-p.t));let pu=1;for(const c of p.ws)pu+=({SBATTI:.13,BRUCIATI:.06,UCCISO:.06,CRISI:.06,MAMMA:.05}[c.s]||.022)*hit(t,c.t-LEAD,11);return{x:(r[0]+r[2])/2,y:(r[1]+r[3])/2,z:z*pu}};
const halfs=(c,sd,sk)=>{const cx=c.w/2,cy=c.h/2,L=[];for(let i=0;i<=12;i++)L.push([mix(-cx-40,cx+40,i/12),mix(sk,-sk,i/12)+rs(sd,i)*9]);const a=new Path2D(),b=new Path2D();for(const [p,Y] of[[a,-cy-60],[b,cy+60]]){L.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.lineTo(cx+40,Y);p.lineTo(-cx-40,Y);p.closePath()}return[a,b,L]};
const cut=(L,c,w=9)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();L.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()};
function piece(c,p,t,sd){const u=t-c.t+LEAD;if(u<0)return;const e=ex(u,26),an=rs(sd,3)*.016+(1-e)*rs(sd,5)*.22,sc=1+(c.s==='SBATTI'?1.5:.38)*(1-e),dx=(1-e)*rs(sd,7)*260,dy=(1-e)*rs(sd,8)*160;
 x.save();x.translate(c.x+c.w/2+dx,c.y+c.h/2+dy);x.rotate(an);x.scale(sc,sc);if(c.s==='IMPORTANZA'){const q=1-.5*s3(t,14.02,14.5);x.scale(q,q)}if(c.s==='INADEGUATEZZA'){x.translate(-c.w/2,0);x.rotate(.085*s3(t,16.86,17.1));x.translate(c.w/2,0)}
 const s=c.s==='#'?Math.round(1000*s3(t,15.72,16.0))+' G':c.s,tx=INK[c.c],X=-c.w/2,Y=-c.h/2,base=(tc=tx)=>{paper(X,Y,c.w,c.h,sd,c.c);word(s,0,0,c.k,tc)};
 if(s==='CRISI'){const [a,b,L]=halfs(c,sd,c.h*.3),g=ex(u-.13,14);for(const [q,d] of[[a,-1],[b,1]]){x.save();x.translate(d*26*g,d*c.h*.075*g);x.rotate(d*.028*g);x.clip(q);base();if(g>.02)cut(L,FR);x.restore()}}
 else if(s==='PIANGE'){const n=6;for(let i=0;i<n;i++){const d=c.h*.2*s3(u,.03+i*.012,.17+i*.02)*rn(sd,i+20);x.save();x.beginPath();x.rect(mix(X,-X,i/n)-(i?0:60),Y-80,c.w/n+(i===n-1||!i?60:0)+1,c.h+300);x.clip();x.translate(0,d);base();x.restore()}}
 else if(s==='BRUCIATI'){base();const b=mix(c.h/2+20,-c.h*.02,s3(u,.03,.3)),q=new Path2D(),l=[];for(let i=0;i<=40;i++)l.push([mix(X-20,-X+20,i/40),b+rs(sd,i)*16+sin(i*.9+t*5)*12]);l.forEach((v,i)=>i?q.lineTo(...v):q.moveTo(...v));q.lineTo(-X+20,-Y+40);q.lineTo(X-20,-Y+40);q.closePath();x.save();x.clip(torn(X,Y,c.w,c.h,sd,4,5));x.save();x.clip(q);x.fillStyle=K;x.fillRect(X-20,Y,c.w+40,c.h+40);word(s,0,0,c.k,O);x.restore();cut(l,O,8);x.restore()}
 else if(s==='UCCISO'){const g=s3(u,.1,.22);base(g>0?lc(tx,p.bg,g):tx);if(g>0){x.save();x.clip(pathWord(s,0,0,c.k));x.translate(9*g,12*g);x.fillStyle=lc(p.bg,K,.3);x.fillRect(X,Y,c.w,16);x.restore()}}
 else base();x.restore()}
function poster(p,t,cm){x.save();x.fillStyle=p.bg;x.fillRect(0,0,W,H);const c=cm||cam(p,t);x.translate(W/2,H/2);x.scale(c.z,c.z);x.translate(-c.x,-c.y);
 if(p.tabs){const a=p.ws.at(-1),u=t-a.t,n=11;for(let i=0;i<n;i++){const e=ex(u-i*.012,18);if(e<=0)continue;const w=a.w/n,off=[2,5,6,9].indexOf(i),g=off<0?0:cl((u-.1-off*.045)/.3);x.save();x.translate(a.x+w*(i+.5),a.y+a.h-8);x.translate(rs(i,2)*120*g,900*g*g);x.rotate(rs(i,4)*.03+rs(i,6)*1.2*g);x.scale(1,e);paper(-w/2+3,0,w-6,205,i+70,I);x.rotate(PI/2);word('AMICO',104,0,(w*.4)/cap,K);x.restore()}}
 p.ws.forEach((w,i)=>piece(w,p,t,p.i*31+i*7+1));
 if(p.rep)p.rep.forEach((a,j)=>{const m=p.ws.at(-1),q=[[-20,-m.h*.98],[15,-m.h*1.95],[0,0]][j];piece({...m,t:a,x:m.x+q[0],y:m.y+q[1],c:[O,B,K][j]},p,t,500+j*9)});
 x.restore()}
/* ---- strappi ---- */
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d')]};
const [oA,cA]=mk(),[oB,cB]=mk();
const TR0=.15,TR1=.2;
const jag=(a,b,sd)=>{const n=44,L=[],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);for(let i=0;i<=n;i++){const o=rs(sd,i)*13+sin(i*.55+sd)*16;L.push([a[0]+dx*i/n-dy/l*o,a[1]+dy*i/n+dx/l*o])}return L};
function shard(img,L,corners,mv,sd,side){const path=(o)=>{const p=new Path2D();L.forEach((q,i)=>{const X=q[0]+side[0]*(o?16+rs(sd+3,i)*9:0),Y=q[1]+side[1]*(o?16+rs(sd+3,i)*9:0);i?p.lineTo(X,Y):p.moveTo(X,Y)});corners.forEach(q=>p.lineTo(...q));p.closePath();return p};
 x.save();x.translate(mv[3],mv[4]);x.rotate(mv[2]);x.translate(mv[0]-mv[3],mv[1]-mv[4]);x.save();x.translate(side[0]*16,18);x.fillStyle='rgba(10,8,6,.34)';x.fill(path(1));x.restore();x.fillStyle=FR;x.fill(path(1));x.clip(path(0));x.drawImage(img,0,0);x.restore()}
function tear(img,tr,u,sd){const e=u*u*(1.6-.6*u),g=min(1,u*3),E=300;
 if(tr==='V'){const L=jag([1060,-40],[820,H+40],sd),o=26*g+1500*e*e;shard(img,L,[[-E,H+E],[-E,-E]],[-o,60*e,-.2*e-.012*g,0,H],sd,[1,0]);shard(img,L,[[W+E,H+E],[W+E,-E]],[o,60*e,.2*e+.012*g,W,H],sd,[-1,0])}
 else if(tr==='H'){const L=jag([-40,600],[W+40,480],sd),o=22*g+900*e*e;shard(img,L,[[W+E,-E],[-E,-E]],[0,-o,-.14*e-.01*g,0,0],sd,[0,1]);shard(img,L,[[W+E,H+E],[-E,H+E]],[0,o,-.14*e-.01*g,W,H],sd,[0,-1])}
 else if(tr==='D'){const L=jag([-60,900],[W+60,180],sd),o=20*g+1150*e*e;shard(img,L,[[W+E,-E],[-E,-E]],[-o*.5,-o,-.1*e,0,0],sd,[.35,.94]);shard(img,L,[[W+E,H+E],[-E,H+E]],[o*.5,o,-.1*e,W,H],sd,[-.35,-.94])}
 else if(tr==='S'){const n=5;let P=jag([-E,-40],[-E,H+40],sd);for(let i=0;i<n;i++){const a=W*(i+1)/n+rs(sd,i+50)*60,N=i===n-1?jag([W+E,-40],[W+E,H+40],sd):jag([a,-40],[a+rs(sd,i+60)*80,H+40],sd+i+1),q=cl(u*1.5-i*.1),d=i%2?1:-1;shard(img,N,[...P].reverse(),[0,d*(14*g+1250*q*q),d*.06*q,W*(i+.5)/n,H/2],sd+i,[1,0]);P=N}}
 else{const r=150,yf=mix(H+40,-760,s3(u,0,1)),top=yf-max(0,H-yf-PI*r),Z=1.1;if(yf>0){x.save();x.beginPath();x.rect(0,0,W,yf);x.clip();x.drawImage(img,0,0);x.restore()}
  x.fillStyle='rgba(10,8,6,.3)';x.fillRect(0,yf+r,W,40);const n=9;for(let i=0;i<n;i++){const a=mix(PI/2,PI,i/n),b=mix(PI/2,PI,(i+1)/n),Y0=yf+r*sin(a)*1.02,Y1=yf+r*sin(b)*1.02;if((H-yf)<a*r)break;x.fillStyle=lc('#8E8674',FR,(i+1)/n);x.fillRect(0,Y1-1,W,Y0-Y1+2)}
  if(H-yf>PI*r){x.fillStyle=FR;x.beginPath();x.moveTo(0,yf+2);x.lineTo(W,yf+2);for(let i=30;i>=0;i--)x.lineTo(mix(-W*.05,W*1.05,i/30),top+rs(sd,i)*10);x.closePath();x.fill()}}}
/* ---- muro finale: tutti i manifesti insieme formano GENTE ---- */
const N7=7,mini={},GK=min(W*N7*.95/lw('GENTE'),H*N7*.62/cap),GP=pathWord('GENTE',0,0,GK),last=PS.length-2;
const mn=i=>{if(!mini[i]){const [c,g]=mk(),s=x;x=g;poster(PS[i],PS[i+1].t-.2);x=s;const d=document.createElement('canvas');d.width=640;d.height=360;const q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,640,360);mini[i]=d}return mini[i]};
function wall(t){const e=s3(t,29.3,29.78),z=Math.pow(1/N7,e)*(1+.05*(1-ex(t-29.78,3))*(t>29.78?1:0)+(t>29.78?0:.05*e));x.save();x.fillStyle=K;x.fillRect(0,0,W,H);x.translate(W/2,H/2);x.scale(z,z);
 const h=(N7-1)/2;for(let a=-h-1;a<=h+1;a++)for(let b=-h-1;b<=h+1;b++){if(!a&&!b)continue;const X=b*W,Y=a*H;if(abs(X)-W/2>W/2/z||abs(Y)-H/2>H/2/z)continue;const id=1+((a+9)*7+(b+9)*3+(a*b+40)*2)%(last-1);x.drawImage(mn(id),X-W/2,Y-H/2,W+2,H+2)}
 x.save();x.beginPath();x.rect(-W/2,-H/2,W,H);x.clip();x.translate(-W/2,-H/2);poster(PS[last],t);x.restore();
 const k=s3(t,29.42,29.72);if(k>0){const q=new Path2D();q.rect(-W*6,-H*6,W*12,H*12);q.addPath(GP);x.globalAlpha=.94*k;x.fillStyle=R;x.fill(q,'evenodd');x.globalAlpha=.6*s3(t,29.5,29.78);x.fillStyle=FR;x.fill(GP);x.globalAlpha=1}x.restore()}
PS.at(-1).i=0;
const view=(i,t)=>i===last&&t>29.3?wall(t):poster(PS[i],t);
let sub;const [oS,cS]=mk();
function draw(t){let i=PS.length-1;while(i>0&&t<PS[i].t-(PS[i].ld||TR0))i--;x.setTransform(1,0,0,1,0,0);const p=PS[i],du=p.du||TR0+TR1,u=i?cl((t-p.t+(p.ld||TR0))/du):1;
 view(i,t);if(u<1){const s=x;x=cA;x.setTransform(1,0,0,1,0,0);view(i-1,t);x=s;tear(oA,p.tr,u,i*13+5)}}
const TT=PS.flatMap(p=>p.ws.map(w=>w.t));
window.seek=t=>{t=cl(t,0,DUR);if(t>DUR-.12)t=DUR;if(t>=DUR-1e-6)t=0;const fast=TT.some(a=>a>0&&t>a-.18&&t<a+.24)||(t>29.28&&t<29.85||t>.05&&t<.9||t>11.6&&t<12.3||t>14&&t<14.5);if(!fast){x=mctx;draw(t);return}
 x=cS;mctx.setTransform(1,0,0,1,0,0);for(let i=0;i<4;i++){draw(max(0,t+(i-1.5)*.0014));mctx.globalAlpha=1/(i+1);mctx.drawImage(oS,0,0)}mctx.globalAlpha=1};
seek(0);
