const F=__GLYPHS__;
/* UNA RIGA: una linea sola corre sotto le parole, la camera la segue fino al binario */
const W=1920,H=1080,DUR=21.5;
const V='#3B2537',M='#C49A45',S='#AAB49C',K='#0F0E10',I='#F3EFE6';
const mctx=document.getElementById('c').getContext('2d');let x=mctx;
const P=60/127.3,B0=.3,LEAD=.035;
const {sin,cos,PI,abs,max,min,floor}=Math;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,k)=>a+(b-a)*k;
const ex=(t,k=18)=>t<=0?0:1-Math.exp(-k*t),hit=(t,a,k=9)=>t<a?0:Math.exp(-k*(t-a));
const s3=(t,a,b)=>{const u=cl((t-a)/(b-a));return u*u*u*(u*(u*6-15)+10)};
const pulse=(t,k=7)=>{const p=(((t-B0)/P)%1+1)%1*P;return Math.exp(-k*p)},beat=t=>floor((t-B0)/P+1e-6),bt=n=>B0+n*P;
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),lc=(a,b,k)=>{if(k<=0)return a;const p=rgb(a),q=rgb(b);return `rgb(${p.map((v,i)=>mix(v,q[i],k)|0)})`};
const Re=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
/* ---- lettere, sempre nelle proporzioni del font ---- */
const cap=F.cap,GL={},TR=-6,SP=230;
for(const c in F.G){const g=F.G[c],p=new Path2D();for(const [k,...v] of g.p){if(k==='M')p.moveTo(...v);else if(k==='L')p.lineTo(...v);else if(k==='C')p.bezierCurveTo(...v);else if(k==='Q')p.quadraticCurveTo(...v);else p.closePath()}GL[c]={a:g.a,p,c:g.p}}
const pos=s=>{let X=0;const r=[];for(let i=0;i<s.length;i++){r.push(X);X+=GL[s[i]].a+(i<s.length-1?(F.K[s[i]+s[i+1]]||0)+TR:0)}return[r,X]};
const lw=s=>pos(s)[1];
// disegna una parola; fx sposta ogni lettera: {x,y in px, r, s, sx, c}
function glyphs(s,X,Y,k,c,fx,mode){const [r]=pos(s);for(let i=0;i<s.length;i++){const g=GL[s[i]],o=fx?fx(i,s.length)||{}:{};x.save();x.translate(X+(r[i]+g.a/2)*k+(o.x||0),Y+(o.y||0));if(o.r)x.rotate(o.r);x.scale(k*(o.s||1)*(o.sx??1),k*(o.s||1)*(o.sy||1));x.translate(-g.a/2,0);if(mode){x.lineWidth=mode/k;x.strokeStyle=c;x.stroke(g.p)}else{x.fillStyle=o.c||c;x.fill(g.p)}x.restore()}}
/* ---- pannelli ---- */
const PN=[];
// rows: 'MA@.2 GUARDO@.38' ; g = nuovo gruppo che spazza via il precedente
const pn=o=>{const p={box:[120,120,1680,800],gap:80,...o};let g=0;p.R=o.rows.map((r,j)=>{const q=typeof r==='string'?{l:r}:r;if(q.g)g++;const w=q.l.split(' ').map(v=>{const [s,t]=v.split('@');return{s,t:+t,w:lw(s)}});return{...q,g,w,t:w[0].t,len:w.reduce((a,b)=>a+b.w,0)+SP*(w.length-1)}});
 // impaginazione di ogni stato: dopo l'ingresso della riga r
 p.L=p.R.map((_,r)=>{const gg=p.R[r].g,js=p.R.map((q,j)=>j).filter(j=>j<=r&&p.R[j].g===gg),bx=p.R[r].box||p.box;let ks=js.map(j=>min(bx[2]/p.R[j].len,(p.R[j].m||430)/cap));const gp=p.gap*(js.length-1),f=min(1,(bx[3]-gp)/ks.reduce((a,k)=>a+k*cap,0));ks=ks.map(k=>k*f);let y=bx[1]+(bx[3]-gp-ks.reduce((a,k)=>a+k*cap,0))/2;const o={};js.forEach((j,i)=>{y+=ks[i]*cap;const wd=p.R[j].len*ks[i];o[j]={k:ks[i],y,x:bx[0]+(bx[2]-wd)*(p.R[j].al||0)};y+=p.gap});return o});
 p.n=PN.length;PN.push(p);return p};
const tg=(p,g)=>p.R.find(r=>r.g===g)?.t??1e9;
function rowAt(p,j,t){const R=p.R[j];let o={...p.L[j][j]};for(let r=j+1;r<p.R.length&&p.R[r].g===R.g;r++){const e=ex(t-p.R[r].t+LEAD+.03,26),n=p.L[r][j];o={k:mix(o.k,n.k,e),y:mix(o.y,n.y,e),x:mix(o.x,n.x,e)}}o.y-=1250*s3(t,tg(p,R.g+1)-.09,tg(p,R.g+1)+.05);return o}
function words(p,t){const out=[];p.R.forEach((R,j)=>{const o=rowAt(p,j,t);let X=o.x;R.w.forEach(w=>{out.push({...w,j,R,x:X,y:o.y,k:o.k,W:w.w*o.k,C:cap*o.k,u:t-w.t+LEAD});X+=(w.w+SP)*o.k})});return out}
// punta della riga: insegue la parola cantata
function tip(p,t){const rt=p.in==='R'||p.in==='TR',ws=words(p,t);let v={x:p.x0??(rt?1860:60),y:ws[0].y+44};for(const w of ws){if(w.u<=-.03)break;const e=ex(w.u+.03,30);v={x:mix(v.x,rt?w.x:w.x+w.W,e),y:mix(v.y,w.R.g>ws[0].R.g||1?p.L[w.j][w.j]&&rowAtY(p,w.j,t)+44:0,e)}}return v}
const rowAtY=(p,j,t)=>{let y=p.L[j][j].y;for(let r=j+1;r<p.R.length&&p.R[r].g===p.R[j].g;r++)y=mix(y,p.L[r][j].y,ex(t-p.R[r].t+LEAD+.03,26));return y};
const inv=(p,t)=>p.inv&&t>=p.inv[0]-.02;
const colr=(p,t)=>inv(p,t)?{...p,...p.inv[1]}:p;
function line(p,t,E){const q=colr(p,t),v=tip(p,t),a=p.in,rt=a==='R'||a==='TR',y=v.y,w=15+9*pulse(t),pts=[];
 if(a==='L')pts.push([-60,y]);else if(a==='R')pts.push([1980,y]);else pts.push([rt?1860:60,-4000],[rt?1860:60,y]);
 const e=p.out?cl((t-(E-.2))/.16)**2:0;let X=v.x;
 if(p.fl)X=mix(X,-60,ex(t-p.fl,20));
 if(e>0){const tx=p.out==='R'?1980:p.out==='L'?-60:p.out==='BR'?1860:60;if(p.out[0]==='B'){const L1=abs(tx-X),L=L1+H-y+300,d=e*L;if(d<L1)pts.push([X+(tx-X)*d/L1,y]);else pts.push([tx,y],[tx,y+d-L1])}else pts.push([mix(X,tx,e),y])}else pts.push([X,y]);
 x.strokeStyle=q.ln;x.lineWidth=w;x.lineJoin='round';x.lineCap='butt';x.beginPath();x.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++)x.arcTo(...pts[i],...pts[i+1],min(46,Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1])));x.lineTo(...pts.at(-1));x.stroke()}
function panel(p,t,E){const q=colr(p,t);let bg=q.bg;for(const [a,c] of p.fx||[])bg=lc(bg,c,hit(t,a-.02,13));
 x.fillStyle=bg;x.fill(p.half);
 p.under&&p.under(t,q);if(!p.noline)line(p,t,E);
 const ws=words(p,t),on=ws.filter(w=>w.u>=0),last=on.at(-1);
 for(const w of [...on].sort((a,b)=>!!(p.w?.[b.s]?.back)-!!(p.w?.[a.s]?.back))){if(w.y<-700)continue;const c=w===last||w.hl?q.ac:lc(q.tx,q.ac,hit(t,ws[ws.indexOf(w)+1]?.t-LEAD,16));
  const e=ex(w.u+.012,34);x.save();if(e<.985){x.beginPath();x.rect(w.x-200,w.y-w.C*1.6,w.W+400,w.C*1.6+24);x.clip()}
  const Y=w.y+w.C*(1-e);const f=p.w&&p.w[w.s+(w.j||'')]||p.w&&p.w[w.s];if(f)f(w,Y,c,t,q);else glyphs(w.s,w.x,Y,w.k,c);x.restore()}
 p.over&&p.over(t,q)}
/* ---- effetti sulle parole ---- */
// parola in rilievo che viene avanti (strati verso un punto di fuga)
const dep=(px,py,a,cc,D=.3)=>Object.assign((w,Y,c,t,q)=>{const d=D*ex(w.u,a),n=16;for(let i=n;i>0;i--){const s=1-d*i/n;x.save();x.translate(px,py);x.scale(s,s);x.translate(-px,-py);glyphs(w.s,w.x,Y,w.k,i===n?cc[0]:cc[1]);x.restore()}glyphs(w.s,w.x,Y,w.k,q.tx)},{back:1});
const slats=(w,f,d)=>{const n=9,h=w.C*1.5/n;for(let i=0;i<n;i++){x.save();x.beginPath();x.rect(-3000,w.y-w.C*1.3+i*h,9000,h+.6);x.clip();x.translate(f(i/n,i),0);d();x.restore()}};
/* 1 */
pn({bg:V,tx:I,ac:M,ln:M,in:'L',out:'R',x0:760,rows:['MA@.2 GUARDO@.38','AVANTI@.86',{l:'E@1.18 LEI@1.3',g:1},"È@1.38 ANCORA@1.48",{l:"C'ERA@1.76",g:1},{l:'YAY@2.46',m:300,al:1}],
 w:{AVANTI:dep(960,-500,9,[I,'#8E6C2A'],.34),
 "C'ERA":(w,Y,c,t,q)=>{const d=s3(w.u,.3,.75);glyphs(w.s,w.x,Y,w.k,q.ac,null,16);glyphs(w.s,w.x,Y,w.k,q.bg);x.save();x.beginPath();x.rect(0,w.y-w.C*1.4+w.C*1.45*d,W,w.C*1.5);x.clip();glyphs(w.s,w.x,Y,w.k,c===q.ac?I:c);x.restore()},
 YAY:(w,Y,c,t)=>glyphs(w.s,w.x,Y,w.k,c,i=>({y:-34*hit(w.u,i*.07,8)*(w.u>i*.07)}))}});
/* 2 */
pn({bg:M,tx:K,ac:V,ln:V,in:'L',out:'BR',fx:[[3.58,I]],rows:['IL@3.04 RISCHIO@3.26','DEI@3.42',{l:'GRANDI@3.58',g:1}],
 w:{RISCHIO:(w,Y,c)=>{const a=.1*Math.exp(-3*w.u)*sin(w.u*17)+.045*ex(w.u,8);x.translate(w.x+w.W,w.y);x.rotate(a);x.translate(-w.x-w.W,-w.y);glyphs(w.s,w.x,Y,w.k,c)},
 GRANDI:dep(960,-700,12,[I,'#8E6C2A'],.3)}});
/* 3 */
const flower=(a,b,s,t,c1,c2)=>{x.save();x.translate(a,b);x.scale(s,s);x.rotate(t*.9);for(let i=0;i<6;i++){x.rotate(PI/3);x.fillStyle=c1;x.beginPath();x.ellipse(0,-62,34,52,0,0,7);x.fill()}x.fillStyle=c2;x.beginPath();x.arc(0,0,27,0,7);x.fill();x.restore()};
pn({bg:S,tx:K,ac:V,ln:V,in:'TR',out:'BL',rows:['SOLDI@4.14','DEI@4.38 CAZZI@4.54',{l:'ED@4.94 È@5.06',g:1,m:235},'PRIMAVERA@5.2',{l:'YAY@6.44',m:210,al:1}],
 w:{SOLDI:(w,Y,c,t)=>glyphs(w.s,w.x,Y,w.k,c,i=>i===1?{sx:cos(w.u*PI*2/P),c:'#8A6A22'}:{}),
 PRIMAVERA:(w,Y,c,t)=>{const g=ex(w.u-.1,7),[r]=pos(w.s),vx=w.x+(r[5]+GL.V.a/2)*w.k,top=w.y-w.C*.35-g*(w.C*.65+215);x.strokeStyle=V;x.lineWidth=12;x.beginPath();x.moveTo(vx,w.y-w.C*.3);x.quadraticCurveTo(vx+40*g,(w.y+top)/2,vx+14*sin(t*3),top);if(g>.02)x.stroke();if(g>.02)flower(vx+14*sin(t*3),top,1.75*ex(w.u-.22,9),t,I,'#8A6A22');
  glyphs(w.s,w.x,Y,w.k,c,i=>({y:-20*ex(w.u,6)*max(0,sin(t*2*PI/P/2-i*.7))}))}}});
/* 4: le lettere diventano le colonne di un grafico */
const stair=f=>(w,Y,c,t,q)=>{const [r]=pos(w.s),n=w.s.length,hh=i=>{const b=beat(t),j=b2=>18*sin(i*2.3+b2*1.9);return max(0,f(i/(n-1))*ex(w.u-i*.018,13)+mix(j(b-1),j(b),ex(t-bt(b),20))*ex(w.u-.1,9))};for(let i=0;i<n;i++)Re(w.x+(r[i]+22)*w.k,w.y-hh(i)+12,(GL[w.s[i]].a-44)*w.k,max(0,hh(i)+22),q.bar);glyphs(w.s,w.x,Y,w.k,c,i=>({y:-hh(i)}))};
pn({bg:K,tx:I,ac:M,ln:M,bar:'#6E5A2E',in:'TL',out:'R',gap:120,box:[120,110,1680,830],rows:[{l:'PER@6.8 I@7.14',m:260},'GUADAGNI@7.28',{l:'CON@7.84 CUI@8.04',m:175,al:1,g:1},'RIPAGHI@8.2'],
 w:{GUADAGNI:stair(u=>30+300*u*u),RIPAGHI:stair(u=>20+300*(1-u)**2)}});
/* 5: la parola che gira in tondo */
const ring=(front)=>(t,q)=>{const e=ex(t-8.84,7);if(t<8.84)return;const s='CICLO CICLO CICLO CICLO ',A=(t-8.86)*1.5,Rr=mix(810,900,e),n=s.length,tl=.395;const L=[];let tot=0;const ad=[...s].map(c=>c===' '?330:GL[c].a+20);ad.forEach(v=>tot+=v);let p=0;[...s].forEach((c,i)=>{const a=-A+(p+ad[i]/2)/tot*2*PI;p+=ad[i];if(c!==' ')L.push([c,a])});
 L.sort((a,b)=>cos(a[1])-cos(b[1]));for(const [c,a] of L){const z=cos(a);if(front!==(z>0))continue;const k=Rr*2*PI/tot*(1+.16*z),X=960+Rr*sin(a),Y=545+Rr*tl*z+k*cap/2;x.save();x.translate(X,Y);x.scale(k*(abs(z)*.96+.04)*(z<0?-1:1),k);x.translate(-GL[c].a/2,0);x.fillStyle=z>0?S:'#6B5B66';x.fill(GL[c].p);x.restore()}};
pn({bg:V,tx:I,ac:I,ln:M,in:'L',out:'R',box:[260,365,1400,340],gap:60,fx:[[9.4,M]],rows:[{l:'È@8.68 UN@8.74 CICLO@8.86',m:220},{l:'DI@9.1',m:220,g:1},{l:'MERDA@9.4',g:1,m:380},{l:'YAY@9.94',m:360,g:1}],under:ring(false),over:ring(true),
 w:{MERDA:(w,Y,c)=>glyphs(w.s,w.x,Y,w.k,c,(i,n)=>({s:1+.25*Math.exp(-16*w.u)})),YAY:(w,Y,c,t)=>glyphs(w.s,w.x,Y,w.k,M,i=>({y:-40*hit(w.u,i*.07,8)}))}});
/* 6 */
pn({bg:M,tx:K,ac:V,ln:V,in:'L',out:'BR',fx:[[12.14,I]],rows:['DAMMI@10.5 DEL@10.86','CODARDO@11',{l:'MA@11.4 ANCORA@11.58',g:1,m:170},{l:'NON@11.88',m:330},'SCAPPO@12.14'],
 w:{CODARDO:(w,Y,c)=>{const e=ex(w.u-.14,10);glyphs(w.s,w.x,Y,w.k,c,(i,n)=>({r:e*(i-(n-1)/2)*.055+.03*e*sin(w.u*38+i*2),s:1-.3*e,x:-e*(i-(n-1)/2)*w.W/n*.26,y:e*((i-(n-1)/2)**2)*5-6*e}))},SCAPPO:(w,Y,c)=>glyphs(w.s,w.x,Y,w.k,c)}});
/* 7: la parola scappa e lascia le scie */
pn({bg:S,tx:K,ac:V,ln:V,in:'TR',out:'BL',rows:['SCAPPO@12.54','DA@12.92 LEI@13.1',{l:'MA@13.22 SO@13.38 GIÀ@13.52',g:1},'QUEL@13.72 CHE@13.84','FACCIO@14.12'],
 w:{SCAPPO:(w,Y,c,t)=>{const e=ex(w.u,6),cs=['#9CA68E','#8C967F','#75806A','#5B5F54'];for(let i=0;i<4;i++){x.save();x.beginPath();x.rect(-900,w.y-w.C*1.05,9000,w.C*1.06);x.clip();x.transform(1,0,-.16*e,1,.16*e*w.y-(4-i)*e*(70+26*pulse(t)),0);glyphs(w.s,w.x,Y,w.k,cs[i]);x.restore()}x.save();x.transform(1,0,-.16*e,1,.16*e*w.y,0);glyphs(w.s,w.x,Y,w.k,c);x.restore()}}});
/* 8: cancellato, poi tutto al contrario */
pn({bg:V,tx:I,ac:M,ln:M,in:'TL',out:'R',inv:[15.84,{bg:M,tx:V,ac:K,ln:V}],rows:['E@14.5 DICO@14.62',"“NON@14.8 T'AMO”@14.95",{l:'SÌ@15.32',al:1,m:230},{l:'PERCHÉ@15.58 È@15.66 IL@15.74',g:1},'CONTRARIO@15.84'],
 w:{'“NON':(w,Y,c,t)=>{glyphs(w.s,w.x,Y,w.k,c);const e=ex(t-15.27,24);if(e>0)Re(w.x+w.W*.16,w.y-w.C*.58,w.W*.9*e,w.C*.17,M)},
 CONTRARIO:(w,Y,c)=>{const s=-cos(PI*ex(w.u-.03,15));x.translate(0,w.y-w.C/2);x.scale(1,abs(s)<.02?.02:s);x.translate(0,-w.y+w.C/2);glyphs(w.s,w.x,w.y,w.k,c)}}});
/* 9 */
pn({bg:S,tx:K,ac:V,ln:V,in:'L',out:'BR',rows:['MA@16.26 IL@16.5 MIO@16.58','FUTURO@16.7',{l:'NON@17.16 MI@17.3',g:1,m:210},{l:'PARE@17.54',m:250},'CHIARO@17.72'],
 w:{FUTURO:dep(960,-300,8,[I,'#7F8A73'],.4),CHIARO:(w,Y,c,t)=>{const b=beat(t),A=34*ex(w.u-.18,9);slats(w,(u,i)=>A*mix(sin(i*2.4+(b-1)*1.7),sin(i*2.4+b*1.7),ex(t-bt(b),16)),()=>glyphs(w.s,w.x,Y,w.k,c))}}});
/* 10: la riga si sdoppia in binario, le traversine sono la parola */
const HY=548,pj=(X,Z)=>[960+X/Z,HY+532/Z];
function flat(s,z0,wd,dz,c){const [r,L]=pos(s),k=wd/L,kz=dz/cap;x.fillStyle=c;x.beginPath();for(let i=0;i<s.length;i++){let a=0,b=0;const q=(X,Y)=>pj((r[i]+X-L/2)*k,z0-Y*kz);for(const [m,...v] of GL[s[i]].c){if(m==='M'){x.moveTo(...q(v[0],v[1]))}else if(m==='Z'){x.closePath();continue}else if(m==='L')for(let j=1;j<=3;j++)x.lineTo(...q(mix(a,v[0],j/3),mix(b,v[1],j/3)));else if(m==='Q')for(let j=1;j<=6;j++){const u=j/6,w=1-u;x.lineTo(...q(w*w*a+2*w*u*v[0]+u*u*v[2],w*w*b+2*w*u*v[1]+u*u*v[3]))}else for(let j=1;j<=6;j++){const u=j/6,w=1-u;x.lineTo(...q(w**3*a+3*w*w*u*v[0]+3*w*u*u*v[2]+u**3*v[4],w**3*b+3*w*w*u*v[1]+3*w*u*u*v[3]+u**3*v[5]))}[a,b]=v.slice(-2)}}x.fill()}
pn({bg:K,tx:I,ac:M,ln:M,in:'TR',fl:19.5,fx:[[19.5,M]],rows:["C'È@18.24 TROPPO@18.42",'FUMO@18.74 SÌ@19.1',{l:'NEL@19.3 MIO@19.35',g:1,m:110,al:.5,box:[160,70,1600,434]},{l:'BINARIO@19.5',al:.5,box:[160,70,1600,434]}],
 under:(t)=>{const e=ex(t-19.47,9);if(e<=0)return;x.save();x.beginPath();x.rect(-4000,HY,10000,532*e);x.clip();
  for(const s of[-1,1]){const a=pj(s*900,.5),b=pj(s*900,60),c=pj(s*850,60),d=pj(s*850,.5);x.fillStyle=M;x.beginPath();[a,b,c,d].forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.fill()}
  const v=(t-19.47)*2.1,g=1.15;for(let i=16;i>=0;i--){const z=.35+((i*g-v)%(17*g)+17*g)%(17*g);flat('BINARIO',z,1560,.62,lc(I,K,cl((z-1)/12)*.75))}x.restore()},
 w:{FUMO:Object.assign((w,Y,c,t)=>{const cs=['#232124','#333035','#4A464C','#68636A'];for(let j=0;j<4;j++){const h=(4-j)*ex(w.u-.08,4)*74;if(h>1)slats({...w,y:w.y-h},(u,i)=>(1-u)*(4-j)*16*sin(t*4+i*.7+j),()=>glyphs(w.s,w.x,Y-h,w.k,cs[j]))}const a=ex(w.u-.1,5);slats(w,(u,i)=>a*(1-u)*26*sin(t*5+i*.8),()=>glyphs(w.s,w.x,Y,w.k,c))},{back:1}),
 BINARIO:(w,Y,c)=>glyphs(w.s,w.x,Y,w.k,M)}});
/* 11 */
pn({bg:M,tx:K,ac:K,ln:V,in:'L',out:'R',x0:-60,rows:[{l:'22SIMBA@20.57',al:.5}],w:{'22SIMBA':(w,Y,c,t)=>glyphs(w.s,w.x,Y,w.k,c,i=>({y:-26*hit(t,bt(44)+i*.025,9)}))}});
/* ---- percorso ---- */
const N=PN.length,T=PN.map((p,i)=>i?p.R[0].t:0);T.push(DUR);const big=6000;
const rect=(a,b,c,d)=>{const p=new Path2D();p.rect(a,b,c-a,d-b);return p};
const PX=[0],PY=[0];for(let i=1;i<=N;i++){const a=PN[i-1],b=PN[i%N],E=T[i];if(i===N-0||a.out){if(a.out==='R'){PX.push(PX[i-1]+W);PY.push(PY[i-1]+tip(a,E).y-tip(b,i===N?0:E-.1).y)}else if(a.out[0]==='B'){PX.push(PX[i-1]);PY.push(PY[i-1]+H)}}else{PX.push(PX[i-1]);PY.push(PY[i-1])}}
PN.forEach((p,i)=>{const a=PN[(i+N-1)%N].out;p.half=a==='R'?rect(0,-big,big,big):a?rect(-big,0,big,big):rect(-big,-big,big,big)});
const A=i=>i===N?DUR-.3:i===N-1?20.2:T[i]-.17,B=i=>i===N?DUR:i===N-1?20.55:T[i]+.1;
function draw(t){let i=N-1;while(i>0&&t<A(i))i--;if(t>=A(N))i=N;x.setTransform(1,0,0,1,0,0);
 if(i===N-1&&t<20.56){panel(PN[N-2],t,1e9);const e=s3(t,20.22,20.54),h=15*150**e;x.fillStyle=M;x.fillRect(-10,mix(HY,540,e)-h/2,W+20,h);return} // la riga si allarga e diventa lo sfondo

 const k=i===0?1:s3(t,A(i),B(i)),cx=i===0?0:mix(PX[i-1],PX[i],k),cy=i===0?0:mix(PY[i-1],PY[i],k);
 const pr=j=>j>=N||j<0?0:cl((t-B(j))/(A(j+1)-B(j))),z=i===N?1+.03*(1-k):1+.03*(i===0?cl(t/A(1)):(1-k)*(i===N-1?0:1)+pr(i));
 x.translate(960,540);x.scale(z,z);x.translate(-960-cx,-540-cy);
 if(i>0&&k<1){x.save();x.translate(PX[i-1],PY[i-1]);panel(PN[i-1],t,T[i]);x.restore()}
 x.save();x.translate(PX[i],PY[i]);if(i===N)panel(PN[0],0,T[1]);else panel(PN[i],t,i+1===N-0?DUR:T[i+1]);x.restore()}
const off=document.createElement('canvas');off.width=W;off.height=H;const octx=off.getContext('2d');
window.seek=t=>{t=cl(t,0,DUR);const fast=T.some((_,i)=>i&&t>A(i)-.02&&t<B(i)+.02)||PN.some(p=>p.R.some(r=>r.g&&abs(t-r.t+.04)<.1))||(t>20.22&&t<20.56);const n=fast?4:1;if(n===1){x=mctx;draw(t);mctx.setTransform(1,0,0,1,0,0);return}
 x=octx;for(let i=0;i<n;i++){draw(cl(t+(i-(n-1)/2)*.0014,0,DUR));mctx.globalAlpha=1/(i+1);mctx.drawImage(off,0,0)}mctx.globalAlpha=1};
seek(0);
