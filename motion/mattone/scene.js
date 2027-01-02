// Un muro infinito: ogni parola e' un mattone. Le righe nuove entrano dal basso e sollevano tutto il resto.
const GAP=12,PAD=.17,VH=1.34;
// stile frase: [mattone, testo, mattone acceso, testo acceso, secondo acceso, testo]
const Q=[[B,N,N,K,T,K],[N,K,A,N,B,N],[T,K,B,N,N,K],[A,N,N,K,T,K],[N,K,B,N,A,N],[T,K,A,N,N,K],[B,N,N,K,T,K],[N,K,B,N,A,N]];
const PS=[0,.84,2.3,4.42,6.72,7.7,9.15,9.96,1e9]; // inizio delle frasi
const ROW=[];
const lay=(ws,PAD)=>{const n=ws.map(s=>nat(s,1)),lh=(W-GAP*ws.length)/(n.reduce((a,b)=>a+b)+2*PAD*ws.length);let x=GAP/2;return{lh,h:lh*VH+GAP,b:n.map(v=>{const w=v*lh+2*PAD*lh,r={x,w};x+=w+GAP;return r})}};
// r(frase, modo, 'PAROLA@t ...', {al: testo dopo lo scatto, per mattone: [testo,t]})
function r(p,m,txt,al,o={}){const b=txt.split(' ').map((w,i)=>{const[s,t]=w.split('@');return{s,t:+t,al:al&&al[i]}});const P=o.w?.085:PAD,L1=lay(b.map(q=>q.s),P),L2=al?lay(b.map(q=>q.al?q.al[0]:q.s),P):L1,tv=al?Math.min(...b.filter(q=>q.al).map(q=>q.al[1]))+.03:1e9;ROW.push({p,m,b,L1,L2,tv,t0:b[0].t-.1,...o})}
const sp1=(w,t,d)=>[...w].map((ch,i)=>ch+'@'+(t+i*d).toFixed(3)).join(' ');
r(0,'U','DA@0 DOVE@.2');
r(0,'U','VENGO@.42 IO@.7');
r(1,'L','IL@.84 TALENTO@.98');
r(1,'U','NON@1.28 LO@1.42');
r(1,'U',sp1('RICONOSCONO',1.58,.045),null,{w:1});
r(2,'U','MI@2.3 CHIAMAVANO@2.46',[['MI',3.27],['STANNO',3.4]]);
r(2,'R','CHIAMANDO@3.66',null,{hot:1});
r(2,'Z','CAPRA@2.98',[['GOAT',4.1]]);
r(3,'U','CI@4.42 CHIAMAVANO@4.7',[['LI',5.68],['STO',5.78]]);
r(3,'L','METTENDO@5.92 A@6.26');
r(3,'U',sp1('PECORE',5.2,.03),[,,,,,['A',6.5]],{w:1});
r(4,'R','SENZA@6.8 CAMBIARE@7.08');
r(4,'Z','IDEA@7.44');
r(5,'L','SEMBRA@7.7 CHE@7.98');
r(5,'U','HO@8.08 LA@8.17 TESTA@8.28');
r(5,'Z','IN@8.58 KEVLAR@8.74');
r(6,'U','BRICK@9.17 SU@9.5');
r(6,'Z','BRICK@9.68');
r(7,'U','SIAMO@9.98 PARTITI@10.24');
r(7,'L','DA@10.68 TERRA@10.88');
const NR=ROW.length;
// eventi di una riga: quando l'ultima parola ancora accesa lascia il posto alla successiva
const EV=[];ROW.forEach((q,i)=>{if(q.w)EV.push([q.b[0].t,i,-1]);q.b.forEach((b,j)=>{if(!q.w)EV.push([b.t,i,j]);if(b.al)EV.push([b.al[1],i,j])})});EV.sort((a,b)=>a[0]-b[0]);
const active=(t)=>{let k=-1;while(k+1<EV.length&&EV[k+1][0]-.13<=t)k++;return k<0?null:EV[k]};
const lid=t=>{return t>=11.02&&t<DUR};
const mix=(a,b,u)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return`rgb(${x.map((v,i)=>Math.round(lerp(v,y[i],u)))})`};
const DB='#322C28',DT='#8C7F72';
// colore: frase viva = piena; frasi vecchie = spente; nel finale tutto il muro si riaccende dal basso
function look(q,i,j,tl,t,depth){const s=Q[q.p],a=tl<11.62?active(tl):null;let bg=s[0],fg=s[1];
  if(a&&a[1]===i&&(a[2]===j||a[2]<0)){const k=Math.max(0,Math.floor((tl-PH)/BEAT)-Math.floor((a[0]-PH+.12)/BEAT));return k&1?[s[4],s[5]]:[s[2],s[3]]}
  // spento quando parte la frase dopo, riacceso nell'onda finale; le righe del giro prima si spengono a .84
  const off=tl<DUR?PS[q.p+1]-.06:DUR+.78,on=(t>6?t:t+DUR);let d=xo(tl,off+Math.min(.12,depth*.00006),.2);
  const wave=t>6?xo(t,11.06+depth*.000075,.14):0;d*=1-wave;if(tl>=DUR&&t<.78)d=0;
  return d<=0?[bg,fg]:[mix(bg,DB,d),mix(fg,DT,d)]}
function brick(x,y,w,h,s,lh,bg,fg){const e=Math.min(12,h*.035);rr(x,y,w,h,9,bg);c.globalAlpha*=.2;c.fillStyle=F;c.beginPath();c.roundRect(x,y+h-e,w,e,[0,0,9,9]);c.fill();c.globalAlpha=1;
  let p=x+(w-nat(s,1)*lh)/2;const by=y+(h-e)/2+lh/2;c.fillStyle=fg;c.beginPath();for(const ch of s){const g=GL[ch];for(const k of g.c[1]){for(let n=0;n<k.length;n+=2)n?c.lineTo(p+k[n]*lh,by+k[n+1]*lh):c.moveTo(p+k[0]*lh,by+k[1]*lh);c.closePath()}p+=g.a[1]*lh+TR*lh}c.fill()}
const rowL=(q,tl)=>{const u=io(tl,q.tv-.12,.2);return u<=0?q.L1:u>=1?q.L2:{lh:lerp(q.L1.lh,q.L2.lh,u),h:lerp(q.L1.h,q.L2.h,u),b:q.L1.b.map((b,i)=>({x:lerp(b.x,q.L2.b[i].x,u),w:lerp(b.w,q.L2.b[i].w,u)}))}};
const live=(q,tl,L)=>{const e=q.b.map((b,j)=>j?xo(tl,b.t-.1,q.w?.13:.18):1),tot=L.b.reduce((a,b,j)=>a+(b.w+GAP)*e[j],0),f=W/tot;let x=0;return{lh:L.lh,h:L.h,b:L.b.map((b,j)=>{const w=(b.w+GAP)*e[j]*f,r={x:x+GAP/2,w:w-GAP};x+=w;return r})}};
const rowE=(q,tl)=>xo(tl,q.t0-.02,.17);
// altezza del bordo alto di ogni riga viva sopra il terreno
function wall(t,top){const out=[];let y=0;for(let n=1;n>-6&&y<top;n--)for(let i=NR-1;i>=0&&y<top;i--){const q=ROW[i],tl=t-n*DUR;if(tl<q.t0-.02)continue;const L=live(q,tl,rowL(q,tl)),e=rowE(q,tl);y+=L.h*e;out.push({q,i,n,tl,L,y,e,bot:!out.length})}return out}
const find=(ws,i,n=0)=>ws.find(k=>k.i===i&&k.n===n);
// ---------- camera: larghezza inquadrata, centro x, base
function cam(t){const ws=wall(t,2600);let w=W,x=CX,b=0,a=0;
  const on=(i,j,t0,t1,f,d=.2)=>{const e=io(t,t0,d)*(1-io(t,t1,.2));if(e<=0)return;const k=find(ws,i);if(!k)return;const q=k.L.b[j],ww=Math.max(q.w*f,0);w=lerp(w,ww,e);x=lerp(x,q.x+q.w/2,e);const vh=ww*H/W;b=lerp(b,Math.max(0,k.y-k.L.h/2-vh/2),e)};
  on(15,1,8.66,9.06,1.03,.16);        // KEVLAR
  on(19,1,10.82,11.08,1.03,.16);      // TERRA
  // la camera non sta mai ferma: avanza piano dentro ogni frase
  let k=0;while(PS[k+1]<=t)k++;if(t<11){const u=(t-PS[k])/(Math.min(PS[k+1],11)-PS[k]),z=1-.035*Math.min(1,u)*(1-io(t,PS[k+1]-.1,.1));w*=z}
  // METTENDO: il muro si inclina
  const g=io(t,5.84,.18)*(1-io(t,6.62,.2));a=-.055*g;w*=1+.09*g;
  // finale: tutto il muro, poi giu' a terra
  const o=io(t,11.06,.46)*(1-io(t,11.56,.44));w=Math.exp(lerp(Math.log(w),Math.log(5600),o));x=lerp(x,CX,o);
  return{w,x,b,a}}
const flash=(t,t0)=>{const u=(t-t0+.05)/.16;if(u>0&&u<1){c.globalAlpha=u<.3?1:1-(u-.3)/.7;fill(N);c.globalAlpha=1}};
function draw(t){fill(F);const C=cam(t),z=W/C.w,vh=H/z,ws=wall(t,C.b+vh*1.15+400),cols=Math.ceil((C.w/2+Math.abs(C.x-CX))/W+.02);
  c.save();c.translate(CX,CY);c.rotate(C.a);c.scale(z,z);c.translate(-C.x,C.b+vh/2); // y=0 e' il terreno, su = negativo
  const nc=Math.max(C.a?1:0,Math.ceil((C.w-W)/2/W-.001));const late=[];
  for(const k of ws){const{q,i,tl,L}=k,y=-k.y+GAP/2,h=L.h-GAP;if(k.y-L.h>C.b+vh*1.2)continue;
    const hh=k.bot?h:Math.max(0,L.h*k.e-GAP),m=q.m,dx=m==='L'?-(1-k.e)*W:m==='R'?(1-k.e)*W:0;if(hh<2)continue;
    for(let col=-nc;col<=nc;col++)q.b.forEach((b,j)=>{const s=L.b[j];if(s.w<3)return;const X=s.x+col*W,[bg,fg]=look(q,i,j,tl,t,k.y);
      const f=sc=>()=>{let wd=b.s,sy=1;if(b.al){const u=io(tl,q.tv-.13,.22);sy=Math.abs(cos(Math.PI*u));if(u>=.5)wd=b.al[0]}
        const lh=b.al&&sy<1?Math.min(L.lh,(s.w-.1*L.lh)/nat(wd,1)):L.lh;
        c.save();c.translate(X+s.w/2+dx,y+hh/2);c.scale(sc,sc*Math.max(.002,sy));if(s.w<nat(wd,1)*lh||hh<h){c.beginPath();c.rect(-s.w/2,-hh/2,s.w,hh);c.clip()}brick(-s.w/2,-hh/2,s.w,hh,wd,lh,bg,fg);c.restore()};
      if(m==='Z'&&!col&&k.e<1)late.push(f(lerp(1.7,1,k.e)));else f(1)()})}
  // il terreno copre cio' che deve ancora uscire
  c.fillStyle=DB;c.fillRect(-4*W,GAP/2,9*W,2*H);late.forEach(f=>f());c.restore();
  flash(t,4.1);flash(t,8.74);flash(t,10.88)}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
