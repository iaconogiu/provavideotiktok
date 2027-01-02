const F=__GLYPHS__;
/* SORRISO: le parole si piegano, in giu' quando e' amara e in su quando arriva "sorriso"; la camera ruota attorno a un perno */
const W=1920,H=1080,DUR=22.7;
const Y1='#DCC68F',R='#A9523F',B='#6C899C',K='#121114',I='#F5F0E4';
const mctx=document.getElementById('c').getContext('2d');let x=mctx;
const P=60/90,B0=.02,LEAD=.035;
const {sin,cos,PI,abs,max,min,floor}=Math;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const ex=(t,k=18)=>t<=0?0:1-Math.exp(-k*t),hit=(t,a,k=9)=>t<a?0:Math.exp(-k*(t-a));
const s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(u*6-15)+10)};
const pulse=(t,k=7)=>{const p=(((t-B0)/P)%1+1)%1*P;return Math.exp(-k*p)},beat=t=>floor((t-B0)/P+1e-6),bt=n=>B0+n*P;
const rgb=c=>c[0]==='r'?c.match(/\d+/g).map(Number):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lc=(a,b,k)=>{if(k<=0)return a;const p=rgb(a),q=rgb(b);return `rgb(${p.map((v,i)=>mix(v,q[i],k)|0)})`};
const Re=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
/* ---- lettere, sempre nelle proporzioni del font ---- */
const cap=F.cap,GL={},TR=-6,SP=230;
for(const c in F.G){const g=F.G[c],p=new Path2D();for(const [k,...v] of g.p){if(k==='M')p.moveTo(...v);else if(k==='L')p.lineTo(...v);else if(k==='C')p.bezierCurveTo(...v);else if(k==='Q')p.quadraticCurveTo(...v);else p.closePath()}GL[c]={a:g.a,p,c:g.p}}
const pos=s=>{let X=0;const r=[];for(let i=0;i<s.length;i++){r.push(X);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return[r,X]};
const lw=s=>pos(s)[1];

/* ---- piega: ogni lettera si sposta e ruota lungo un arco, senza stirarsi ---- */
let BD=0;const BW=840,by=X=>BD*(((X-960)/BW)**2-.32),br=X=>Math.atan(2*BD*(X-960)/BW/BW);
function glyphs(s,X,Y,k,c,fx,mode){const [r]=pos(s);for(let i=0;i<s.length;i++){const g=GL[s[i]],o=fx?fx(i,s.length)||{}:{},cx=X+(r[i]+g.a/2)*k;x.save();x.translate(cx+(o.x||0),Y+by(cx)+(o.y||0));x.rotate(br(cx)+(o.r||0));x.scale(k*(o.s??1)*(o.sx??1),k*(o.s??1));x.translate(-g.a/2,0);if(mode){x.lineWidth=mode/k;x.lineJoin='round';x.strokeStyle=c;x.stroke(g.p)}else{x.fillStyle=o.c||c;x.fill(g.p)}x.restore()}}
/* ---- pannelli: righe che riempiono lo schermo e si ricompongono; g:1 apre un gruppo nuovo ---- */
const PN=[];
const pn=o=>{const p={box:[130,150,1660,780],gap:92,bend:[[0,0]],...o};let g=0;p.R=o.rows.map(r=>{const q=typeof r==='string'?{l:r}:r;if(q.g)g++;const w=q.l.split(' ').map(v=>{const [s,t]=v.split('@');return{s,t:+t,w:lw(s)}});return{...q,g,w,t:w[0].t,len:w.reduce((a,b)=>a+b.w,0)+SP*(w.length-1)}});
 p.L=p.R.map((_,r)=>{const gg=p.R[r].g,js=p.R.map((q,j)=>j).filter(j=>j<=r&&p.R[j].g===gg),f0=p.R[js[0]],bx=f0.box||p.box;let ks=js.map(j=>min(bx[2]/p.R[j].len,(p.R[j].m||430)/cap));const gp=p.gap*(js.length-1),f=min(1,(bx[3]-gp)/ks.reduce((a,k)=>a+k*cap,0));ks=ks.map(k=>k*f);let y=bx[1]+(bx[3]-gp-ks.reduce((a,k)=>a+k*cap,0))/2;const o={};js.forEach((j,i)=>{y+=ks[i]*cap;const wd=p.R[j].len*ks[i];o[j]={k:ks[i],y,x:bx[0]+(bx[2]-wd)*(p.R[j].al??.5)};y+=p.gap});return o});
 PN.push(p);return p};
function rowAt(p,j,t){const R=p.R[j];let o={...p.L[j][j]};for(let r=j+1;r<p.R.length&&p.R[r].g===R.g;r++){const e=ex(t-p.R[r].t+LEAD+.03,24),n=p.L[r][j];o={k:mix(o.k,n.k,e),y:mix(o.y,n.y,e),x:mix(o.x,n.x,e)}}return o}
function words(p,t){const out=[];p.R.forEach((R,j)=>{const o=rowAt(p,j,t);let X=o.x;R.w.forEach(w=>{out.push({...w,j,R,x:X,y:o.y,k:o.k,W:w.w*o.k,C:cap*o.k,u:t-w.t+LEAD});X+=(w.w+SP)*o.k})});return out}
const val=(a,t,k)=>{let v=a[0][1];for(let i=1;i<a.length;i++)v=mix(v,a[i][1],ex(t-a[i][0]+.02,a[i][2]||k));return v};
const PV=-760; // il perno della camera, sopra lo schermo
const turn=a=>{x.translate(960,PV);x.rotate(a);x.translate(-960,-PV)};
// sfondo per momenti: [tempo, sfondo, testo, accento]; il lampo e' a schermo intero
function look(p,t){let q=p.c[0];for(const c of p.c)if(t>=c[0]-.02)q=c;return{bg:q[1],tx:q[2],ac:q[3]}}
function panel(p,t){const q=look(p,t);let bg=q.bg;for(const [a,c,k] of p.fl||[])bg=lc(bg,c,hit(t,a-.02,k||12)*.92);
 x.fillStyle=bg;x.fill(p.half);q.now=bg;BD=val(p.bend,t,15)*(1+.1*pulse(t,6));p.under&&p.under(t,q);
 const ws=words(p,t),on=ws.filter(w=>w.u>=0),last=on.at(-1);
 for(const w of on){const ng=p.R.find(r=>r.g===w.R.g+1),out=ng?s3(t,ng.t-.1,ng.t+.06):0;if(out>=1)continue;
  const c=w===last?q.ac:lc(q.tx,q.ac,hit(t,ws[ws.indexOf(w)+1]?.t-LEAD,16)),e=ex(w.u+.012,30);
  x.save();if(out>0)turn(out*1.25*(w.R.g%2?1:-1));
  const f=p.w&&(p.w[w.s+w.j]||p.w[w.s]);
  const pop=1+.28*(1-e);x.translate(w.x+w.W/2,w.y-w.C/2);x.scale(pop,pop);x.translate(-w.x-w.W/2,-w.y+w.C/2);
  if(f)f(w,w.y,c,t,q);else glyphs(w.s,w.x,w.y,w.k,c);x.restore()}
 p.over&&p.over(t,q)}
const grp=(p,l)=>p.R.find(r=>r.l.startsWith(l));
/* stessa parola ripetuta tono su tono, un arco sotto l'altro */
const echo=(n,d,c)=>(w,Y,col,t,q)=>{d=w.C+44;for(let i=n;i>0;i--){const e=ex(w.u-.05*i,16);if(e<=0)continue;const cc=lc(q.now,c,.16+.5*(1-i/(n+1)));glyphs(w.s,w.x,Y+d*i*e,w.k,cc);glyphs(w.s,w.x,Y-d*i*e,w.k,cc)}glyphs(w.s,w.x,Y,w.k,col)};
/* 1 */
pn({c:[[0,Y1,K,R],[1.9,R,I,Y1]],fl:[[1.9,I]],bend:[[0,0],[.42,-40],[1.1,-70],[1.16,190,9],[1.4,110],[1.9,-250,18]],rows:['TUTTO@.03','AGOSTO@.42',{l:'SU@.7 UNA@.9',g:1},'PANCA@1.1',{l:'FAMMI@1.38 UN@1.7',g:1,m:190},{l:'SORRISO@1.88',m:400}],
 w:{AGOSTO:(w,Y,c,t)=>glyphs(w.s,w.x,Y,w.k,c,i=>({y:22*sin(t*9+i*1.1)*ex(w.u,8)}))}});
/* 2 */
pn({c:[[0,B,K,I],[4.52,Y1,K,R]],fl:[[4.52,I]],bend:[[0,60],[3.0,170,7],[4.02,90],[4.52,-210,18]],rows:['TI@2.68 HA@2.83','LASCIATO@2.97',{l:'LA@3.34',g:1,m:250},'RAGAZZA@3.55',{l:'FAMMI@4.02 UN@4.37',g:1},{l:'SORRISO@4.52',g:1}],
 w:{LASCIATO:(w,Y,c,t)=>glyphs(w.s,w.x,Y,w.k,c,(i,n)=>{const u=max(0,w.u-.2-(n-1-i)*.03);return{y:900*u*u*(i%2?1.3:1),r:u*(i%2?1.6:-1.3)}}),
 RAGAZZA:(w,Y,c,t)=>{const u=max(0,w.u-.22);glyphs(w.s,w.x+5200*u*u,Y,w.k,c,i=>({y:-26*abs(sin(u*22+i*.5))*(u>0)}))},
 SORRISO:echo(3,215,R)}});
/* 3 */
pn({c:[[0,K,I,Y1],[6.18,R,I,I],[6.68,K,I,Y1],[7.2,B,K,I]],fl:[[6.18,I,9],[7.2,I]],bend:[[0,0],[5.74,-60],[6.18,120],[6.68,0],[7.2,0],[7.5,-240,13]],rows:['SE@5.34 LA@5.58','CHIAMIAMO@5.74',{l:'“PUTTANA”@6.18',g:1},{l:'CI@6.68 FAI@6.84 UN@7.02',g:1,m:190},{l:'SORRISO@7.2',m:400}],
 w:{CHIAMIAMO:(w,Y,c,t,q)=>{for(let i=3;i>0;i--){const s=1+.2*i*ex(w.u-.03*i,7);x.save();x.translate(960,Y-w.C/2);x.scale(s,s);x.translate(-960,-Y+w.C/2);glyphs(w.s,w.x,Y,w.k,lc(q.bg,Y1,.62-.15*i),null,7);glyphs(w.s,w.x,Y,w.k,q.bg);x.restore()}glyphs(w.s,w.x,Y,w.k,c)},
 // sorriso forzato: prima un lato, poi l'altro
 SORRISO:(w,Y,c,t)=>{const a=1-ex(t-7.52,13);glyphs(w.s,w.x,Y,w.k,c,(i,n)=>{const z=(i-(n-1)/2)/((n-1)/2);return{y:-85*z*a*ex(w.u,12),r:-.11*a*ex(w.u,12)}})}}});
/* 4 */
const team=(t0,rows,d,c,sl)=>(w,Y,col,t,q)=>{for(let i=rows;i>0;i--)for(const s of[-1,1]){const e=ex(t-t0-.045*i,15);if(e<=0)continue;const cc=lc(q.now,c,.72-.14*i);const dx=sl*s*(i%2?1:-1)*((t-t0)*260+40*pulse(t));for(const m of[-1,0,1])glyphs(w.s,w.x+m*(w.W+90)+dx,Y+s*d*i*e,w.k,cc)}for(const m of[-1,1])if(sl)glyphs(w.s,w.x+m*(w.W+90),Y,w.k,lc(q.now,c,.72));glyphs(w.s,w.x,Y,w.k,col)};
const ooo=(w,Y,c,t,q)=>glyphs(w.s,w.x,Y,w.k,c,(i,n)=>({s:1+.16*hit(t,bt(beat(t))+.02*i,9)}));
pn({c:[[0,Y1,K,R],[9.86,R,I,I]],fl:[[9.86,I,9]],bend:[[0,0],[9.06,0],[9.35,60],[9.86,-200,18]],rows:['ORA@8.05','TUTTA@8.35',{l:'LA@8.68 MIA@8.89',g:1,m:210},'SQUADRA@9.07',{l:'GLI@9.35 FA@9.5 UN@9.66',g:1,m:210},{l:'BOCCHINO@9.86',m:420}],
 w:{SQUADRA:(w,Y,c,t,q)=>{for(let i=2;i>0;i--){const e=ex(w.u-.05*i,16);glyphs(w.s,w.x,Y+i*(w.C+34)*e,w.k,lc(q.now,R,.75-.25*i))}glyphs(w.s,w.x,Y,w.k,c)},BOCCHINO:ooo}});
/* 5: i giorni di agosto si accendono; sorriso su una sfera */
const num=(s,X,Y,h,c)=>{const k=h/cap,b=BD;BD=0;glyphs(s,X-lw(s)*k/2,Y+h/2,k,c);BD=b};
const days=(t,q)=>{if(t>11.5)return;const o=s3(t,11.28,11.44),n=mix(0,31,cl((t-10.55)/.72));x.save();if(o>0)turn(-o*1.25);for(let i=0;i<31;i++){const X=150+(i%8)*232,Y=150+floor(i/8)*262,u=(n-i)/31*.72;num(''+(i+1),X,Y,118,u>0?lc(Y1,lc(q.bg,K,.2),ex(u,11)):lc(q.bg,K,.07))}x.restore()};
const globe=(t,q)=>{const t0=12.56,e=ex(t-t0+.035,13);if(t<t0-.035)return;const Rg=640*e,tl=-.3,sp=(t-t0)*1.1-.45;x.fillStyle=lc(Y1,K,.1);x.beginPath();x.arc(960,545,Rg*1.02,0,7);x.fill();
 const rw=[[-.8,'SORRISO ',2],[-.4,'SORRISO ',3],[0,'SORRISO ',3],[.4,'SORRISO ',3],[.8,'SORRISO ',2]];
 rw.forEach(([la,w0,rep],j)=>{const s=w0.repeat(rep),ad=[...s].map(c=>c===' '?260:GL[c].a+10),tot=ad.reduce((a,b)=>a+b),k=2*PI*Rg*cos(la)/tot;let p=0;const dir=j%2?-1:1;const ls=ad.slice(0,7).reduce((a,b)=>a+b)/2;
  [...s].forEach((c,i)=>{const m=p+ad[i]/2;p+=ad[i];if(c===' ')return;const a=(m-ls)*k/(Rg*cos(la))+ (j===2?sp*.55:dir*(t-t0)*1.6+j);
   const X=cos(la)*sin(a),Z0=cos(la)*cos(a),Y0=sin(la),Yp=Y0*cos(tl)+Z0*sin(-tl)*.9,Z=Z0*cos(tl)+Y0*sin(tl);if(Z<.06)return;
   // tangenti sulla sfera
   const ux=cos(a),uy=-sin(a)*sin(-tl)*.9,vx=-sin(la)*sin(a),vy=cos(la)*cos(tl)-sin(la)*cos(a)*sin(-tl)*.9;
   x.save();x.transform(ux*k,uy*k,vx*k,vy*k,960+X*Rg,545+Yp*Rg);x.translate(-GL[c].a/2,cap/2);x.fillStyle=j===2?R:lc(Y1,K,.25+.6*Z);x.fill(GL[c].p);x.restore()})})};
pn({c:[[0,B,K,I],[12.56,Y1,K,R]],fl:[[12.56,I]],bend:[[0,0],[11.75,80],[12,60]],rows:['TUTTO@10.58','AGOSTO@11.02',{l:'SU@11.39 UNA@11.57 PANCA@11.75',g:1},{l:'FAMMI@12 UN@12.33',g:1},{l:'SORRISO@12.56',g:1}],under:days,over:globe,w:{SORRISO:()=>{}}});
/* 6: un sorriso dentro l'altro, vengono avanti */
pn({c:[[0,R,I,Y1],[15.2,K,I,Y1]],fl:[[15.2,I]],bend:[[0,0],[13.62,90],[14.22,150,8],[14.66,60],[15.2,-230,18]],rows:['TI@13.33 HA@13.49','LASCIATO@13.62',{l:'LA@14.01 RAGAZZA@14.22',g:1},{l:'FAMMI@14.66 UN@14.98',g:1},{l:'SORRISO@15.2',g:1}],
 w:{LASCIATO:(w,Y,c,t)=>glyphs(w.s,w.x,Y,w.k,c,(i,n)=>({x:(i<4?-1:1)*46*ex(w.u-.16,12)})),
 RAGAZZA:(w,Y,c,t)=>glyphs(w.s,w.x,Y,w.k,c,(i,n)=>({s:1-s3(w.u,.16+i*.03,.27+i*.03)})),
 SORRISO:(w,Y,c,t,q)=>{const z=(w.u*1.25);for(let i=-4;i<=4;i++){const s=2**((i+z%1)*.95),d=abs(Math.log2(s));const e=ex(w.u-.03*abs(i),14);if(e<=0)continue;x.save();x.translate(960,330);x.scale(s,s);x.translate(-960,-330);glyphs(w.s,w.x+w.W*.14,Y+60,w.k*.72,lc(q.now,(i+floor(z)+40)%2?Y1:I,cl(1.05-d*.3)*e));x.restore()}}}});
/* 7: lo schermo si capovolge e il broncio diventa sorriso */
pn({c:[[0,Y1,K,R],[16.84,R,I,I],[17.34,Y1,K,R],[17.86,B,K,I]],fl:[[16.84,I,9],[17.86,I]],bend:[[0,0],[16.84,-60],[17.34,0],[17.86,-250,40]],rows:['SE@16.02',{l:'LA@16.27',g:1},{l:'CHIAMIAMO@16.42',g:1},{l:'“PUTTANA”@16.84',g:1},{l:'CI@17.34 FAI@17.51 UN@17.65',g:1},{l:'SORRISO@17.86',g:1}],
 w:{'“PUTTANA”':echo(2,300,I),SORRISO:(w,Y,c,t,q)=>{x.translate(960,540);x.rotate(PI*(1-ex(w.u-.13,9)));x.translate(-960,-540);glyphs(w.s,w.x,Y,w.k,c)}}});
/* 8 */
const alt=[20.54,20.69,21.02].map((t,i)=>[t,[R,K,B][i],I,[I,Y1,I][i]]);
pn({c:[[0,K,I,Y1],[19.68,Y1,K,R],[20.02,K,I,Y1],...alt],fl:[[19.68,I],[20.54,I,9]],bend:[[0,0],[20.02,70],[20.54,-230,18]],rows:['ORA@18.72','TUTTA@19.02',{l:'LA@19.37 MIA@19.56',g:1},{l:'SQUADRA@19.68',g:1,m:270},{l:'GLI@20.02 FA@20.14 UN@20.32',g:1},{l:'BOCCHINO@20.53',g:1}],
 w:{SQUADRA:team(19.66,3,300,R,1),BOCCHINO:(w,Y,c,t,q)=>{echo(3,250,I)(w,Y,c,t,q);ooo(w,Y,c,t,q)}}});
/* firma: la parola e' la bocca, due occhi */
pn({c:[[0,R,I,Y1]],bend:[[0,120],[21.5,-280,13]],box:[280,400,1360,520],rows:['22SIMBA@21.35'],over:(t,q)=>{const e=ex(t-21.48,16);for(const s of[-1,1]){const b=s>0?1-.93*hit(t,bt(33)-.03,7)*(t>bt(33)-.03):1;x.fillStyle=I;x.beginPath();x.ellipse(960+s*230,285-16*pulse(t),62*e,max(5,82*b)*e,0,0,7);x.fill()}}});
/* ---- percorso: il mondo gira attorno al perno ---- */
const N=PN.length,T=PN.map((p,i)=>i?p.R[0].t:0);T.push(DUR);const AN=1.7;
const wedge=(()=>{const p=new Path2D(),q=9000,a=AN/2;p.moveTo(960,PV);p.lineTo(960-q*sin(a),PV+q*cos(a));p.lineTo(960-q,PV+q*2);p.lineTo(960+q,PV+q*2);p.lineTo(960+q*sin(a),PV+q*cos(a));p.closePath();return p})();
const full=(()=>{const p=new Path2D();p.rect(-9000,-9000,20000,20000);return p})();
const A=i=>i===N?DUR-.26:T[i]-.15,BB=i=>i===N?DUR:T[i]+.1;
function draw(t){let i=N;while(i>0&&t<A(i))i--;x.setTransform(1,0,0,1,0,0);const k=i?s3(t,A(i),BB(i)):1,d=i%2?1:-1;
 if(k<1){const a=PN[i-1];a.half=full;x.save();turn(d*AN*k);panel(a,t);x.restore()}
 const p=PN[i%N];p.half=k<1?wedge:full;x.save();if(k<1)turn(-d*AN*(1-k));panel(p,i===N?0:t);x.restore()}
const off=document.createElement('canvas');off.width=W;off.height=H;const octx=off.getContext('2d');
window.seek=t=>{t=cl(t,0,DUR);const fast=T.some((_,i)=>i&&t>A(i)-.01&&t<BB(i)+.01)||PN.some(p=>p.R.some(r=>r.g&&abs(t-r.t+.02)<.09))||abs(t-18.1)<.16;const n=fast?4:1;if(n===1){x=mctx;draw(t);mctx.setTransform(1,0,0,1,0,0);return}
 x=octx;for(let i=0;i<n;i++){draw(cl(t+(i-(n-1)/2)*.0014,0,DUR));mctx.globalAlpha=1/(i+1);mctx.drawImage(off,0,0)}mctx.globalAlpha=1};
seek(0);
