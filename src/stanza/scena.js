const F=__GLYPHS__;
/* STANZA: dentro la testa; ogni frase sta su una parete, la camera si gira o passa attraverso le parole */
const W=1920,H=1080,DUR=65.6;
const O='#5C6145',R='#CDA097',G='#BCC6C2',K='#111210',I='#F3EEE4';
const mctx=document.getElementById('c').getContext('2d');let x=mctx;
const P=60/98.9,B0=.1,LEAD=.035;
const {sin,cos,PI,abs,max,min,floor}=Math;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const ex=(t,k=18)=>t<=0?0:1-Math.exp(-k*t),hit=(t,a,k=9)=>t<a?0:Math.exp(-k*(t-a));
const s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(u*6-15)+10)};
const pulse=(t,k=7)=>{const p=(((t-B0)/P)%1+1)%1*P;return Math.exp(-k*p)},beat=t=>floor((t-B0)/P+1e-6),bt=n=>B0+n*P;
const rgb=c=>c[0]==='r'?c.match(/\d+/g).map(Number):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lc=(a,b,k)=>{if(k<=0)return a;const p=rgb(a),q=rgb(b);return `rgb(${p.map((v,i)=>mix(v,q[i],k)|0)})`};

const INK={[O]:[I,R],[R]:[K,O],[G]:[K,O],[K]:[I,R],[I]:[K,O]},SIDE={[O]:'#3E4230',[R]:'#8F6A62',[G]:'#7F8A85',[K]:'#4A4A45',[I]:'#A8A293'};
/* ---- lettere come poligoni, cosi' possono stare nello spazio ---- */
const cap=F.cap,GL={},TR=8,SP=200;
for(const c in F.G){const g=F.G[c],ct=[];let cur=null,a=0,b=0;for(const [k,...v] of g.p){if(k==='M'){cur=[[v[0],v[1]]];ct.push(cur)}else if(k==='L')cur.push([v[0],v[1]]);else if(k==='Q')for(let j=1;j<=5;j++){const u=j/5,w=1-u;cur.push([w*w*a+2*w*u*v[0]+u*u*v[2],w*w*b+2*w*u*v[1]+u*u*v[3]])}else if(k==='C')for(let j=1;j<=6;j++){const u=j/6,w=1-u;cur.push([w**3*a+3*w*w*u*v[0]+3*w*u*u*v[2]+u**3*v[4],w**3*b+3*w*w*u*v[1]+3*w*u*u*v[3]+u**3*v[5]])}if(k!=='Z')[a,b]=v.slice(-2)}GL[c]={a:g.a,ct}}
const pos=s=>{let X=0;const r=[];for(let i=0;i<s.length;i++){r.push(X);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return[r,X]},lw=s=>pos(s)[1];
/* ---- camera al centro di una stanza cubica ---- */
const DD=960,FO=960*1.04;let CY=1,SY=0,CP=1,SNP=0,AX=0;
const cam=(yaw,pit,ord)=>{CY=cos(yaw);SY=sin(yaw);CP=cos(pit);SNP=sin(pit)};
const pr=(px,py,z=0)=>{const X=px-960,Y=py-540,Z=DD-z,x1=X*CY-Z*SY,z1=X*SY+Z*CY,y2=Y*CP-z1*SNP,z2=max(50,Y*SNP+z1*CP);return[960+FO*x1/z2,540+FO*y2/z2]};
const poly=p=>{x.beginPath();p.forEach((q,i)=>{const v=pr(...q);i?x.lineTo(...v):x.moveTo(...v)});x.closePath()};
const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
// parola sulla parete; f sposta ogni lettera {x,y,z,r,s,c}; z = quanto esce dal muro
function put(s,X,Y,k,c,{f,z=0,mir,line}={}){const [r,L]=pos(s);for(let i=0;i<s.length;i++){const g=GL[s[i]],o=f?f(i,s.length)||{}:{},cx=X+(r[i]+g.a/2)*k+(o.x||0),cy=Y-cap*k/2+(o.y||0),q=k*(o.s??1),cr=cos(o.r||0),sr=sin(o.r||0),zz=z+(o.z||0);x.beginPath();for(const ct of g.ct){for(let j=0;j<ct.length;j++){const u=(ct[j][0]-g.a/2)*q,v=(ct[j][1]+cap/2)*q;let px=cx+u*cr-v*sr;const py=cy+u*sr+v*cr;if(mir)px=2*mir-px;const t=pr(px,py,zz);j?x.lineTo(t[0],t[1]):x.moveTo(t[0],t[1])}x.closePath()}if(line){x.strokeStyle=c;x.lineWidth=line;x.lineJoin='round';x.stroke()}else{x.fillStyle=o.c||c;x.fill()}}}
const ext=(s,X,Y,k,c,sd,d,o={})=>{const n=d>4?24:0,z=(o.z||0)+min(50,d*.2);for(let i=0;i<n;i++)put(s,X,Y,k,sd,{...o,z:z-d*1.5*(1-i/n)});put(s,X,Y,k,c,{...o,z})};
/* ---- pareti ---- */
const WL=[];
// ogni riga prende tutta la larghezza che puo'; si abbassano solo le righe troppo alte
const ACC=/[ÀÈÉÌÒÙ]/;
const layout=p=>{const bx=p.box||[165,130,1590,820],gap=p.gap??56;p.L=p.R.map((_,r)=>{const js=[...Array(r+1).keys()],ac=js.map(j=>j&&p.R[j].w.some(w=>ACC.test(w.s))?1.2:1),hs=js.map(j=>min(bx[2]/p.R[j].len*cap,p.R[j].m||p.m||520)),av=bx[3]-gap*r;let lo=0,hi=520;for(let i=0;i<30;i++){const m=(lo+hi)/2;hs.reduce((a,h,j)=>a+min(h,m)*ac[j],0)>av?hi=m:lo=m}const H=hs.map(h=>min(h,lo===0?h:(lo+hi)/2));let y=bx[1]+(av-H.reduce((a,h,j)=>a+h*ac[j],0))/2;return js.map(j=>{y+=H[j]*ac[j];const k=H[j]/cap,o={k,y,x:bx[0]+(bx[2]-p.R[j].len*k)*(p.al??0)};y+=gap;return o})})};
// gr: gruppo di righe su una parete; d = direzione del giro (r l u d) oppure + = si passa attraverso le parole
const gr=(d,bg,rows,o={})=>{const g={...o};g.R=rows.split('|').map(l=>{const [q,m]=l.split('#'),w=q.trim().split(' ').map(v=>{const [s,t]=v.split('@');return{s,t:+t,w:lw(s)}});return{w,t:w[0].t,m:m&&+m,len:w.reduce((a,b)=>a+b.w,0)+SP*(w.length-1)}});g.t=g.R[0].t;layout(g);if(d==='+')WL.at(-1).g.push(g);else WL.push({d,bg,g:[g],t:g.t})};
function words(g,t){const out=[];g.R.forEach((R,j)=>{let o={...g.L[j][j]};for(let r=j+1;r<g.R.length;r++){const e=ex(t-g.R[r].t+LEAD+.03,22),n=g.L[r][j];o={k:mix(o.k,n.k,e),y:mix(o.y,n.y,e),x:mix(o.x,n.x,e)}}let X=o.x;R.w.forEach(w=>{out.push({...w,x:X,y:o.y,k:o.k,W:w.w*o.k,C:cap*o.k,u:t-w.t+LEAD});X+=(w.w+SP)*o.k})});return out}
const FL=[];
const tint=(c,t)=>{for(const [a,f,k] of FL)c=lc(c,f,hit(t,a-.02,k||11)*.9);return c};
function wall(w,t,ang){const bg=lc(tint(w.bg,t),K,.3*sin(ang)**2),[tx,ac]=INK[w.bg];w.now=bg;x.fillStyle=bg;poly(box(-2,-422,1922,1502));x.fill();
 w.g.forEach((g,gi)=>{const nx=w.g[gi+1];let fly=0;if(nx){const u=cl((t-nx.t+.13)/.17);if(u>=1)return;fly=930*u*u*u}
  const ws=words(g,t),on=ws.filter(q=>q.u>=0),last=on.at(-1);for(const q of on){const c=q===last?ac:lc(tx,ac,hit(t,ws[ws.indexOf(q)+1]?.t-LEAD,14));
   const z=fly+430*Math.exp(-19*(q.u+.012))+(q===last?24*pulse(t,6):0);const f=FX[q.s+'@'+q.t]||FX[q.s];x.save();if(f)f(q,c,z,t,{tx,ac,bg,side:SIDE[w.bg]});else put(q.s,q.x,q.y,q.k,c,{z});x.restore()}})}
/* ---- cosa fanno le parole ---- */
const solid=(d,k=8,c)=>(q,_,z,t,o)=>ext(q.s,q.x,q.y,q.k,c||o.tx,o.side,d*ex(q.u,k),{z});
const wave=(q,c,z,t)=>put(q.s,q.x,q.y,q.k,c,{z,f:(i,n)=>({z:150*sin(q.u*7-i*.8)*Math.exp(-.5*q.u)*ex(q.u,5)*(i>0),y:-22*sin(q.u*7-i*.8)*ex(q.u,5)})});
const echo=(n,zz)=>(q,c,z,t,o)=>{for(let i=n;i>0;i--){const e=ex(q.u-.05*i,14);if(e>0)for(const s of[-1,1])put(q.s,q.x,q.y+s*i*(q.C+40)*e,q.k,lc(o.bg,c,.62-.16*i),{z})}put(q.s,q.x,q.y,q.k,c,{z:z+40*ex(q.u,8)})};
const half=(q,c,z,a,b,dx,dy,r=0)=>{x.save();poly(a.map(p=>[p[0]+dx,p[1]+dy]));x.clip();put(q.s,q.x+dx,q.y+dy,q.k,c,{z});x.restore()};
const FX={
 'UOOOH':wave,
 'SBAGLI':(q,c,z)=>put(q.s,q.x,q.y,q.k,c,{z,f:i=>i===2?{r:PI*ex(q.u-.1,13)}:{}}),
 'GRANDI':solid(230),'ALTRI@61.97':null,
 'APRIRE':(q,c,z,t)=>{const g=.24*q.C*s3(q.u,.1,.3)*(1-s3(t,8.96,9.07)),m=q.y-q.C/2;half(q,c,0,box(-500,m-900,2500,m),0,0,-g);half(q,c,0,box(-500,m,2500,m+900),0,0,g)},
 'COGLIONE':solid(260),
 'ZERO':(q,c,z,t)=>{const n=max(0,99-floor(q.u/.24*99));put(q.u<.24?(''+n):'ZERO',q.x,q.y,q.k,c,{z:0})},
 'MILLE':(q,c,z,t)=>{const n=floor(cl(q.u/.17)*999);put(q.u<.17?''+n:'MILLE',q.x,q.y,q.k,c,{z:0})},
 'CONVINZIONE':echo(2),'CONVINTI':(q,c,z)=>put(q.s,q.x,q.y,q.k,c,{z}),
 'TROPPO':solid(470,3.5),
 'DISTURBO':(q,c,z,t)=>{const n=floor(t*24);put(q.s,q.x,q.y,q.k,c,{z,f:i=>({x:22*sin(n*12.9+i*78.2),y:26*sin(n*4.1+i*37.7),r:.1*sin(n*7.7+i*9.1)})})},
 'ATTENZIONE':solid(240),
 'PERSO':(q,c,z)=>{const e=s3(q.u,.08,.42);put(q.s,q.x,q.y,q.k,c,{z:z-900*e,f:i=>({r:.35*e*sin(i*2+1),x:60*e*sin(i*3)})})},
 'DUBBI':(q,c,z,t)=>put(q.s,q.x,q.y,q.k,c,{z,f:i=>({r:.17*sin(t*10+i*1.3)*ex(q.u,8),y:16*sin(t*8+i*2)*ex(q.u,8)})}),
 'CIECO':(q,c,z)=>put(q.s,q.x,q.y,q.k,c,{z,line:10}),
 'MACELLO':(q,c,z)=>{const e=ex(q.u-.1,13),m=q.y-q.C*.5,a=q.C*.28,d=q.C*.12;half(q,c,0,[[-500,m-900],[2500,m-900],[2500,m-a],[-500,m+a]],0,-46*e,-d*e);half(q,c,0,[[-500,m+a],[2500,m-a],[2500,m+900],[-500,m+900]],0,46*e,d*e)},
 'SERVO':(q,c,z)=>{const e=s3(q.u,.1,.36);put(q.s,q.x,q.y,q.k,c,{z,f:i=>({r:.5*e,y:q.C*.14*e,s:1-.3*e})})},
 'MASCHERA':(q,c,z,t,o)=>{put(q.s,q.x,q.y,q.k,c,{z});const e=ex(q.u-.17,18);if(e>0){x.fillStyle=o.tx;poly(box(q.x-30,q.y-q.C*.72,q.x-30+(q.W+60)*e,q.y-q.C*.42).map(p=>[...p,60]));x.fill()}},
 'SPECCHIO':(q,c,z,t,o)=>{put(q.s,q.x,q.y,q.k,c,{z});const e=ex(q.u-.1,12);if(e>0)put(q.s,q.x+(1-e)*0,q.y+(q.C+56)*e,q.k,lc(o.bg,c,.55*e),{mir:960})},
 'VENDETTA':solid(250),'RE':solid(330,5),'RAP':solid(300,10),
 'TE@49.5':solid(260),'DAVVERO':solid(240),
 'VUOTO':(q,c,z)=>put(q.s,q.x,q.y,q.k,c,{z:-60*q.u}),
 'NIENTE':(q,c,z,t,o)=>{const e=cl((t-63.66)/.46);ext(q.s,q.x,q.y,q.k,o.tx,o.side,300*ex(q.u,7),{z:-9000*e*e*e})},
 'STO':solid(300,3),'QUELLO':solid(260,4),'UN@50.75':solid(320,3),'CHE@43.4':solid(260,3),'BENE@58.19':solid(260,4),'IMPARI@62.43':solid(240,4),
 '22SIMBA':(q,c,z,t,o)=>ext(q.s,q.x,q.y,q.k,c,o.side,150*ex(q.u,8)+50*pulse(t,6),{z})};
for(const k in FX)if(!FX[k])delete FX[k];
FL.push([11.58,I],[21.28,I],[44.76,I,9],[45.92,R],[53.2,R],[63.25,I,8]);
/* ---- testo ---- */
gr('r',I,'OH@.04|UOOOH@.88');
gr('r',O,'MA@1.5 IL@1.58|BENE@1.68 È@1.8|SOGGETTIVO@2.12');
gr('d',R,'E@2.66 DAGLI@2.8|ALTRI@3.02');gr('+',R,'NON@3.22|IMPARI@3.48');
gr('l',G,'NON@4.5 LO@4.76|IMPARI@4.92|DALLE@5.2|SCUOLE@5.46');
gr('r',K,'DAI@5.78 PIÙ@5.94|GRANDI@6.18');gr('+',K,'DALLE@6.38|TROIE@6.7');
gr('u',I,'DAGLI@7|SBAGLI@7.26');gr('+',I,'O@7.52 UNA@7.62|CANZONE@7.76');
gr('r',R,'DEVI@8.18 SOLO@8.54|APRIRE@8.78|IL@9.08 CUORE@9.24');
gr('d',O,'E@9.46 SO@9.6|METTERTI@9.78|IN@10.2|DISCUSSIONE@10.28');
gr('r',G,'TI@10.76 FA@10.9|SENTIRE@11.14');gr('+',G,'COGLIONE@11.58');
gr('l',I,'VEDI@12.18 GLI@12.46|ALTRI@12.56');gr('+',I,'ZERO@12.79|PROBLEM@13.1');
gr('u',K,'PENSI@13.31 DI@13.66|ESSERLO@13.76|TU@14.04 STESSO@14.3');
gr('r',R,'SONO@14.64 TUTTI@14.91|CONVINTI@15.3');gr('+',R,'DELLA@15.77 LORO@16');gr('+',R,'CONVINZIONE@16.29');
gr('d',G,'LA@17.13 TUA@17.34|TESTA@17.44');gr('+',G,'HA@17.68|MILLE@17.84');
gr('r',O,'GIRI@18.05');gr('r',K,'GIRI@18.12');gr('r',R,'GIRI@18.19');
gr('r',I,'PRIMA@18.27 DI@18.5|ARRIVARE@18.69');gr('+',I,'A@19.02 UN@19.12|NESSO@19.34');
gr('u',O,'PENSI@19.59|TROPPO@19.95');gr('l',K,'DIRANNO@20.22|HAI@20.5 UN@20.62|DISTURBO@20.76');gr('+',K,"DELL'@21.11#170|ATTENZIONE@21.28");
gr('r',G,'TI@21.98 DIRANNO@22.24|CHE@22.54 SEI@22.67|PERSO@22.86');
gr('d',R,'COSÌ@23.25 TANTO@23.48|CHE@23.76 CI@23.91|CREDERAI@24.12');gr('+',R,'TU@24.44|STESSO@24.72');
gr('r',I,'MA@25.03 CHI@25.36|SI@25.48 FA@25.64|DOMANDE@25.77');gr('+',I,'È@26.08#210|STUPIDO@26.2');
gr('l',O,'SOLO@26.64 AL@26.83|MOMENTO@27.07');
gr('u',G,'CHI@27.46 NON@27.82|HA@27.92 DUBBI@28');gr('r',K,'È@28.32#210|CIECO@28.44');
gr('r',R,'MANDANO@28.76|SOGNI@29.18');gr('+',R,'AL@29.4#170|MACELLO@29.52');
gr('d',I,'SE@29.84 CIÒ@30|CHE@30.16 CERCANO@30.28');gr('+',I,'È@30.62 UN@30.84|SERVO@30.96');
gr('l',O,'DIRANNO@31.33|DI@31.64 TE@31.9');gr('+',O,'SE@32.06 NON@32.15|SON@32.31 FELICI@32.49');gr('r',K,'DI@32.88 SE@33.07|STESSI@33.24');
gr('u',G,'AVRAI@33.84|DUBBI@34.43');gr('+',G,'SU@34.83 CHI@34.98|SEI@35.28');
gr('r',R,'SE@35.51 HAI@35.87|VOGLIA@36.3');gr('+',R,'DI@36.64#190|SAPERLO@36.84');gr('d',O,'DAVVERO@37.51');
gr('r',I,'SI@38.08|TENGONO@38.33');gr('+',I,'LA@38.65#190|MASCHERA@38.86');
gr('l',K,'ANCHE@39.23|DAVANTI@39.46');gr('+',K,'ALLO@39.78#150|SPECCHIO@40.1',{box:[165,120,1590,560],gap:46,al:.5});
gr('r',G,'TU@40.56|SCOPRITI@40.72|DA@41.05 TE@41.3');gr('u',R,'NON@41.6|ARRIVARCI@41.85');gr('+',R,'DA@42.36#190|VECCHIO@42.62');
gr('r',I,'E@43.06 SO@43.2|CHE@43.4');gr('d',O,'LA@44.35#190|VENDETTA@44.76');
gr('l',K,'NON@45.18 MI@45.33|FARÀ@45.52');gr('+',K,'RE@45.92',{al:.5,m:640});
gr('r',G,'MA@46.5|STO@47.2');gr('r',R,'CERCANDO@48.15|QUELLO@48.85');gr('+',R,'COME@49.13|TE@49.5');
gr('u',I,'HO@50|UN@50.75');gr('r',O,'VUOTO@51.21',{m:74,al:.5});
gr('r',K,'E@52.13 SCRIVE@52.36|BENE@52.54|TESTI@52.82');gr('+',K,'RAP@53.2',{al:.5,m:640});
gr('d',R,'MA@53.6|UOOOH@53.95');
gr('l',G,'VOGLIO@55.42|IMPARARE@55.71');gr('r',I,'DA@56.15 CHI@56.32|SI@56.47|ACCONTENTA@56.65');gr('+',I,'PER@57.35 STARE@57.76|BENE@58.19');
gr('r',K,'OH@58.95|UOOOH@59.55');
gr('u',O,'MA@60.35 IL@60.6|BENE@60.7 È@60.85|SOGGETTIVO@61.05');gr('r',R,'E@61.65 DAGLI@61.83|ALTRI@61.97');gr('+',R,'NON@62.15|IMPARI@62.43');
gr('d',K,'NIENTE@63.25',{al:.5});
gr('r',G,'22SIMBA@64.25',{al:.5});
/* ---- giri ---- */
const N=WL.length,T=WL.map(w=>w.t);T.push(DUR);const fastG=i=>i<N&&(WL[i].g[0].R[0].w[0].s==='GIRI'||abs(T[i]-18.27)<.01);
const A=i=>i===N?DUR-.3:fastG(i)?T[i]-.055:T[i]-.17,BB=i=>i===N?DUR:fastG(i)?T[i]+.015:T[i]+.1;
function draw(t){let i=N;while(i>0&&t<A(i))i--;x.setTransform(1,0,0,1,0,0);const k=i?(fastG(i)?cl((t-A(i))/(BB(i)-A(i))):s3(t,A(i),BB(i))):1;
 const sw=sin(t*2*PI/DUR*14)*.016,sp=sin(t*2*PI/DUR*9)*.01,d=i===N?'r':WL[i].d,g=d==='r'||d==='d'?1:-1,yaw=d==='r'||d==='l';
 const view=a=>yaw?cam(a+sw,sp):cam(sw,a+sp);
 x.fillStyle=K;x.fillRect(0,0,W,H);
 const nxt=()=>{const a=-g*PI/2*(1-k);view(a);wall(WL[i%N],i===N?0:t,a)},prv=()=>{const a=g*PI/2*k;view(a);wall(WL[i-1],t,a)};
 if(k<1){if(k<.5){nxt();prv()}else{prv();nxt()}}else nxt()}
const off=document.createElement('canvas');off.width=W;off.height=H;const octx=off.getContext('2d');
window.seek=t=>{t=cl(t,0,DUR);const fast=T.some((_,i)=>i&&t>A(i)-.01&&t<BB(i)+.01)||WL.some(w=>w.g.some((g,j)=>j&&abs(t-g.t+.03)<.1));const n=fast?4:1;if(n===1){x=mctx;draw(t);mctx.setTransform(1,0,0,1,0,0);return}
 x=octx;for(let i=0;i<n;i++){draw(cl(t+(i-(n-1)/2)*.0014,0,DUR));mctx.globalAlpha=1/(i+1);mctx.drawImage(off,0,0)}mctx.globalAlpha=1};
seek(0);
