const DK={[N]:'#E4DDCF',[K]:'#262B31',[A]:'#8BA1AF',[R]:'#AD5B52',[C_]:'#CAAE82'},LN={[N]:'#C9C1B1',[K]:'#0E1013',[A]:'#5F7583',[R]:'#7C3932',[C_]:'#A98E62'};
const ON={[N]:K,[K]:N,[A]:K,[R]:N,[C_]:K}; // colore della lettera su ogni fondo
const mkc=()=>{const o=document.createElement('canvas');o.width=W;o.height=H;return o};
const ADV=GL.M.a[1],G0=3,FD=.15;
// una casella: {ch,bg,sh} sh = tono alternato
function cell(x,y,w,h,q,lh){const b=q.sh&&DK[q.bg]||q.bg;c.fillStyle=b;c.beginPath();c.roundRect(x+G0,y+G0,w-2*G0,h-2*G0,Math.min(14,w*.07));c.fill();
  if(q.ch){const g=GL[q.ch],ac=/[ÀÈÉÌÒÙ]/.test(q.ch);const s=ac?lh*.86:lh;c.save();c.translate(x+w/2,y+h/2+s/2+(ac?lh*.1:0));c.scale(s,s);c.beginPath();for(const p of g.c[1]){for(let k=0;k<p.length;k+=2)k?c.lineTo(p[k]-g.a[1]/2,p[k+1]):c.moveTo(p[k]-g.a[1]/2,p[k+1]);c.closePath()}c.restore();c.fillStyle=q.fg||ON[q.bg];c.fill()}
  c.fillStyle=LN[q.bg];c.fillRect(x+G0,y+h/2-1.5,w-2*G0,3)}
// scatto: la palette di sopra cade, quella nuova arriva sotto
function flap(x,y,w,h,p,fa,fb){if(p<=0)return fa();if(p>=1)return fb();const m=y+h/2,clip=(yy,hh,f)=>{c.save();c.beginPath();c.rect(x,yy,w,hh);c.clip();f();c.restore()};
  clip(y,h/2,fb);clip(m,h/2,fa);const a=Math.PI*p,s=cos(a);c.save();c.translate(0,m);c.scale(1,Math.max(.001,Math.abs(s)));c.translate(0,-m);if(s>0)clip(y,h/2,()=>{fa();c.fillStyle=F;c.globalAlpha=.5*sin(a);c.fillRect(x,y,w,h/2);c.globalAlpha=1});else clip(m,h/2,()=>{fb();c.fillStyle=F;c.globalAlpha=.5*sin(a);c.fillRect(x,m,w,h/2);c.globalAlpha=1});c.restore()}
const flash=(t,t0)=>{const u=(t-t0+.05)/.15;if(u>0&&u<1){c.globalAlpha=u<.3?1:1-(u-.3)/.7;fill(N);c.globalAlpha=1}};
// griglia: ogni riga ha le sue caselle, riempie lo schermo senza stirare le lettere
function grid(rows){const wl=rows.map(r=>r.length),want=wl.map(n=>Math.min(W/n/ADV/.68,560));let sum=want.reduce((a,b)=>a+b),hs=want.map(v=>v*H/sum);hs=hs.map((v,i)=>Math.min(v,want[i]*1.75));sum=hs.reduce((a,b)=>a+b);
  if(H-sum<260){hs=hs.map(v=>v*H/sum);sum=H} // niente striscioline: le righe riempiono lo schermo
  const out=[];let y=0;const ex=H-sum;if(ex>2){out.push({y:0,h:ex/2,n:Math.max(4,Math.round(W/(ex/2)*.9)),txt:''});y=ex/2}
  rows.forEach((r,i)=>{const h=hs[i];let n=Math.max(r.length,Math.round(W/(h*.68*ADV*1.08)));if((n-r.length)%2)n=n-1>=r.length?n-1:n+1;const cw=W/n;out.push({y,h,n,off:(n-r.length)/2,txt:r,lh:Math.min(cw*.97/ADV,h*.68)});y+=h});
  if(ex>2)out.push({y,h:ex/2,n:out[0].n,txt:''});return out}
const S=[];
function sc(t0,tr,[bg,hot,hot2],txt,o={}){const rows=txt.split('/').map(r=>r.trim().split(/\s+/).map(w=>{const[s,t]=w.split('@');return{s,t:+t}})),g=grid(rows.map(r=>r.map(w=>w.s).join(' '))),words=rows.flat(),lastT=words[words.length-1].t,cells=[];
  let ri=0,wi=-1;g.forEach((r,j)=>{const cw=W/r.n,ev=Array.from({length:r.n},(_,i)=>[{t:-9,ch:'',bg,sh:(i+j)&1}]);
    if(r.txt){let p=r.off;for(const w of rows[ri]){wi++;const nx=words[wi+1];[...w.s].forEach((ch,i)=>{const E=ev[p+i],sh=(p+i+j)&1,pre=o.pre&&o.pre[w.s];if(pre)pre.forEach((d,k)=>E.push({t:w.t-.07-(pre.length-k)*.085,ch:d,bg,sh}));let tt=w.t-.1+i*.01;E.push({t:tt,ch,bg:hot,sh:0});
        // finche' la parola resta accesa cambia colore sul battito
        const end=nx?nx.t-.04:1e9;let f=0;for(let k=Math.ceil((w.t+.3-PH)/BEAT);;k++){const b=PH+k*BEAT;if(b>Math.min(end-.12,w.t+3))break;E.push({t:b-.04+i*.012,ch,bg:(f^=1)?hot2:hot,sh:0})}
        if(nx)E.push({t:end+i*.006,ch,bg,sh})});p+=w.s.length+1}ri++}
    // le caselle vuote scattano a tempo
    ev.forEach((E,i)=>{if(E.length>1)return;const s0=Math.ceil((t0-PH)/BEAT);for(let k=s0;k<s0+9;k++){const q=hash(i*13+j*31+k*7+t0);if(q<.3)E.push({t:PH+k*BEAT-.04+q*.2,ch:'',bg:q<.1?hot:q<.17?hot2:bg,sh:(i+j+k)&1})}});
    ev.forEach((E,i)=>cells.push({x:i*cw,y:r.y,w:cw,h:r.h,lh:r.lh||0,E,j,i}))});
  S.push({t:t0,tr,g,cells,d:t=>{fill(F);const cut=o.cut?xo(t,o.cut,.16):0;const go=()=>{for(const q of cells){let k=q.E.length-1;while(k&&q.E[k].t>t)k--;const e=q.E[k],a=q.E[k-1]||e;flap(q.x,q.y,q.w,q.h,cl((t-e.t)/FD),()=>cell(q.x,q.y,q.w,q.h,a,q.lh),()=>cell(q.x,q.y,q.w,q.h,e,q.lh))}};
    if(cut){const r=g.filter(r=>r.txt).pop(),m=r.y+r.h/2;c.save();c.beginPath();c.rect(0,0,W,m);c.clip();c.translate(38*cut,0);go();c.restore();c.save();c.beginPath();c.rect(0,m,W,H-m);c.clip();c.translate(-38*cut,0);go();c.restore()}else go();
    if(o.fl)flash(t,o.fl)}})}
const P1=[K,C_,R],P2=[N,R,K],P3=[A,N,K],P4=[R,N,C_],P5=[C_,K,R],P6=[K,N,A],P7=[N,A,K];
sc(0,'',[K,C_,N],'REGIONALE@-3/REGIONALE@-3/REGIONALE@-3/REGIONALE@-3');
sc(.56,'F',P2,'AVESSI@.8/VISTO@1.16 PIÙ@1.42/IL@1.66 MARE@1.8');
sc(1.92,'T',P1,'ANCHE@2.06/VIAGGIANDO@2.44/IN@2.94/REGIONALE@3.18');
sc(3.84,'V',P3,'FORSE@3.98/SAPREI@4.46/RAGIONARE@4.9');
sc(5.52,'Z',P4,'COME@5.7 UN@5.98/GIOVANE@6.2/NORMALE@6.7');
sc(7.1,'F',P6,'MA@7.26 SE@7.66 NON@7.84/CONOSCI@8.08/PAUSE@8.5');
sc(8.62,'T',P5,'E@8.74 PARE@8.94/A@9.22 PARTE@9.46 È@9.72/LAVORARE@9.86');
sc(10.34,'Z',P2,'CHE@10.5 TI@10.74/RIEMPIE@10.98 LA@11.48/GIORNATA@11.72');
sc(12.1,'V',P1,'CRESCI@12.24/SCETTICO@12.74 A@13.22/STRONZATE@13.38',{fl:13.38});
sc(13.82,'F',P3,'NON@13.98 CREDO@14.22/AL@14.58/TELEGIORNALE@14.74');
sc(15.56,'T',P4,'NON@15.72 CREDO@15.95/A@16.22 CERTE@16.42/PUTTANE@16.72');
sc(17.26,'V',P6,'ED@17.42 UN@17.56/CREDO@17.88/CONVENZIONALE@18.16');
sc(19.08,'Z',P7,'NON@19.24 CREDO@19.42/POSSA@19.72/AIUTARE@20');
sc(20.56,'F',P5,"DALL'INGORGO@20.72/IN@21.4/AUTOSTRADA@21.68");
sc(22.08,'T',P1,'SCENDI@22.22 E@22.72/INIZIA@22.92 A@23.2/CAMMINARE@23.44');
sc(24.04,'V',P2,'METAFORA@24.2/DELLA@24.94/VITA@25.2');
sc(25.58,'F',P4,'NON@25.72 CI@25.98/POSSIAMO@26.2/FERMARE@26.84');
sc(27.32,'Z',P6,'FERMARE@27.3/FERMARE@27.3/FERMARE@27.3/FERMARE@27.3');
sc(28.22,'T',P5,'TI@28.34 COMPORTI@28.5/MALE@28.72/BRO@28.96');
sc(29.1,'V',P3,'LIBERO@29.2/SEBA@29.46');
sc(29.98,'F',P1,'PENSIAMO@30.12/ANCORA@30.42/ALLA@30.72 NOSTRA@30.9/MANIERA@31.16');
sc(31.54,'T',P2,'SE@31.68 FAI@31.84/UN@31.98/REATO@32.12');
sc(32.32,'V',P4,'NON@32.44 SEI@32.6/UN@32.74/CRIMINALE@32.9');
sc(33.32,'F',P7,'CHI@33.42 FA@33.54/DEL@33.72 BENE@33.9/HA@34.08 AVUTO@34.22/UNA@34.46 SCELTA@34.66');
sc(34.88,'Z',P6,'E@34.98 NON@35.2/PER@35.44/FORZA@35.6');
sc(35.76,'T',P5,'TI@35.88 BECCHI@36.02/RISPETTO@36.24');
sc(36.54,'V',P2,'DEVI@36.68/GUADAGNARTELO@36.92');
sc(38.26,'F',[K,R,N],'HO@38.42 VISTO@38.58/LA@38.84/MORTE@39');
sc(39.26,'T',P4,"VESTITA@39.38/D'AMORE@39.56");
sc(40.04,'Z',[K,A,N],'UNA@40.18/NOTTE@40.34/BUIA@40.5');
sc(40.66,'V',[N,C_,R],'IN@40.76 UN@40.94/GIORNO@41.1/DI@41.32 SOLE@41.48',{fl:41.48});
sc(41.62,'T',P3,'NON@41.72 SBAGLIO@41.88/PIÙ@42.18/ZERO@42.48',{pre:{ZERO:['3','2','1']}});
sc(42.78,'F',P1,'ASSO@42.94/BELLO@43.18');
sc(43.32,'V',P5,'LA@43.42 VINCO@43.52/SCOPANDO@43.82');
sc(44.3,'T',P2,'COME@44.44 COL@44.6/RESTO@44.74/SE@45.02 VINCO@45.18');
sc(45.38,'F',P4,'È@45.48 COL@45.58/CAZZO@45.72/TANTO@45.96',{fl:45.72});
sc(46.24,'Z',P6,'NON@46.38/AVEVAMO@46.56/LO@46.72 STUDIO@46.84');
sc(47.58,'V',P7,"NON@47.72/L'AVEVAMO@47.94/STUDIATO@48.44");
sc(49.16,'F',P5,'CAVALLO@49.3/DI@49.68 TROIA@49.84');
sc(50.08,'T',P1,'VESTITA@50.2/DA@50.48 TROIA@50.68');
sc(50.9,'V',P3,'MI@51 HA@51.14 FATTO@51.28/SORRIDERE@51.44/UN@51.74 SACCO@51.96');
sc(52.52,'F',[K,R,N],'POI@52.68 MI@52.86 HA@53/PUGNALATO@53.14',{cut:53.36});
sc(53.72,'Z',P2,'LEI@53.84 MI@53.94 HA@54.04/CAMBIATO@54.18');
sc(54.42,'T',P5,'CI@54.52 MORIRÒ@54.6/RICCO@54.78');
sc(54.98,'V',P4,'NON@55.1 CREDO@55.24/SPOSATO@55.64');
sc(56.06,'F',P6,"FUORI@56.2/DALL'UNA@56.44");
sc(56.84,'T',P3,'SONO@56.96 LE@57.1/SEI@57.24 E@57.44/MEZZA@57.62');
sc(57.82,'Z',P1,'SERATA@57.94/LUNGA@58.2');
sc(58.34,'V',P2,'È@58.46 MATTINA@58.62/DI@58.96/MERDA@59.14',{fl:59.14});
sc(59.34,'T',P4,'LAVORO@59.46/AI@59.68/FERIALI@59.76');
for(let i=1;i<S.length;i++)if(S[i].t<=S[i-1].t)throw Error('ordine '+S[i].t);
// ---------- passaggi: il vecchio tabellone viene tagliato in palette, treni, rulli; oppure diventa una sola casella
const TA=mkc(),TB=mkc(),into=(o,f,t)=>{const sv=c;c=o.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;f(t);c=sv};
const TD={F:.3,T:.28,V:.28,Z:.28};
function pass(ty,u,a,ta,b,tb,k){if(ty!=='Z')into(TB,b.d,tb);into(TA,a.d,ta);fill(F);
  if(ty==='F'){const md=k%3;for(const q of b.cells){const x=q.x/W,y=q.y/H,dl=(md===0?(x+y)/2:md===1?Math.hypot(x+q.w/W/2-.5,y+q.h/H/2-.5)*1.4:1-x*.6-y*.4)*.5;const im=T=>()=>c.drawImage(T,q.x,q.y,q.w,q.h,q.x,q.y,q.w,q.h);flap(q.x,q.y,q.w,q.h,cl((u-dl)/.5),im(TA),im(TB))}}
  else if(ty==='T'){b.g.forEach((r,j)=>{const e=io(u,j*.06,1-.06*(b.g.length-1)),d=(j+k)&1?1:-1,x=d*e*(W+60);for(const[T,o]of[[TA,0],[TB,-d*(W+60)]])c.drawImage(T,0,r.y,W,r.h,x+o,r.y,W,r.h)})}
  else if(ty==='V'){const n=8,cw=W/n;for(let i=0;i<n;i++){const e=io(u,i*.04,.72),d=i&1?1:-1,y=d*e*(H+40);for(const[T,o]of[[TA,0],[TB,-d*(H+40)]])c.drawImage(T,i*cw,0,cw,H,i*cw,y+o,cw,H)}}
  else{const q=b.cells.reduce((m,z)=>Math.hypot(z.x+z.w/2-CX,z.y+z.h/2-CY)<Math.hypot(m.x+m.w/2-CX,m.y+m.h/2-CY)?z:m),e=io(u,0,1),l=(f,g)=>Math.exp(lerp(Math.log(f),Math.log(g),e)),sx=l(W/q.w,1),sy=l(H/q.h,1),fx=sx===1?0:(sx-1)/(W/q.w-1),fy=sy===1?0:(sy-1)/(H/q.h-1);c.save();c.translate(-q.x*W/q.w*fx,-q.y*H/q.h*fy);c.scale(sx,sy);b.d(tb);const p=cl((u-.55)/.45);if(p<1){c.save();c.beginPath();c.rect(q.x,q.y,q.w,q.h);c.clip();const sv=()=>c.drawImage(TA,q.x,q.y,q.w,q.h);if(p<=0)sv();else{const m=q.y+q.h/2,s=cos(Math.PI*p);c.save();c.beginPath();c.rect(q.x,m,q.w,q.h/2);c.clip();if(s>0)sv();else{c.beginPath();c.rect(q.x,m+q.h/2*-s,q.w,q.h);c.clip();sv()}c.restore();if(s>0){c.save();c.translate(0,m);c.scale(1,s);c.translate(0,-m);c.beginPath();c.rect(q.x,q.y,q.w,q.h/2);c.clip();sv();c.restore()}}c.restore()}c.restore()}}
const END=DUR-.34;
function draw(t){if(t>=END)return pass('F',cl((t-END)/.325),S[S.length-1],t,S[0],t-DUR,0);
  let k=S.length-1;while(k&&S[k].t>t)k--;const s=S[k],u=(t-s.t)/(TD[s.tr]||1);if(!k||u>=1)return s.d(t);pass(s.tr,u,S[k-1],t,s,t,k)}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
