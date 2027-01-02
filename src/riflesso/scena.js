const F=__GLYPHS__;
/* RIFLESSO: ogni parola esce dall'acqua e sotto ha il suo doppio; la camera si tuffa, l'acqua di una scena e' il cielo della prossima */
const W=1920,H=1080,DUR=15.6;
const D='#D3A085',T1='#2C4A4D',M='#9486A3',K='#111417',I='#F3EDE2';
const mctx=document.getElementById('c').getContext('2d');let x=mctx;
const P=60/123,B0=.05,LEAD=.035;
const {sin,cos,PI,abs,max,min,floor}=Math;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const ex=(t,k=18)=>t<=0?0:1-Math.exp(-k*t),hit=(t,a,k=9)=>t<a?0:Math.exp(-k*(t-a));
const s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(u*6-15)+10)};
const pulse=(t,k=7)=>{const p=(((t-B0)/P)%1+1)%1*P;return Math.exp(-k*p)},beat=t=>floor((t-B0)/P+1e-6),bt=n=>B0+n*P;
const rgb=c=>c[0]==='r'?c.match(/\d+/g).map(Number):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lc=(a,b,k)=>{if(k<=0)return a;const p=rgb(a),q=rgb(b);return `rgb(${p.map((v,i)=>mix(v,q[i],k)|0)})`};
const Re=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
/* ---- lettere, sempre nelle proporzioni del font ---- */
const cap=F.cap,GL={},TR=-6,SP=250;
for(const c in F.G){const g=F.G[c],p=new Path2D();for(const [k,...v] of g.p){if(k==='M')p.moveTo(...v);else if(k==='L')p.lineTo(...v);else if(k==='C')p.bezierCurveTo(...v);else if(k==='Q')p.quadraticCurveTo(...v);else p.closePath()}GL[c]={a:g.a,p,c:g.p}}
const pos=s=>{let X=0;const r=[];for(let i=0;i<s.length;i++){r.push(X);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return[r,X]};
const lw=s=>pos(s)[1];


const INK={[D]:[K,T1],[T1]:[I,D],[M]:[K,I],[I]:[K,T1],[K]:[I,D]}; // testo e accento per ogni sfondo
let RC=null; // colore unico quando si disegna il riflesso
function glyphs(s,X,Y,k,c,fx,mode){const [r]=pos(s);for(let i=0;i<s.length;i++){const g=GL[s[i]],o=fx?fx(i,s.length)||{}:{};x.save();x.translate(X+(r[i]+g.a/2)*k+(o.x||0),Y+(o.y||0));if(o.r)x.rotate(o.r);x.scale(k*(o.s??1)*(o.sx??1),k*(o.s??1));x.translate(-g.a/2,0);if(mode){x.lineWidth=mode/k;x.lineJoin='round';x.strokeStyle=RC||c;x.stroke(g.p)}else{x.fillStyle=RC||o.c||c;x.fill(g.p)}x.restore()}}
/* ---- scene ---- */
const HZ=650,PN=[];
const pn=o=>{const p={w:{},gap:58,box:[120,86,1680,HZ-22-86],...o};let g=0;p.R=o.rows.map(r=>{const q=typeof r==='string'?{l:r}:r;if(q.g)g++;const w=q.l.split(' ').map(v=>{const [s,t]=v.split('@');return{s,t:+t,w:lw(s)}});return{...q,g,w,t:w[0].t,len:w.reduce((a,b)=>a+b.w,0)+SP*(w.length-1)}});
 // le righe poggiano sull'acqua: la nuova spinge in su le altre
 p.L=p.R.map((_,r)=>{const gg=p.R[r].g,js=p.R.map((q,j)=>j).filter(j=>j<=r&&p.R[j].g===gg),bx=p.box;let ks=js.map(j=>min(bx[2]/p.R[j].len,(p.R[j].m||470)/cap));const gp=p.gap*(js.length-1),f=min(1,(bx[3]-gp)/ks.reduce((a,k)=>a+k*cap,0));ks=ks.map(k=>k*f);let y=bx[1]+bx[3]-gp-ks.reduce((a,k)=>a+k*cap,0);const o={};js.forEach((j,i)=>{y+=ks[i]*cap;const wd=p.R[j].len*ks[i];o[j]={k:ks[i],y,x:bx[0]+(bx[2]-wd)*(p.R[j].al??.5)};y+=p.gap});return o});
 PN.push(p);return p};
function rowAt(p,j,t){const R=p.R[j];let o={...p.L[j][j]};for(let r=j+1;r<p.R.length&&p.R[r].g===R.g;r++){const e=ex(t-p.R[r].t+LEAD+.03,22),n=p.L[r][j];o={k:mix(o.k,n.k,e),y:mix(o.y,n.y,e),x:mix(o.x,n.x,e)}}return o}
function words(p,t){const out=[];p.R.forEach((R,j)=>{const o=rowAt(p,j,t);let X=o.x;R.w.forEach(w=>{out.push({...w,j,R,x:X,y:o.y,k:o.k,W:w.w*o.k,C:cap*o.k,u:t-w.t+LEAD});X+=(w.w+SP)*o.k})});return out}
const level=(p,t)=>HZ-(p.lv?p.lv[1]*ex(t-p.lv[0],7):0);
// pelo dell'acqua: ogni parola che esce fa un'onda
const surf=(p,t,ws)=>X=>{let y=(3+5*pulse(t,5))*sin(X*.011+t*5)+2.5*sin(X*.023-t*7);for(const w of ws){if(w.u<0||w.u>1.2)continue;const d=abs(X-w.x-w.W/2),q=w.u*1500;y+=17*Math.exp(-4*w.u)*Math.exp(-(((d-q*.55)/230)**2))*cos((d-q*.55)*.022)}return y};
function text(p,t,ws,tx,ac,hz){const on=ws.filter(w=>w.u>=0),last=on.at(-1);for(const w of on){const ng=p.R.find(r=>r.g===w.R.g+1),out=ng?s3(t,ng.t-.1,ng.t+.05):0;if(out>=1)continue;
 const c=w===last||w.hl?ac:lc(tx,ac,hit(t,ws[ws.indexOf(w)+1]?.t-LEAD,14)),e=ex(w.u+.012,26);x.save();x.beginPath();x.rect(-3000,-2000,8000,2000+hz);x.clip();if(e<.985){x.beginPath();x.rect(w.x-200,-2000,w.W+(w.s==='CELL'?1200:400),2000+w.y+min(24,p.gap*.45));x.clip()}
 const Y=w.y+(w.C*1.06)*(1-e)+out*900;const f=p.w[w.s+w.j]||p.w[w.s];if(f)f({...w,out},Y,c,t,p);else glyphs(w.s,w.x,Y,w.k,c);x.restore()}p.over&&p.over(t,tx,ac)}
const rcv=document.createElement('canvas');rcv.width=W;rcv.height=HZ+10;const rctx=rcv.getContext('2d');
// cielo e acqua, con il lampo a schermo intero
const tint=(c,t)=>{for(const p of PN)for(const [a,f] of p.fl||[])c=lc(c,f,hit(t,a-.02,11)*.9);return c};
function scene(i,t,first){const p=PN[i%PN.length],q=PN[(i+1)%PN.length],ws=words(p,t),hz=level(p,t),sf=surf(p,t,ws),[tx,ac]=INK[p.bg],wt=tint(q.bg,t);
 if(first){x.fillStyle=tint(p.dim?lc(p.bg,K,p.dim(t)):p.bg,t);x.fillRect(-10,-2200,W+20,2210+hz+40)}
 else if(p.dim&&p.dim(t)>0){x.fillStyle=lc(p.bg,K,p.dim(t));x.fillRect(-10,0,W+20,hz+40)}
 text(p,t,ws,tx,ac,hz+12);
 x.fillStyle=wt;x.beginPath();x.moveTo(-10,hz+sf(0));for(let X=0;X<=W;X+=12)x.lineTo(X,hz+sf(X));x.lineTo(W+10,hz+sf(W));x.lineTo(W+10,hz+2600);x.lineTo(-10,hz+2600);x.fill();
 // riflesso a strisce
 const main=x;rctx.setTransform(1,0,0,1,0,0);rctx.clearRect(0,0,W,HZ+10);x=rctx;const rs=p.mir?p.mir(t):0;RC=rs>=1?ac:lc(wt,INK[q.bg][0],mix(.34,.95,rs));if(p.alt&&t>=p.alt[1])p.alt[0](t,ws);else text(p,t,ws,tx,ac,hz);RC=null;x=main;
 const calm=p.calm?p.calm(t):0,st=4,squ=.94;for(let d=0;d<(1076-hz)/squ;d+=st){const sy=hz-d-st;if(sy<0)break;const a=(3+d*.055)*(1-calm)*(1+.7*pulse(t,5)),dx=a*(sin(d*.055-t*6.5)+.5*sin(d*.021+t*3.1))+sf(960)*0;x.save();x.translate(dx,hz+14+d*squ);x.scale(1,-1);x.drawImage(rcv,0,sy,W,st,0,-st*squ-.5,W,st*squ+.9);x.restore()}}
/* 3D: la parola in rilievo che gira */
const solid=(w,Y,c,side,a,dp=150)=>{const n=RC?1:26,cx=w.x+w.W/2;for(let j=n;j>=0;j--){const z=(j/n-.5)*dp;x.save();x.transform(cos(a),0,0,1,cx-cx*cos(a)-z*sin(a),0);glyphs(w.s,w.x,Y,w.k,j?side:c);x.restore()}};
/* 1 */
pn({bg:D,rows:['STAVO@.03 SUL@.5',{l:'BORDO@.74',m:330}],w:{BORDO:(w,Y,c,t)=>{const a=.055*ex(w.u-.08,8)+.022*sin(w.u*16)*Math.exp(-2*w.u);x.translate(w.x,w.y);x.rotate(a);x.translate(-w.x,-w.y);glyphs(w.s,w.x,Y,w.k,c)}}});
/* 2: l'acqua sale */
pn({bg:T1,lv:[1.28,112],rows:[{l:'SUL@1.06',m:230},'LIMITE@1.24']});
/* 3 */
pn({bg:M,fl:[[2.19,I]],rows:['SE@1.64 VUOI@1.88','AL@2.04 MATTINO@2.18']});
/* 4: la parola si riempie come una tazza */
pn({bg:I,rows:['PRENDIAMO@2.47',{l:'UN@2.9',g:1,m:190},'CAFFÈ@3.12'],w:{CAFFÈ:(w,Y,c,t)=>{if(RC)return glyphs(w.s,w.x,Y,w.k,c);glyphs(w.s,w.x,Y,w.k,K,null,16);glyphs(w.s,w.x,Y,w.k,I);const f=w.C*1.42*s3(w.u,.02,.42);x.beginPath();x.moveTo(w.x-60,w.y+60);for(let X=w.x-60;X<w.x+w.W+60;X+=12)x.lineTo(X,w.y+20-f+13*sin(X*.016+t*9));x.lineTo(w.x+w.W+60,w.y+60);x.clip();glyphs(w.s,w.x,Y,w.k,'#6B4636')}}});
/* 5 */
pn({bg:T1,rows:['STIAMO@3.62 DA@4',{l:'ME@4.28',m:350}]});
/* 6: interruttore */
const tog=t=>ex(t-5.36,16);
pn({bg:D,dim:t=>.72*tog(t),rows:['SPEGNIAMO@4.63',{l:'IL@5.06',g:1,m:170,al:0},{l:'CELL@5.28',al:0,m:300}],w:{CELL:(w,Y,c,t)=>{glyphs(w.s,w.x,Y,w.k,lc(T1,D,tog(t)));const a=w.x+w.W+110,h=w.C*.92,wd=h*1.72,cy=Y-w.C/2,e=tog(t);x.fillStyle=RC||lc(T1,'#8A8480',e);x.beginPath();x.roundRect(a,cy-h/2,wd,h,h/2);x.fill();if(!RC){x.fillStyle=I;x.beginPath();x.arc(a+mix(wd-h/2,h/2,e),cy,h*.4,0,7);x.fill()}},
 SPEGNIAMO:null}});
/* 7 */
pn({bg:K,rows:['RITORNO@5.62',{l:'IN@6.18 ME@6.32',m:330}],w:{RITORNO:(w,Y,c,t)=>{const s=-cos(PI*ex(w.u,7));x.translate(960,0);x.scale(abs(s)<.03?.03:s,1);x.translate(-960,0);glyphs(w.s,w.x,Y,w.k,c)},
 ME:(w,Y,c,t)=>{const z=1+.9*Math.exp(-15*w.u);x.translate(w.x+w.W/2,Y);x.scale(z,z);x.translate(-w.x-w.W/2,-Y);glyphs(w.s,w.x,Y,w.k,c)}}});
/* 8: il secondo DIO e' il riflesso */
const spin=(t0,a0,k,sw)=>(w,Y,c,t)=>solid(w,Y,c,'#4A3F57',a0*(1-ex(w.u,k))+sw*sin((t-t0)*3.2));
pn({bg:M,fl:[[7.74,I],[8.15,I]],mir:t=>ex(t-8.13,30)>.5?1:0,calm:t=>ex(t-8.1,14),rows:['STIAMO@6.61 DA@6.92',{l:'DIO@7.2',m:330},{l:'DIO@7.74',g:1,hl:1,m:380}],w:{DIO1:spin(7.2,-1.3,7,.3),DIO2:(w,Y,c,t)=>solid(w,Y,c,'#4A3F57',.5*(1-ex(t-8.1,10))*cos((t-7.74)*5))}});
/* 9 */
pn({bg:D,rows:['STAVOLTA@8.6',"ANCH'IO@9.02"]});
/* 10 */
pn({bg:T1,fl:[[10.03,D]],rows:["ANCH'IO@9.54","ANCH'IO@10.03"]});
/* 11, 12: riflesso fermo */
pn({bg:I,gap:118,calm:t=>.8*ex(t-11.02,8),rows:['SAI@10.51 COSA@10.7',{l:"C'È@10.98",m:330}]});
pn({bg:M,calm:t=>.8*ex(t-12,8),rows:['SAI@11.42 COSA@11.67',{l:"C'HO@11.95",m:330}]});
/* 13: sopra TE, sotto IO */
const IOr=t0=>(t,ws)=>{const w=ws.at(-1),k=w.k,L=lw('IO')*k;glyphs('IO',960-L/2,w.y,k,I)};
pn({bg:K,fl:[[13.13,D]],mir:t=>ex(t-13.3,9),calm:t=>t<13.13?0:mix(-4.5,1,ex(t-13.2,6)),alt:[IOr(),13.2],rows:['IO@12.35 SO@12.5 CHE@12.68',{l:"C'HO@12.86",m:280},{l:'TE@13.13',g:1,m:385}]});
/* firma */
pn({bg:T1,calm:t=>.3,rows:['22SIMBA@14.16'],w:{'22SIMBA':(w,Y,c,t)=>glyphs(w.s,w.x,Y,w.k,c,i=>({y:-30*hit(t,bt(30)+i*.03,8)*(t>bt(30)+i*.03)}))}});
/* ---- tuffo ---- */
const N=PN.length,T=PN.map((p,i)=>i?p.R[0].t:0);T.push(DUR);const A=i=>i===N?DUR-.3:T[i]-.17,BB=i=>i===N?DUR:T[i]+.1;
function draw(t){let i=N;while(i>0&&t<A(i))i--;x.setTransform(1,0,0,1,0,0);const k=i?s3(t,A(i),BB(i)):1;
 // ogni scena comincia dove finisce lo schermo della precedente, gia' sott'acqua
 if(k<1){x.save();x.translate(0,-H*k);scene(i-1,t,true);x.restore()}
 x.save();x.translate(0,H*(1-k));scene(i,i===N?0:t,k>=1);x.restore()}
const off=document.createElement('canvas');off.width=W;off.height=H;const octx=off.getContext('2d');
window.seek=t=>{t=cl(t,0,DUR);const fast=T.some((_,i)=>i&&t>A(i)-.01&&t<BB(i)+.01)||PN.some(p=>p.R.some(r=>r.g&&abs(t-r.t+.02)<.08));const n=fast?4:1;if(n===1){x=mctx;draw(t);mctx.setTransform(1,0,0,1,0,0);return}
 x=octx;for(let i=0;i<n;i++){draw(cl(t+(i-(n-1)/2)*.0014,0,DUR));mctx.globalAlpha=1/(i+1);mctx.drawImage(off,0,0)}mctx.globalAlpha=1};
seek(0);
