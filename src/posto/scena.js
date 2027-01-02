const F=__GLYPHS__;
/* IL POSTO VUOTO: le parole sono tessere che riempiono le caselle vuote di un tabellone in 3D */
const W=1920,H=1080,DUR=21.4,LEAD=.03,BT=60/140.15,B0=.33;
const V='#7B3145',P='#D6B1A3',G='#5A5874',K='#141217',I='#EFE8DC';
const COL={V,P,G,K,I},INK={[V]:I,[P]:K,[G]:I,[K]:I,[I]:K};
const {sin,cos,min,max,abs,floor,PI}=Math;
const mctx=document.getElementById('c').getContext('2d');let x=mctx;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k,ex=(u,k)=>u<=0?0:1-Math.exp(-k*u),s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(6*u-15)+10)},hit=(t,a,k)=>t<a?0:Math.exp(-k*(t-a));
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lc=(a,b,k)=>{const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.round(mix(v,q[i],cl(k))).toString(16).padStart(2,'0')).join('')};
const rn=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)},rs=(a,b)=>rn(a,b)*2-1;
const cap=F.cap,GL={},TR=6;
for(const c in F.G){const g=F.G[c],ct=[];let cur=null,a=0,b=0;for(const [k,...v] of g.p){if(k==='M'){cur=[[v[0],v[1]]];ct.push(cur)}else if(k==='L')cur.push([v[0],v[1]]);else if(k==='Q')for(let j=1;j<=5;j++){const u=j/5,w=1-u;cur.push([w*w*a+2*w*u*v[0]+u*u*v[2],w*w*b+2*w*u*v[1]+u*u*v[3]])}else if(k==='C')for(let j=1;j<=7;j++){const u=j/7,w=1-u;cur.push([w**3*a+3*w*w*u*v[0]+3*w*u*u*v[2]+u**3*v[4],w**3*b+3*w*w*u*v[1]+3*w*u*u*v[3]+u**3*v[5]])}if(k!=='Z')[a,b]=v.slice(-2)}GL[c]={a:g.a,ct}}
const pos=s=>{let X=0;const r=[];for(let i=0;i<s.length;i++){r.push(X);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return[r,X]},lw=s=>pos(s)[1];
/* ---- tabellone ---- */
const GR=[],CW=2500,CH=1500;let gx=0,gy=0;const PATH=[[1,0],[0,1],[1,0],[0,-1]];
const gr=(bg,txt,o={})=>{const rows=txt.split('|').map(r=>{const [q,h]=r.split('^');return Object.assign(q.trim().split(' ').map(v=>{const m=v.match(/^(.+)@([-\d.]+)\*(\w)$/);return{s:m[1],t:+m[2],c:COL[m[3]],L:lw(m[1])}}),{mh:+h||470})});
 const PD=120,GP=34,M=60,pk=1.62,av=1000,nat=rows.map(r=>min((W-2*M-GP*(r.length-1)-PD*r.length)/r.reduce((a,c)=>a+c.L,0)*cap,r.mh)),fr=av-GP*(rows.length-1);let lo=0,hi=470;for(let i=0;i<30;i++){const m=(lo+hi)/2;nat.reduce((a,h)=>a+min(h,m)*pk,0)>fr?hi=m:lo=m}
 const hs=nat.map(h=>min(h,hi)),tot=hs.reduce((a,h)=>a+h*pk+GP,-GP);let y=-tot/2;const n=GR.length;
 if(n){const d=o.mv||PATH[(n-1)%4];gx+=d[0];gy+=d[1]}
 rows.forEach((r,j)=>{const k=hs[j]/cap,h=hs[j]*pk,sum=r.reduce((a,c)=>a+c.L*k+PD,0)+GP*(r.length-1),st=W-2*M-sum<620?(W-2*M-sum)/r.length:0;let X=-(sum+st*r.length)/2;r.forEach(c=>{const w=c.L*k+PD+st;Object.assign(c,{x:X+w/2,y:y+h/2,w,h,k});X+=w+GP});y+=h+GP});
 const ws=rows.flat();ws.forEach((w,i)=>{w.id=n*17+i;w.i=i});GR.push({bg,ws,t:ws[0].t,cx:gx*CW,cy:gy*CH,n,...o})};
gr(I,"IN@.03*K QUESTO@.48*G|MONDO@.72*V");
gr(G,"IO@1.08*I MI@1.28*K|PRENDERÒ@1.48*P|IL@1.82*V MIO@1.92*K POSTO@2.05*I");
gr(P,"E@2.42*K TU@2.52*V SEDUTA@2.66*I|LÌ@3.02*G DA@3.21*K UN@3.31*V");
gr(K,"ALTRO@3.5*P|STRONZO@3.71*V");
gr(V,"MI@4.16*I VEDRAI@4.35*P");
gr(I,"SO@4.79*K CHE@5*G TI@5.14*V|SCAPPERÀ@5.35*P|UN@5.72*K SORRISO@5.85*V");
gr(G,"PARE@6.13*I E@6.5*K|PENSIERI@6.74*P");
gr(P,"NON@7.02*K SALE@7.22*I|NÉ@7.41*V SCENDE@7.57*G|'STO@7.88*I VINO@8.09*V",{pt:.72});
gr(K,"STO@8.36*G NELLA@8.6*I|STANZA@8.85*P|SOLO@9.13*V");
gr(V,"NELL'ATTO@9.34*K|FISICO@9.76*I");
gr(P,"L'AMORE@10.16*V|ROVINA@10.47*K");
gr(G,"FAMIGLIE@10.88*I|INTERE@11.33*P");
gr(I,"FIGURATI@11.66*V|COSA@12.2*K FA@12.42*G|CON@12.62*P UN@12.84*K RAGAZZINO@12.97*V^120");
gr(K,"VOLEVO@13.49*P|SPOSARTI@13.88*I");
gr(P,"IN@14.28*K UN@14.39*G|POSTO@14.52*V FIGO@14.93*I");
gr(V,"COSÌ@15.15*I|MALATO@15.45*P|CHE@15.86*K HO@15.95*G");
gr(G,"PENSATO@16.02*I|AD@16.35*K UN@16.43*V|FIGLIO@16.58*P");
gr(K,"COSÌ@16.85*I|MALATO@17.15*V");
gr(P,"CHE@17.59*K HO@17.68*G|BUTTATO@17.77*V TUTTO@18.18*I|IN@18.43*K UN@18.54*G CESTINO@18.67*K",{pt:.62});
gr(K,"IO@19.03*P NON@19.2*V|MI@19.33*G CAPISCO@19.54*I",{dive:1});
gr(V,"22SIMBA@20.3*I");
gr(I,"IN@21.43*K QUESTO@21.9*G|MONDO@22.2*V",{mv:[2,0],ld:.38,e1:-.075});
const LAST=GR.length-1,CE=GR[18].ws.at(-1);
/* ---- camera ---- */
const FF=3300;let CX=0,CYY=0,ZM=1,cy=1,sy=0,cp=1,sp=0,PZ=null;
const pr=(X,Y,z)=>{const a=(X-CX)*ZM,b=(Y-CYY)*ZM,c=z*ZM,x1=a*cy-b*sy,y1=a*sy+b*cy,y2=y1*cp-c*sp,d=y1*sp+c*cp,s=FF/max(400,FF-d);let u=960+x1*s,v=540+y2*s;if(PZ){u=PZ[0]+(u-PZ[0])*PZ[2];v=PZ[1]+(v-PZ[1])*PZ[2]}return[u,v]};
const camG=(g,t)=>{let r=null;for(const c of g.ws){const u=t-c.t+.1;if(c!==g.ws[0]&&u<=0)break;const e=ex(u,13),q=[c.x-c.w/2,c.y-c.h/2,c.x+c.w/2,c.y+c.h/2];if(!r){r=q;continue}const n=[min(r[0],q[0]),min(r[1],q[1]),max(r[2],q[2]),max(r[3],q[3])];r=r.map((v,i)=>mix(v,n[i],e))}
 const ya=(g.n%2?-1:1)*(g.n===LAST?-1:1)*.15*(1-.28*min(t-g.t+.3,2))*(g.n===LAST?-1:1)*(g.n===LAST?-1:1),pt=g.pt||.52,w=r[2]-r[0],h=r[3]-r[1],A=abs(sin(ya)),B=cos(ya);let z=min(W/(w*B+h*A+190),H/((h*B+w*A)*cos(pt)+170),1.35);
 for(const c of g.ws)z*=1+({POSTO:.1,STRONZO:.15,ROVINA:.07,CESTINO:.06}[c.s]||.02)*(c.s==='IN'&&c===g.ws[0]&&g.bg===I?0:hit(t,c.t-LEAD,10));return[g.cx+(r[0]+r[2])/2,g.cy+(r[1]+r[3])/2,z,ya,pt]};
/* ---- tessere ---- */
const TH=78,UP=40,HD=46;
const rr=(w,h,r)=>{const p=[],a=w/2-r,b=h/2-r;for(const [X,Y,s] of[[a,b,0],[-a,b,1],[-a,-b,2],[a,-b,3]])for(let i=0;i<=5;i++){const q=(s+i/5)*PI/2;p.push([X+r*cos(q),Y+r*sin(q)])}return p};
const pathOf=pts=>{x.beginPath();pts.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath()};
const text=(s,X,Y,z,k,rt,c)=>{const [r,L]=pos(s),cr=cos(rt),sr=sin(rt);x.fillStyle=c;for(let i=0;i<s.length;i++){x.beginPath();for(const ct of GL[s[i]].ct){ct.forEach((v,j)=>{const a=(r[i]+v[0]-L/2)*k,b=(v[1]+cap/2)*k,q=pr(X+a*cr-b*sr,Y+a*sr+b*cr,z);j?x.lineTo(...q):x.moveTo(...q)});x.closePath()}x.fill()}};
// stato di una tessera al tempo t
function st(c,g,t){const u=t-c.t+LEAD+(g.n===LAST?.07:0),A=.14;if(u<-A)return null;const o={dx:0,dy:0,z:UP,r:0,k:1,f:0},e=cl((u+A)/A),big={POSTO:1,STRONZO:1,MONDO:1,ROVINA:1}[c.s];
 if(u<0){if(big||c.id%3){o.z=UP+(big?950:520)*(1-e*e);o.r=rs(c.id,1)*.16*(1-e)}else{const q=1-Math.pow(1-e,2);const sd=c.x>0?1:-1;o.dx=sd*1100*(1-q);o.z=UP+HD+6-(HD+6)*cl((e-.8)/.2)}}
 o.f=hit(t,c.t-LEAD,9)*(u>=0&&!(c===g.ws[0]&&g.bg===I&&c.s==='IN')?1:0);
 if(u>.25){const b=floor((t-B0)/BT),tb=t-B0-b*BT,ld=g.ws.filter(w=>w.t<t-.25);if(ld.length&&ld[(b*3)%ld.length]===c)o.z-=26*hit(tb,0,9)*cl(tb/.03)}
 const s=c.s,T=c.t;
 if(s==='SCAPPERÀ'){const q=s3(u,.1,.36);o.dx+=150*q;o.dy-=30*q;o.z+=(HD+4)*s3(u,.06,.14);o.r=.07*q}
 if(s==='SALE')o.z+=250*ex(u-.04,9);
 if(s==='SCENDE')o.z-=(UP+34)*ex(u-.06,10);
 if(g.n===8&&s!=='SOLO')o.z-=(UP+40)*s3(t,9.1,9.26);
 if(g.n===10){const q=ex(t-10.5,11);o.r+=(s==='ROVINA'?-.1:.13)*q;o.dy+=(s==='ROVINA'?34:-34)*q;o.dx+=(s==='ROVINA'?60:-70)*q;o.z+=(HD+4)*min(1,q*3)}
 if(s==='MALATO'){o.r+=.055*sin(u*11)*ex(u,6);o.z+=14*ex(u,6)}
 if(s==='INTERE'||s==='FAMIGLIE')o.z+=60*max(0,sin((t-11.45-(s==='INTERE'?.08:0))*20))*(t>11.45&&t<11.69);
 if(s==='SPOSARTI'||s==='VOLEVO'){const q=s3(u,.08,.26);o.dy+=(s==='VOLEVO'?(t>13.95?17*s3(t,13.95,14.1):0):(t>13.95?-17*s3(t,13.95,14.1):0))}
 if(s==='BUTTATO'&&u>0){const q=cl(u/.38);o.z+=420*4*q*(1-q)*.6;o.r-=2*PI*s3(u,0,.38)*0+.5*sin(q*PI)}
 if(g.n===18&&s!=='CESTINO'){const q=cl((t-18.71-c.i*.008)/.17),m=q*q;o.dx+=(CE.x-c.x)*m;o.dy+=(CE.y-c.y)*m;o.z+=60*sin(PI*q)-q*q*q*70;o.k=1-.93*q*q;o.r+=rs(c.id,4)*2.2*m;if(q>=1)return null}
 if(g.n===19){const d=c.i*.03,q=s3(t,19.74+d,20.02+d);if(c.i%2||s==='CAPISCO'){o.r+=PI*q*(c.i===1?1:-1);o.z+=330*sin(PI*q)}else{o.r+=(c.i?-.16:.2)*q}}
 return o}
function hole(c,g){const b=g.bg,ct=rr(c.w+16,c.h+16,34).map(q=>[q[0]+g.cx+c.x,q[1]+g.cy+c.y]),top=ct.map(q=>pr(q[0],q[1],0));x.save();pathOf(top);x.fillStyle=lc(b,K,b===K?0:.62);if(b===K)x.fillStyle='#050406';x.fill();x.clip();pathOf(ct.map(q=>pr(q[0],q[1],-HD)));x.fillStyle=b===K?'#211E27':lc(b,K,.42);if(c===CE)x.fillStyle=K;x.fill();x.restore();return top}
function tile(c,g,o,t){const X=g.cx+c.x+o.dx,Y=g.cy+c.y+o.dy,cr=cos(o.r),sr=sin(o.r),ct=rr(c.w,c.h,28).map(([a,b])=>[X+(a*cr-b*sr)*o.k,Y+(a*sr+b*cr)*o.k]),z1=o.z,moved=abs(o.dx)+abs(o.dy)>8||abs(o.r)>.02&&o.z>UP+4,z0=(z1-TH*o.k>0||moved)?z1-TH*o.k:0;
 x.save();if(z1<=0){hole(c,g);x.save();pathOf(rr(c.w+16,c.h+16,34).map(q=>pr(q[0]+g.cx+c.x,q[1]+g.cy+c.y,0)));x.clip()}
 if(z1>0){const h=max(z0,0),l=(h+18)*.55;pathOf(ct.map(q=>pr(q[0]+l*.55+12,q[1]+l+12,0)));x.fillStyle='rgba(8,6,10,.34)';x.fill()}
 const topc=lc(c.c,c.c===I?P:I,o.f*.55),side=lc(c.c,K,c.c===K?0:.45),s2=lc(c.c,K,c.c===K?0:.6);
 if(z1>0||z1<0){const A=ct.map(q=>pr(q[0],q[1],z1)),B=ct.map(q=>pr(q[0],q[1],z1>0?z0:z1-10));const n=ct.length;for(let i=0;i<n;i++){const j=(i+1)%n,cross=(A[j][0]-A[i][0])*(B[i][1]-A[i][1])-(A[j][1]-A[i][1])*(B[i][0]-A[i][0]);if(cross>0)continue;x.fillStyle=c.c===K?'#34303C':(A[j][0]-A[i][0])<-abs(A[j][1]-A[i][1])*1.2?side:s2;x.beginPath();x.moveTo(...A[i]);x.lineTo(...A[j]);x.lineTo(...B[j]);x.lineTo(...B[i]);x.closePath();x.fill();x.strokeStyle=x.fillStyle;x.lineWidth=1;x.stroke()}
  pathOf(A);x.fillStyle=topc;x.fill();if(c.c===K&&g.bg===K||1){x.strokeStyle=lc(topc,I,.28);x.lineWidth=2;x.stroke()}}
 text(c.s,X,Y,z1,c.k*o.k,o.r,INK[c.c]);if(z1<=0)x.restore();x.restore()}
const BF=[[2.05,0,1],[3.71,V,3],[9.13,V,8],[10.47,V,10],[14.93,V,14],[18.67,V,18]];
function board(t,lo,hi,only){x.fillStyle=K;x.fillRect(0,0,W,H);const vis=GR.filter(g=>(only==null?g.n!==19&&abs(g.cx-CX)<CW*1.6&&abs(g.cy-CYY)<CH*1.9:g.n===only)&&g.n>=lo&&g.n<=hi);
 for(const g of vis){let b=g.bg;for(const [a,c,n] of BF)if(n===g.n&&c)b=lc(b,c,hit(t,a-LEAD,8)*.7);pathOf([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,q])=>pr(g.cx+a*CW/2,g.cy+q*CH/2,0)));x.fillStyle=b;x.fill();x.strokeStyle=b;x.lineWidth=1.5;x.stroke();for(const c of g.ws)hole(c,g)}
 const L=[];for(const g of vis)for(const c of g.ws){if(c===CE){const u=t-c.t+LEAD;if(u>0){x.save();pathOf(rr(c.w+16,c.h+16,34).map(q=>pr(q[0]+g.cx+c.x,q[1]+g.cy+c.y,0)));x.clip();text(c.s,g.cx+c.x,g.cy+c.y,-HD,c.k*(1+.25*Math.exp(-26*u)),0,lc(lc(I,P,hit(t,c.t,8)),K,s3(t,18.9,18.97)));x.restore()}continue}const o=st(c,g,t);if(o)L.push([c,g,o,(c.x+o.dx+g.cx)*sy+(c.y+o.dy+g.cy)*cy+(o.z>UP+60?o.z*3:0)])}
 L.sort((a,b)=>a[3]-b[3]);for(const [c,g,o] of L)tile(c,g,o,t)}
const setc=c=>{[CX,CYY,ZM]=c;cy=cos(c[3]);sy=sin(c[3]);cp=cos(c[4]);sp=sin(c[4])};
function draw(t){let i=LAST;while(i>0&&t<GR[i].t-(GR[i].dive?.05:GR[i].ld||.2))i--;const g=GR[i];x.setTransform(1,0,0,1,0,0);PZ=null;let c=camG(g,t);
 if(g.dive){const q=ex(t-g.t+.05,8);c=c.slice();c[2]*=mix(.55,1,q);setc(c);board(t,0,LAST,i);return}
 if(i&&t<g.t+.14){const e=s3(t,g.t-(g.ld||.2),g.t+(g.e1??.12)),p=camG(GR[i-1],t);if(GR[i-1].dive){}c=c.map((v,j)=>mix(p[j],v,e));c[2]*=1-.16*sin(PI*e)}
 setc(c);if(i===18&&t>18.82){const u=cl((t-18.82)/.16),q=pr(g.cx+CE.x,g.cy+CE.y,0);PZ=[q[0],q[1],1+26*u*u*u]}
 // dopo il tuffo, il pannello 19 sta da solo
 board(t,i>=20?20:0,i===20?20:i>=21?LAST:18,i===19?19:null);if(i===20&&t<g.t+.14){const e=s3(t,g.t-.2,g.t+.12);if(e<1){const k=GR[19];for(const w of k.ws)hole(w,k);for(const w of k.ws){const o=st(w,k,t);if(o)tile(w,k,o,t)}}}}
const off=document.createElement('canvas');off.width=W;off.height=H;const octx=off.getContext('2d');
const TT=GR.flatMap(g=>g.ws.map(w=>w.t));
window.seek=t=>{t=cl(t,0,DUR);const fast=t>.04&&(TT.some(a=>t>a-.23&&t<a+.2)||t>19.7&&t<20.2||t>18.6&&t<19.1||t>21.05);if(!fast){x=mctx;draw(t);return}
 x=octx;mctx.setTransform(1,0,0,1,0,0);for(let i=0;i<4;i++){draw(cl(t+(i-1.5)*.0014,0,DUR));mctx.globalAlpha=1/(i+1);mctx.drawImage(off,0,0)}mctx.globalAlpha=1};
seek(0);
