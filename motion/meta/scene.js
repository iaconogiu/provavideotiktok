const beat=k=>PH+k*BEAT,mkc=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
const DK={[N]:'#E6DFD2',[K]:'#22242A',[J]:'#54718F',[S_]:'#C4816A',[Y]:'#D7C28F'};
// ---------- parole: disegnate col colore corrente, due volte, una per metà schermo
function lay(rows,x0=90,y0=75,ww=1740,hh=930,mx=560){const G=.2,ac=r=>r.some(q=>/[ÀÈÉÌÒÙ]/.test(q[0]))?.28:0;let hs=rows.map(r=>Math.min(ww/nat(r.map(q=>q[0]).join(' '),1),mx));const f=()=>hs.reduce((a,v,i)=>a+v*(1+G+(i?ac(rows[i]):ac(rows[i]))),0)-hs[hs.length-1]*G;for(let i=0;i<80&&f()>hh;i++){const m=Math.max(...hs);hs=hs.map(v=>v>m*.97?v*.96:v)}let y=y0+(hh-f())/2;return rows.map((r,j)=>{const h=hs[j],W1=nat(r.map(q=>q[0]).join(' '),1)*h;y+=ac(r)*h;let x=x0+(ww-W1)/2;const o=r.map(q=>{const wd=nat(q[0],1)*h,A=/[ÀÈÉÌÒÙ]/.test(q[0])?h*.25:0,l=word(q[0],x,y-A,wd,h+A,{mn:.9,mx:1.1});x+=wd+SPC*h;return{s:q[0],t:q[1],l,en:q[2]}});y+=h*(1+G);return o}).flat()}
const ST={};function strip(s,h,bg,col,cap=.62,gap=.5){const k=[s,h,bg,col,cap].join();if(ST[k])return ST[k];const q=h*cap,w1=nat(s,1)*q,o=document.createElement('canvas');o.width=Math.round(w1+q*gap);o.height=Math.round(h);const sv=c;c=o.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,o.width,o.height);c.fillStyle=col;const a=/[ÀÈÉÌÒÙ]/.test(s)?q*.25:0;for(const g of word(s,q*gap/2,(h-q)/2-a,w1,q+a,{mn:.9,mx:1.1})){tr(g);c.fill()}c=sv;return ST[k]=o}
const letters=(l,fn)=>{for(const g of l){tr(g,fn);c.fill()}};
const clip=(x,y,w,h,f)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();f();c.restore()};
// spacco: la metà alta e la metà bassa arrivano da lati opposti · largo: le lettere si aprono dal centro · sale/scende: la parola esce dalla sua riga · slam
const EN=['spacco','largo','sale','scende'];
function put(t,l,t0,en,now,fx){t0-=.06;if(t<=t0)return;const h=l.h,n=l.length,mx=(l.x0+l.x1)/2,K1=xo(t,t0,.19),b=now&&t>t0+.25?Math.exp(-bp(t)*4.5)*Math.min(1,bp(t)*10):0;c.save();
  const g1=()=>{for(const g of l){const m=fx&&fx(t-t0-.06,g,l,t);c.save();let dx=0,z=1;if(en==='largo'){dx=(mx-g.x)*(1-K1);z=.4+.6*K1}if(m){c.translate(m.x||0,m.y||0);c.translate(g.x,g.y);c.rotate(m.a||0);c.translate(-g.x,-g.y)}c.translate(g.x+dx,g.y+b*h*.035*(g.i&1?1:-1));c.scale(z,z);c.translate(-g.x,-g.y);tr(g);c.fill();c.restore()}};
  if(en==='spacco'&&K1<1){const o=(1-K1)*1500;clip(-W,l.cy-h,3*W,h,()=>{c.translate(-o,0);g1()});clip(-W,l.cy,3*W,h,()=>{c.translate(o,0);g1()})}
  else if((en==='sale'||en==='scende')&&K1<1)clip(-W,l.cy-h*.85,4*W,h*1.42,()=>{c.translate(0,(en==='sale'?1:-1)*(1-K1)*h*1.5);g1()});
  else if(en==='slam'){const z=1+.6*(1-K1);c.translate(mx,l.cy);c.scale(z,z);c.translate(-mx,-l.cy);g1()}
  else if(en==='lontano'){c.translate(mx,l.cy);c.scale(K1,K1);c.translate(-mx,-l.cy);g1()}
  else g1();c.restore()}
const parse=s=>s.split('/').map(r=>r.trim().split(/\s+/).map(w=>{const[a,b,e]=w.split('@');return[a,+b,e]}));
// ---------- la linea: posizione e inclinazione cambiano a ogni parola, poi a ogni battito
function liner(ts,t0,o){const ks=[],last=ts[ts.length-1],seed=Math.round(t0*100);const all=[...ts];for(let k=Math.ceil((last+.34-PH)/BEAT);beat(k)<last+4;k++)all.push(beat(k));
  const v=i=>o.v?o.v(i):o.h?{x:CX,y:540+(hash(seed+i*3)-.5)*(o.amp??420),a:Math.PI/2+(hash(seed+i*5)-.5)*.5}:{x:CX+((i&1)?1:-1)*(120+hash(seed+i*3)*380)*(o.amp??1),y:CY,a:((i&1)?1:-1)*(.08+hash(seed+i*7)*.42)*(o.am2??1)};
  return t=>{let p=v(0);for(let i=0;i<all.length;i++){const k=xo(t,all[i]-.07,.22);if(k<=0)break;const q=v(i+1);p={x:lerp(p.x,q.x,k),y:lerp(p.y,q.y,k),a:lerp(p.a,q.a,k)}}let s=0;all.forEach((a,i)=>{const d=t-a+.05;if(d>0&&d<.8)s+=(i&1?1:-1)*(i<ts.length?46:26)*Math.exp(-d*9)*Math.min(1,d*40)});p.s=s*(o.sl??1);return p}}
// semipiano a destra della linea (a=0 verticale)
const half=(p,sg=1,e=0)=>{const L=3200,ca=cos(p.a),sa=sin(p.a),q=(u,v)=>[p.x+u*ca-v*sa,p.y+u*sa+v*ca];c.beginPath();[[e,-L],[sg*L,-L],[sg*L,L],[e,L]].forEach((r,i)=>{const z=q(...r);i?c.lineTo(...z):c.moveTo(...z)});c.closePath()};
const bands=(t,o,t0)=>{const n=o.n||4,h=W/n/2,x0=-((t-t0)*o.sp%(2*h)),sl=o.sl||.35;c.beginPath();for(let i=-2;i<n+3;i++){const x=x0+i*2*h,d=H*sl/2;c.moveTo(x+d,0);c.lineTo(x+h+d,0);c.lineTo(x+h-d,H);c.lineTo(x-d,H);c.closePath()}};
function both(t,bgA,bgB,p,reg,txt,key){for(const sd of[0,1]){c.save();if(sd){reg();c.clip()}const bg=sd?bgB:bgA;c.fillStyle=bg;c.fillRect(-W,-H,3*W,3*H);if(key){const im=strip(key,820,bg,DK[bg],.9,.3),u=im.width,f=(((t*120*(sd?-1:1))%u)+u)%u;for(let x=-f;x<W;x+=u)c.drawImage(im,Math.round(x*4)/4,130)}const s=p.s*(sd?1:-1)/2;c.translate(-sin(p.a)*s,cos(p.a)*s);c.fillStyle=sd?bgA:bgB;txt();c.restore()}}
const flash=(t,t0)=>{const u=(t-t0+.05)/.15;if(u>0&&u<1){c.globalAlpha=u<.3?1:1-(u-.3)/.7;fill(N);c.globalAlpha=1}};
const S=[];
function sc(t0,A,B,mode,txt,o={}){let draw,ln;const key=o.g??txt.replace(/@[\w.]+/g,'').split(/[\s/|]+/).filter(Boolean).sort((a,b)=>b.length-a.length)[0].replace(/[*]/g,'O');
  if(mode==='duo'){const[l,r]=txt.split('|').map(parse),L=lay(l,70,90,790,900,o.mx||330),R=lay(r,1060,90,790,900,o.mx||330),al=[...L.map(q=>[q,-1]),...R.map(q=>[q,1])];const ts=al.map(q=>q[0].t);ln=t=>{let x=CX,a=0;for(const[q,sd]of al){const k=xo(t,q.t-.06,.2);x=lerp(x,CX+sd*-22,k);a=lerp(a,sd*.045,k)}let s=0;al.forEach(([q],i)=>{const d=t-q.t+.05;if(d>0)s+=(i&1?1:-1)*40*Math.exp(-d*9)*Math.min(1,d*40)});return{x,y:CY,a,s}};const now=t=>al.filter(q=>t>=q[0].t-.06).length-1;draw=t=>{const n=now(t);al.forEach(([q],i)=>put(t,q.l,q.t,q.en||EN[(i+(o.k||0))%4],i===n,o.fx&&o.fx[q.s]))}}
  else if(mode==='specchio'){const q=parse(txt).flat().map(w=>{const s=w[0],h=Math.min(430,1540/nat(s,1));return{t:w[1],en:w[2],s,l:word(s,CX-nat(s,1)*h/2,CY-24-h-(/[ÀÈÉÌÒÙ]/.test(s)?h*.25:0),nat(s,1)*h,h*(/[ÀÈÉÌÒÙ]/.test(s)?1.25:1),{mn:.9,mx:1.1})}});ln=t=>{let s=0,y=CY;q.forEach(w=>{const d=t-w.t;if(d>0)s+=170*Math.exp(-d*6)});s+=26*sin((t-t0)*5);return{x:CX,y,a:Math.PI/2,s}};draw=t=>{const n=q.filter(w=>t>=w.t-.06).length-1;if(n<0)return;const w=q[n];put(t,w.l,w.t,w.en||'sale',0,o.fx&&o.fx[w.s]);c.save();c.translate(0,2*CY);c.scale(1,-1);put(t,w.l,w.t,w.en||'sale',0,o.fx&&o.fx[w.s]);c.restore()}}
  else{const L=lay(parse(txt),90,75,1740,930,o.mx||520);ln=liner(L.map(q=>q.t),t0,o);draw=t=>{const n=L.filter(q=>t>=q.t-.06).length-1;L.forEach((q,i)=>put(t,q.l,q.t,q.en??EN[(i+(o.k||0))%4],i===n,o.fx&&o.fx[q.s]))}}
  S.push({t:t0,A,B,tr:o.tr,ln,d:t=>{const p=ln(t);if(mode==='fasce')p.s*=.2;both(t,A,B,p,mode==='fasce'?()=>bands(t,o,t0):()=>half(p),()=>draw(t),key);if(o.fl)flash(t,o.fl);if(o.post)o.post(t,p)}})}
const ease=x=>x<0?0:x;
const crolla=(d,g)=>{const u=ease(d-.16-g.i*.02);return u?{a:(hash(g.i+3)-.5)*Math.min(.42,u*2.2),y:Math.min(26,u*u*900)*(.4+hash(g.i*3))-6}:0},
 agita=(d,g)=>({a:.11*sin(d*17+g.i*1.7)*cl(d*5),y:14*sin(d*15+g.i*2.1)*cl(d*5)});
sc(0,K,Y,'riga','INVECE@.35/NON@.62 LO@.8 SEI@.98',{g:'MAI'});
sc(1.58,N,J,'riga','MAI@1.72/STATA@1.98/DAVVERO@2.4',{k:1,h:1});
sc(2.8,K,S_,'riga','NON@2.92 SEI@3.36/MAI@3.64 STATA@4.0/MIA@4.32@slam',{k:2});
sc(4.78,Y,J,'riga','ERA@4.92 SOLO@5.08/ARRIVATO@5.33/IL@5.75 MIO@5.91/TURNO@6.1',{k:0});
sc(6.4,K,N,'duo','TI@6.5 HO@6.64/DETTO@6.79/ADDIO@7.03 | INVECE@7.33/CHE@7.55/TI@7.77 AMO@7.97',{k:1});
sc(8.18,S_,K,'riga','MI@8.28 HAI@8.35/RISPOSTO@8.43',{k:3});
sc(8.66,J,Y,'specchio',"ANCH'IO@8.77");
sc(9.14,K,Y,'fasce','NONOSTANTE@9.24/TUTTO@9.66',{sp:260,n:3,k:1});
sc(9.84,N,J,'riga','IO@9.94 CHE@10.1/CREDO@10.26/A@10.58 DIO@10.7',{k:2});
sc(beat(26)-.1,K,S_,'specchio',`DIO@${beat(26)}`);
sc(11.62,Y,K,'riga','CREDI@11.74 ANCORA@11.9/A@12.2 ME?@12.36',{k:0});
sc(beat(30)-.1,N,J,'specchio',`ME?@${beat(30)}`);
sc(13.28,K,S_,'riga','IO@13.4 NON@13.52/CREDO@13.64/A@13.98 TE@14.1',{k:1,h:1});
sc(beat(34)-.1,Y,J,'specchio',`TE@${beat(34)}`);
sc(15.08,N,K,'riga','CROLLIAMO@15.2/IO@15.52 E@15.82 TE?@15.93',{k:3,fx:{CROLLIAMO:crolla}});
sc(16.18,S_,K,'fasce','CONTAVO@16.24/SUL@16.36 MONDO@16.46',{sp:330,n:3,k:1});
sc(16.66,J,Y,'duo','SE@16.74/CEDI@16.88 | CEDO@17.12',{k:1,mx:420});
sc(17.58,K,S_,'duo',"C'ERI@17.72 | C'ERO@17.98",{k:3,mx:420});
sc(18.34,N,J,'riga',"CERI@18.47/COLOR@18.76/CERA@19.2",{k:2,h:1});
sc(19.46,K,Y,'riga','NON@19.6 BASTANO@19.74/A@20.3 ROVINARCI@20.38/LA@20.84 CENA@20.98',{k:0});
sc(21.12,S_,K,'riga','TI@21.22 SC**PO@21.48/PER@21.76 TUTTA@21.94/SERA@22.27@slam',{k:1});
sc(22.5,J,N,'riga','SE@22.6 SONO@22.72/IN@22.94/VENA@23.12',{k:2});
sc(23.36,Y,K,'riga','SE@23.46 SONO@23.62/VERO@23.9@slam',{k:3});
sc(24.24,K,S_,'riga','NON@24.36 SI@24.47/DISCUTE@24.64@slam',{fl:24.64,h:1});
sc(25.14,N,J,'riga','NON@25.24 SAREMO@25.35/VERI@25.64',{k:1});
sc(26.0,K,Y,'specchio','VERO?@26.1');
sc(26.4,S_,K,'riga','MA@26.48 POI@26.61 NEL@26.86/LETTO@27.08@slam',{fl:27.08});
sc(27.28,N,J,'riga','MI@27.38/DIMENO@27.58',{k:0,fx:{DIMENO:agita}});
sc(28.12,J,Y,'riga','NON@28.24 DIRMI@28.42/CHE@28.78 A@28.9 LUI@28.99/SON@29.07 DA@29.33 MENO@29.52',{k:1});
sc(29.84,K,N,'riga','NON@29.96 DIRMI@30.06/CHE@30.46 NON@30.63/SARÒ@30.83 STAR@31.18',{k:2});
sc(31.5,Y,J,'riga','NON@31.62 DIRMI@31.79/CHE@32.2 NON@32.36/SONO@32.56 SERIO@32.82',{k:3,h:1});
sc(33.36,K,S_,'riga','DIMMI@33.5/CHE@33.87 SARÒ@34.05',{k:0});
sc(34.28,N,J,'duo','CON@34.4/TE@34.62 | ORA@34.82',{k:2,mx:420});
sc(35.3,K,Y,'riga','ANCHE@35.42 SE@35.62/RITORNO@35.82/A@36.26 ZERO@36.44',{k:1});
sc(36.84,S_,K,'riga','DIMMI@36.96/CHE@37.31 SARÒ@37.55',{k:2,h:1});
sc(37.74,J,Y,'duo','CON@37.87/TE@38.12 | ORA@38.3',{k:0,mx:420});
sc(38.66,N,K,'riga','ANCHE@38.78 SE@39.03/NON@39.26 È@39.39/SINCERO@39.5',{k:3});
sc(40.28,K,S_,'riga','DIMMI@40.42/CHE@40.71 SARÒ@40.93',{k:1});
sc(41.14,Y,J,'duo','CON@41.27/TE@41.54 | ORA@41.78',{k:3,mx:420});
sc(41.95,K,N,'riga','MI@42.05 BASTEREBBE@42.14/COME@42.8 GLI@43.05/EURO@43.24',{k:0});
sc(43.66,S_,K,'duo','AH@43.78 | AH@44.21',{mx:520,g:'AH'});
// VIA se ne va
sc(44.76,J,N,'riga','QUANDO@44.9/SEI@45.14 ANDATA@45.42/VIA@45.84',{k:2,fx:{VIA:(d,g)=>{const u=xi(d,.1,.2);return{x:u*2300}}}});
// TU ERI CASA MIA: la linea esce di scena, le due metà tornano una
sc(46.08,K,Y,'riga','TU@46.2 ERI@46.47/CASA@46.72/MIA@47.02@slam',{k:1,v:i=>[{x:700,y:CY,a:.3},{x:1250,y:CY,a:-.3},{x:620,y:CY,a:.2},{x:1100,y:CY,a:-.12},{x:-500,y:CY,a:0}][Math.min(i,4)]});
for(let i=1;i<S.length;i++)if(S[i].t<=S[i-1].t)throw Error('ordine '+S[i].t);
// ---------- cambi di scena: la scena si divide lungo la sua linea
const TA=mkc(W,H),TB=mkc(W,H),into=(o,f,t)=>{const sv=c;c=o.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;f(t);c=sv;return o};
const TY=['apri','scorri','spinta','chiudi'];
function pass(ty,q,pa,pb,dir){const e=io(q,0,1);
  if(ty==='apri'||ty==='scorri'){c.drawImage(TB,0,0);for(const sg of[-1,1]){const d=ty==='apri'?[cos(pa.a)*sg*1750*e,sin(pa.a)*sg*1750*e]:[-sin(pa.a)*sg*1900*e,cos(pa.a)*sg*1900*e];c.save();c.translate(...d);half(pa,sg);c.clip();c.drawImage(TA,0,0);c.restore()}}
  else if(ty==='chiudi'){c.drawImage(TA,0,0);for(const sg of[-1,1]){const r=1-e,v=Math.abs(cos(pb.a))>.7?[-sin(pb.a)*sg*1900*r,cos(pb.a)*sg*1900*r]:[cos(pb.a)*sg*1700*r,sin(pb.a)*sg*1700*r];c.save();c.translate(...v);half(pb,sg);c.clip();c.drawImage(TB,0,0);c.restore()}}
  else{c.drawImage(TA,-dir*700*e,0);const x=dir>0?lerp(W+260,-260,e):lerp(-260,W+260,e);c.save();half({x,y:CY,a:dir*.2},dir);c.clip();c.drawImage(TB,dir*700*(1-e),0);c.restore()}}
const TD=.25,END=DUR-.24;
function draw(t){if(t>=END){const s=S[S.length-1];into(TA,s.d,t);into(TB,S[0].d,t-DUR);return pass('chiudi',cl((t-END)/.22),s.ln(t),S[0].ln(t-DUR),1)}
  let k=S.length-1;while(k&&S[k].t>t)k--;const s=S[k],u=(t-s.t)/TD;if(!k||u>=1)return s.d(t);into(TA,S[k-1].d,t);into(TB,s.d,t);pass(s.tr||TY[(k-1)%4],u,S[k-1].ln(t),s.ln(t),k&1?1:-1)}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
