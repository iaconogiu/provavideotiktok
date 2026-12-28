const grid=(nx,ny,x,y,w,h,g,f)=>{const o=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=f(i,j);if(q)o.push(T(x+i*w/nx+g/2,y+j*h/ny+g/2,w/nx-g,h/ny-g,...q))}return o};
// motivi a quarti di cerchio: ruotano di un quarto a ogni battito
const quart=(i,j,col,k)=>{const f=Math.floor(k),u=k-f,r=[0,0,0,0],n=i+j*3+f;r[((n%4)+4)%4]+=.98*(1-u);r[(((n+1)%4)+4)%4]+=.98*u;return[col,...r]};
const COL=[L,N,R,K];
const pat=(nx,ny,k)=>grid(nx,ny,0,0,W,H,0,(i,j)=>quart(i,j,COL[Math.floor(hash(i*7+j*31+nx)*4)],k+((i^j)&1)*2));
const one=(s=240)=>[T(CX-s/2,CY-s/2,s,s,L)];
const cal=(t,nx,ny,x,y,w,h,done,g=14)=>grid(nx,ny,x,y,w,h,g,(i,j)=>{const m=j*nx+i;return m<done?[R]:m<done+1?[L]:[N]});
const stairs=(t,n)=>{const o=[];for(let i=0;i<n;i++){const h=(i+1)*88*sp(t,11.2+i*.035,26);o.push(T(860+i*1060/n,H-h,1060/n,h,i&1?R:N))}return o};
const win=(t,nx,ny,x,y,w,h,lit)=>grid(nx,ny,x,y,w,h,26,(i,j)=>[hash(i*13+j*7+Math.floor((t-PH)/BEAT*2)*lit)<.42?L:P]);
// paesaggio: cinque piani che restano, uno per ogni cosa lasciata dietro
function scape(t,k){const o=[],sc=(t-16.6)*170;const G=(t0,w,y,col,v,s,seed,kind)=>{if(t<t0)return;const X=sc*v,m0=Math.floor(X/w),e=sp(t,t0,15);
    for(let i=0;i<=Math.ceil(W/w)+1;i++){const m=m0+i,x=m*w-X,hh=lerp(.45,1,hash(m*3+seed))*s,yy=y-hh*e+(1-e)*(H-y+40);
      if(kind==='hill'){const q=T(x-2,yy,w+4,Math.max(0,H-yy),col);const r=Math.min(.5*1,.5);q[5]=q[6]=0;o.push(T(x-w*.18,yy,w*1.36,hh*2.2,col,.5,.5,.5,.5));o.push(T(x-2,y+hh*.0+(1-e)*(H-y+40)+(-hh*e+hh*1.1)*.0+0,w+4,H-y+4,col))}
      else if(kind==='house'){o.push(T(x+w*.12,yy,w*.76,H-yy+4,col,0,hash(m+seed)>.5?.98*.5:0,0,0));const wn=w*.13;for(let a=0;a<2;a++)for(let b=0;b<Math.floor(hh/70);b++)if(hash(m*11+a*5+b*3+bi(t))<.6)o.push(T(x+w*(.28+a*.27),yy+44+b*62,wn,30,L))}
      else{o.push(T(x+w*.42,yy+hh*.5,w*.16,H-yy,col));o.push(T(x+w*.15,yy,w*.7,hh*.85,col,.5,.5,.5,.5))}}};
  G(16.72,640,800,P,.25,260,1,'hill');G(17.12,520,900,R,.5,240,5,'hill');G(17.5,300,1010,P,.95,330,9,'house');G(17.86,760,1050,K,1.7,120,13,'hill');G(18.12,430,1040,K,2.1,300,17,'tree');return o}
const TX=(t,a,o={})=>a.flatMap(([s,x,y,w,h,col,q])=>word(s,x,y,w,h,col,t,{...o,...q}));
const X0=80,FW=1760;
// ---------- piani: [istante, sfondo, testo(t), figura(t), passaggio dello sfondo, durata, moto]
const A=[
[0,P,t=>{const u=io(t,.04,.4),q=one(240+260*Math.sin(u*Math.PI))[0];q[9]=u*Math.PI/2;const z=.5*Math.sin(u*Math.PI);q[5]=q[7]=z*1.9;return[q]},()=>[]],
[.52,P,t=>pat(2,1,stp(t,14,BEAT/2)),()=>[],'n',.3],
[1.08,P,t=>pat(4,2,stp(t,14,BEAT/2)),()=>[],'n',.3],
[1.63,P,t=>pat(8,4,stp(t,14,BEAT/2)),()=>[],'n',.3],
[2.18,P,t=>pat(16,9,stp(t,14,BEAT/2)),()=>[],'n',.32],
[2.76,P,t=>grid(16,9,0,0,W,H,0,(i,j)=>[L]).map(q=>{const d=Math.hypot(q[0]+60-CX,q[1]+60-CY),z=14+36*Math.max(0,Math.sin(t*16-d*.011))+46*xi(t,2.9,.4);return disc(q[0]+60,q[1]+60,z,L)}),()=>[],'n',.3],
[3.3,L,t=>TX(t,[['24/7',X0,110,FW,860,K]],{acc:R}),()=>[],'c',.26,'man'],
[3.87,R,t=>TX(t,[['A',X0,90,420,400,N],['CERCARLA',X0,540,FW,450,K]],{cw:1.3}),t=>{const x=lerp(760,1660,sp(t,4.0,9)),y=290;return[disc(x,y,170,K),disc(x,y,105,L),T(x+95,y+120,150,60,K,0,0,0,0,.8)]},'cols',.26],
[4.35,P,t=>TX(t,[['MA NON',X0,90,FW,420,L],['SONO',X0,560,FW,430,N]]),()=>[],'rows',.26,'man'],
[4.87,L,t=>{const o=TX(t,[['FREE',X0,130,FW,820,K]]),e=io(t,5.14,.36);if(e<1)for(let i=0;i<10;i++)o.push(T(60+i*190+(i<5?-1:1)*e*1200,-20,62,H+40,R));return o},()=>[],'c',.24],
[5.51,P,t=>TX(t,[['VORREI',300,200,1320,300,K],['DIRTI',300,540,1320,300,R]]),t=>[T(200,110,1520,830,N,.12,.12,.12,.12),T(330,880,190,160,N,0,0,.98,0)],'cols',.26,'man'],
[6.07,R,t=>TX(t,[['TUTTO',X0-(t>6.34?1:0)*0,90,FW,420,N]]).concat(t>6.36?TX(t,[['PASSA',X0+2100*(1-xo(t,6.36,.24))-2200*xi(t,6.6,.26),560,FW,430,K]]):[]).map(q=>q),()=>[],'d',.24],
[6.61,K,t=>TX(t,[['MA NON',X0,230,FW,620,L]]),()=>[],'cols',.24,'man'],
[6.89,L,t=>{const u=.24*stp(t,16)-.24*stp(6.94,16),y=lerp(70,470,cl(u*1.35));return TX(t,[['TUTTO',X0,y,FW,(1000-y)*.46,P],['PUÒ',X0,y+(1000-y)*.5,FW,(1000-y)*.5,R]])},t=>{const u=.24*stp(t,16)-.24*stp(6.94,16),y=lerp(70,470,cl(u*1.35));return[0,1,2,3].map(i=>T(i*480,-10,480,y-20,K,0,0,0,0))},'rows',.26],
[7.73,P,t=>TX(t,[['E DI',X0,130,760,380,N],['QUEI',X0,570,760,380,L]]),t=>cal(t,5,6,920,100,920,880,Math.floor(cl((t-7.9)/.4)*8)),'d',.26,'man'],
[8.15,P,t=>TX(t,[['GIORNI',X0,90,FW,330,L]]),t=>cal(t,14,5,X0,470,FW,540,Math.floor((t-8.1)*90)),'n',.2],
[8.35,P,t=>TX(t,[['INFINITI',X0,330,FW,420,L]]),t=>{const z=(t*2.2)%1,o=[];for(const s of[-1,1])for(let r=0;r<9;r++){const a=Math.pow(.74,r+1-z),y0=s<0?290*(1-a/.74*.999)*0:0;const hh=74*a,gap=0;let yy=0;for(let q=0;q<r;q++)yy+=74*Math.pow(.74,q+1-z)*1.12;const nx=Math.round(12+r*7);for(let i=0;i<nx;i++)o.push(T(i*W/nx+3,s<0?250-yy-hh+20:800+yy,W/nx-6*a-2,hh,(i*7+r*3+bi(t))%5?N:R))}return o},'n',.22],
[8.75,R,t=>TX(t,[['CE NE',X0,90,FW,420,K],['SONO',X0,560,FW,430,N]]),()=>[],'cols',.26,'man'],
[9.21,N,t=>{const n=1+Math.min(3,Math.floor((t-9.36)/(BEAT/2)+.02)),k=Math.max(1,n),o=[];const e=k===1?1:sp(t,9.36+(k-1)*BEAT/2,24);let y=70;for(let i=0;i<k;i++){const h=940/(k-1+e)*(i===k-1&&k>1?e:1);if(h>30)o.push(...word('ANCORA',X0,y,FW,h-30,[P,R,K,P][i],t));y+=h}return o},()=>[],'rows',.26],
[10.01,P,t=>TX(t,[['E DOVRAI',X0,130,FW,820,N]]),()=>[],'c',.26,'man'],
[10.35,L,t=>TX(t,[['ANCORA',X0,130,FW,820,K]],{acc:R}),()=>[],'cols',.24],
[10.62,K,t=>{const k=[N,R,L],o=[];for(let i=2;i>=0;i--){const e=sp(t,10.8+i*.09,24)*i;o.push(...word('RIPETERTI',X0+e*22,110+e*215,FW-60,420,k[2-i]===L?L:k[2-i],t,{amp:.5}))}return o},()=>[],'rows',.24],
[11.15,P,t=>TX(t,[['CE LA',X0,90,1100,320,N],['FARÒ',X0,450,700,540,L]]),t=>{const o=stairs(t,9),s=1060/9,x=(t-11.32)/(BEAT/4),k=cl(Math.floor(x),0,8),f=cl((x-k)*1.6),kx=k<8?k+io(f,0,1):8,ky=k<8?k+io(f,0,1)+Math.sin(f*Math.PI)*.9:8;if(t>11.3)o.push(T(860+kx*s+18,H-(ky+1)*88-s+36,s-36,s-36,L,0,0,0,0,(k<8?f:0)*Math.PI/2));return o},'d',.26,'man'],
[12.15,R,t=>TX(t,[['PER',X0,90,FW,420,N],['POTER',X0,560,FW,430,K]]),()=>[],'c',.26],
[12.55,L,t=>word('URLARE',X0,130,FW,820,K,t).map(q=>{const g=sp(t,12.68,14),u=q[0]/W,s=lerp(1,.45+.8*u*u+.12*Math.sin(t*60+u*20)*u,g),r=[...q];r[1]=CY+(q[1]-CY)*s;r[3]=q[3]*s;return r}),t=>{const o=[];for(let i=0;i<0;i++);return o},'cols',.24,'man'],
[12.89,P,t=>TX(t,[['AL',X0,130,430,320,L],['MONDO',X0,520,780,430,N]]),()=>[],'d',.26],
[13.22,K,t=>TX(t,[['SONO',X0,90,FW,420,N],['ANCORA',X0,560,FW,430,L]]),()=>[],'rows',.26,'man'],
[13.81,L,t=>TX(t,[['QUI',X0,130,900,820,K]]),()=>[],'c',.26],
[14.41,R,t=>TX(t,[['ALLE',X0,90,FW,420,N],['NUOVE',X0,560,FW,430,K]]),()=>[],'cols',.26,'man'],
[14.89,K,t=>TX(t,[['MILLE',X0,120,820,400,N],['NOTTI',X0,570,820,400,R]]),t=>win(t,6,6,980,60,900,1000,1),'d',.28],
[15.48,K,t=>TX(t,[['IN CUI',X0,370,FW,360,N]]),t=>win(t,12,6,0,0,W,1100,1).filter(q=>q[1]<300||q[1]>740),'n',.24],
[15.69,K,t=>TX(t,[['NON',330,200,1260,250,K],['DORMIRÒ',330,490,1260,390,R]]),t=>grid(12,6,0,0,W,1100,26,(i,j)=>[hash(i*5+j*9+Math.floor((t-PH)/BEAT*2)*3)<.14?K:P]).concat([T(240,120,1440,840,L)]),'n',.28],
[16.61,N,t=>TX(t,[['LASCERÒ',X0,70,FW,420,K]]),t=>[],'r',.28,'man'],
[17.02,N,t=>TX(t,[['QUALCOSA',X0,90,FW,370,R]]),t=>[],'n',.24],
[17.42,N,t=>TX(t,[['DIETRO',X0,90,FW,370,K]]),t=>[],'n',.24,'man'],
[17.75,L,t=>TX(t,[['FARÀ',X0+300,60,FW-600,430,K]]),t=>[],'sun',.4],
[18.02,L,t=>TX(t,[['DA',X0,70,470,300,K],['PAESAGGIO',X0+540,70,FW-540,300,P]]),t=>[],'n',.24],
[18.92,P,t=>TX(t,[['22',170,350,400,380,L],['SIMBA',650,350,1100,380,N]]),()=>[],'sq',.3],
[19.6,P,t=>one(),()=>[],'n',.34]];
const LAND=[16.61,18.92];
function bgw(a,b,m,t,t0,d){const p=xo(t,t0,d),e=io(t,t0,d);c.fillStyle=a;c.fillRect(0,0,W,H);if(p<=0)return;c.fillStyle=b;
  if(m==='n'||p>=1){c.fillRect(0,0,W,H);return}
  if(m==='c')c.fillRect(CX-CX*p,CY-CY*p,W*p,H*p);
  else if(m==='cols')for(let i=0;i<8;i++){const q=io(t,t0+i*d*.05,d*.65);c.fillRect(i*240,i&1?H-H*q:0,240.7,H*q)}
  else if(m==='rows')for(let i=0;i<6;i++){const q=io(t,t0+i*d*.06,d*.65);c.fillRect(i&1?W-W*q:0,i*180,W*q,180.7)}
  else if(m==='d')c.fillRect(0,0,W,H*e);else if(m==='r')c.fillRect(W-W*e,0,W*e,H);
  else if(m==='sun'){c.beginPath();c.arc(CX,760,1300*Math.pow(p,1.5),0,7);c.fill()}
  else if(m==='sq'){c.fillRect(0,0,W,H*.5*e+1);c.fillRect(0,H-H*.5*e,W,H*.5*e+1)}}
// 3D: il muro di tessere si arrotola in un mondo
function globe(t){const e=io(t,12.89,.26),x=1430,y=540,rr=415*(1+.05*pulse(t)),ry=(t-12.9)*2.6,Q=[],nu=20,nv=11,k=1-io(t,13.3,.18);if(e<=0||k<=0)return;
  const pt=(u,v)=>{const a=(u-.5)*TAU+ry*e,b=(v-.5)*Math.PI*.98,X=Math.sin(a)*Math.cos(b),Y=Math.sin(b),Z=Math.cos(a)*Math.cos(b),y2=Y*.94+Z*.34*1,z2=Z*.94-Y*.34,p=1/(1.0-.18*z2*e);return[lerp((u-.5)*2600,X*rr*p,e),lerp((v-.5)*1300,(Y*.94-Z*.34)*rr*p,e),Z*.94+Y*.34]};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const g=.09,a=pt((i+g)/nu,(j+g)/nv),b=pt((i+1-g)/nu,(j+g)/nv),d=pt((i+1-g)/nu,(j+1-g)/nv),f=pt((i+g)/nu,(j+1-g)/nv);const z=(a[2]+b[2]+d[2]+f[2])/4;Q.push([z,[a,b,d,f],hash(i*17+j*5)<.36?L:hash(i*3+j*23)<.25?R:K])}
  Q.sort((a,b)=>a[0]-b[0]);for(const[z,p,col]of Q){if(e>.6&&z<0)continue;c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](x+q[0]*k,y+q[1]*k));c.closePath();c.fillStyle=col;c.fill()}}
// 3D: pavimento di tessere e segnaposto
function qui(t){const e=xo(t,13.86,.34),out=io(t,14.44,.2);if(e<=0||out>=1)return;const x=1440,y=640,ry=.5+.5*(t-13.86),cam=(X,Y,Z)=>{const a=X*Math.cos(ry)-Z*Math.sin(ry),b=X*Math.sin(ry)+Z*Math.cos(ry),s=1500/(1500+b*.8-Y*.3);return[x+a*s,y+(b*.52-Y*.86)*s+900*out]};
  const n=7,s=105,q=(p,col)=>{c.beginPath();p.forEach((v,i)=>c[i?'lineTo':'moveTo'](...cam(...v)));c.closePath();c.fillStyle=col;c.fill()},C=[];
  const hit=t-14.0;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const X=(i-3)*s,Z=(j-3)*s,d=Math.hypot(i-3,j-3),r=hit-d*.05,h=(1-xo(t,13.86+d*.03,.25))*-900+(r>0?70*Math.sin(Math.min(Math.PI*2,r*18))*Math.exp(-r*5):0);C.push([X*Math.sin(ry)+Z*Math.cos(ry),X,Z,h,d])}
  C.sort((a,b)=>b[0]-a[0]<0?1:-1);C.sort((a,b)=>a[0]-b[0]);
  for(const[,X,Z,h,d]of C){const g=s*.46,D=70;q([[X-g,h,Z+g],[X+g,h,Z+g],[X+g,h-D,Z+g],[X-g,h-D,Z+g]],K);q([[X+g,h,Z-g],[X+g,h,Z+g],[X+g,h-D,Z+g],[X+g,h-D,Z-g]],K);q([[X-g,h,Z-g],[X+g,h,Z-g],[X+g,h,Z+g],[X-g,h,Z+g]],d<.5?N:(Math.round(X/s+Z/s)&1)?P:R)}
  const[px,py]=cam(0,0,0),fy=-1100*(1-io(t,13.8,.22)),z=230,sq=1-.18*Math.exp(-Math.max(0,hit)*9)*(hit>0);c.save();c.translate(px,py+fy);c.scale(2-sq,sq);tile(T(-z/2,-z*1.207-z/2+z*.5-z*.0,z,z,R===L?K:R,.5,.5,0,.5,Math.PI/4));tile(disc(0,-z*.72,z*.2,N));c.restore()}
function draw(t){
  let k=A.length-1;while(k&&A[k][0]>t)k--;const b=A[k],a=A[k-1]||b,D=(b[5]||.3)*(b[0]>3.4&&b[0]<18.8?.7:1),u=k?cl((t-b[0])/D):1;c.globalAlpha=1;
  bgw(a[1],b[1],b[4]||'n',t,b[0],D);
  if(t>=LAND[0]&&t<LAND[1]+.3){const q=io(t,LAND[1],.26);c.save();c.translate(0,q*900);if(t>17.7){const e=sp(t,17.84,14);tile(disc(1500,lerp(1300,590,e),220+16*pulse(t),R))}scape(t).forEach(tile);c.restore();}
  if(t>12.88&&t<13.5)globe(t);if(t>13.8&&t<14.7)qui(t);
  if(u>=1){b[3](t).forEach(tile);b[2](t).forEach(tile);return}
  const f=(g)=>flow(a[g](t),b[g](t),t,b[0],D,b[6]);f(3);f(2)}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  if(!oc){oc=document.createElement('canvas');oc.width=W;oc.height=H}
  const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
