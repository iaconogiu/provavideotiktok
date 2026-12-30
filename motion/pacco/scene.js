// carta regalo: fondo con disegno tono su tono che scorre (multipli interi: il giro si chiude)
const T2={[V]:V2,[R]:R2,[I]:I2};
function paper(col,m,t){fill(col);const g=T2[col],o=t/DUR;if(m===0){const s=((o*12)%1)*240;for(let i=-9;i<11;i++)poly([[i*240+s,-60],[i*240+120+s,-60],[i*240-600+120+s,1140],[i*240-600+s,1140]],g)}
  else if(m===1){const s=((o*14)%1)*200;for(let j=-1;j<7;j++)for(let i=-1;i<11;i++)disc(i*200+(j&1)*100,j*200+s,34,g)}
  else if(m===2){const s=((o*10)%1)*260;for(let j=-1;j<6;j++)for(let i=-1;i<9;i++)star(i*260+(j&1)*130+s,j*220+90,48,.2,g)}
  else{const s=((o*16)%1)*160;for(let j=-1;j<9;j++){const p=[];for(let i=-1;i<26;i++)p.push([i*80,j*160+s+(i&1?46:0)]);line(p,26,g,'butt')}}}
const hop=t=>Math.exp(-bp(t)*5),up=(t,k=60)=>Math.abs(sin(cl(bp(t)*1.6)*Math.PI))*k;
const HX=1430,HY=630,HS=215,HA=.62;
const plate=(x,y,s=1)=>{c.beginPath();c.ellipse(x,y,120*s,26*s,0,0,7);c.fillStyle=N;c.fill();c.lineWidth=7;c.strokeStyle=K;c.stroke()};
const man=(x,y,s,col,o={})=>at(x,y,s,0,()=>{rr(-100,-20,200,330,80,col);rr(-90,200,76,240,24,o.leg??K);rr(14,200,76,240,24,o.leg??K);rr(-110,410,104,44,20,N);rr(8,410,104,44,20,N);disc(0,-110,92,o.skin??N);disc(-30,-116,11,K);disc(34,-116,11,K);if(o.mouth!==0)arc(2,-88,30,.3,Math.PI-.3,9,K);if(o.hat)hat(0,-168,.72,-.12,o.hat,N)});
const S=[
// 1 il pacco del videogioco: barra della difficoltà che sale fino in fondo
{t:0,bg:V,m:0,d:t=>{const y=HY-up(t,46)*(t>.12?1:0),an=io(t,1.3,.16)*(t<20?1:0);box(HX,y,HS,HA+.0,{});
  for(let i=0;i<5;i++){const k=xo(t,.3+i*.23,.16);rr(1120+i*128,120,108,64,12,K);if(k>0)rr(1120+i*128+8,128+48*(1-k),92,48*k,6,i>2?R:N)}
  B(t,90,90,900,900,[[['PERCHÉ LA VITA',.10,N,'flap'],['È IN MODALITÀ',.78,I,'cut'],['TOSTA',1.42,N,'stretch']]])}},
// 2 il gioco si blocca: il joypad resta nel ghiaccio
{t:1.62,bg:R,m:1,tr:'L',d:t=>{const f=t>2.2,tt=f?2.2:t,z=xo(t,2.2,.12),a=.12*sin(tt*16);if(z>0){const g=lerp(1.5,1,z);at(1440,540,g,0,()=>{poly([[-420,-330],[-180,-400],[230,-370],[430,-260],[410,250],[250,380],[-210,360],[-440,230]],I);poly([[-420,-330],[-180,-400],[-290,60],[-440,230]],N);poly([[230,-370],[430,-260],[410,250],[300,-20]],I2)})}
  at(1440,560,1,a,()=>{c.beginPath();c.moveTo(-230,-150);c.lineTo(230,-150);c.bezierCurveTo(350,-140,400,150,340,190);c.bezierCurveTo(270,220,210,70,150,70);c.lineTo(-150,70);c.bezierCurveTo(-210,70,-270,220,-340,190);c.bezierCurveTo(-400,150,-350,-140,-230,-150);c.fillStyle=K;c.fill();rr(-250,-74,130,42,8,N);rr(-206,-118,42,130,8,N);for(let i=0;i<4;i++)disc(185+52*cos(i*TAU/4),-53+52*sin(i*TAU/4),24,!f&&((Math.floor(tt*12)+i)&3)===0?N:R);rr(-50,-70,40,20,10,I);rr(15,-70,40,20,10,I);rr(-3,-240,8,100,4,K)});
  if(z>0){line([[1130,360],[1220,240]],16,N);line([[1160,410],[1310,220]],16,N)}
  B(t,90,130,900,820,[[['E STO GIOCO',1.74,N,'swing'],['SI BLOCCA',2.17,K,'cut']]])}},
// 3 il livello: gradini di pacchi, il personaggio salta e cade
{t:2.5,bg:I,m:2,tr:'U',d:t=>{for(let i=0;i<4;i++){const h=150+i*150,k=xo(t,2.5+i*.07,.2);rr(1070+i*200,1090-h*k,190,h+20,8,i&1?R:V);rr(1070+i*200+78,1090-h*k,34,h+20,0,N)}for(let i=0;i<3;i++)poly([[1682+i*62,490],[1713+i*62,400],[1744+i*62,490]],K);
  const u=cl((t-2.72)/.95)*4,i=Math.min(3,Math.floor(u)),f=u-i;let x=1165+i*200+(i<3?f*200:0),y=1090-150-i*150-(i<3?f*150+180*sin(f*Math.PI):0),a=0;if(i===3){x=1765-f*40;y=400+70-150*sin(f*Math.PI)}at(x,y-45,.62*(1),a,()=>{rr(-70,-120,140,180,46,K);disc(-24,-60,16,N);disc(30,-60,16,N);hat(0,-112,.62,-.1)});
  B(t,90,130,900,820,[[['A UN LIVELLO',2.64,V,'stack'],['DEL C*ZZO',3.02,R,'stretch']]])}},
// 4 albero di Natale, un piano per parola
{t:3.68,bg:R,m:3,tr:'door',d:t=>{rr(1395,850,90,140,8,K);for(const[i,w,y,h,a]of[[0,420,860,330,3.86],[1,340,650,300,4.14],[2,250,450,270,4.42]]){const k=sp(t,a-.06,18);if(k>0){const q=(i&1?-1:1)*10*hop(t);poly([[HX+10-w*k+q,y],[HX+10+w*k+q,y],[HX+10,y-h*k-60]],i&1?V2:V);for(let j=0;j<4-i;j++)disc(HX+10+q+(j-(3-i)/2)*170*k,y-44*k,24*k,(j+i+bi(t*2))&1?N:I)}}const k=xo(t,4.42,.2);star(HX+10,130,100*k,.4*(1-k)+.12*sin(t*6),N);
  B(t,90,130,860,820,[[['BUON NATALE',3.88,N,'flap'],['A TE',4.42,K,'stretch']]])}},
// 5 due soci
{t:4.5,bg:V,m:1,tr:'R',d:t=>{const k=xo(t,5.3,.22),b=8*hop(t);man(lerp(1130,1265,k),470-b,1.08,R,{hat:R});man(lerp(1790,1625,k),470-b,1.08,I,{hat:R});const p=xo(t,5.34,.16);line([[lerp(1200,1330,k),570],[lerp(1300,1445,k),500]],58,R);line([[lerp(1720,1560,k),570],[lerp(1610,1449,k),500]],58,I);disc(lerp(1300,1400,k),500,44,N);disc(lerp(1610,1494,k),500,44,N);
  B(t,90,130,900,820,[[['CHE IL TUO',4.62,N,'cut'],['NATALE',4.96,I,'stack'],['È IL TUO SOCIO',5.26,N,'flap']]])}},
// 6 scatola vuota, resta solo un cuore
{t:5.64,bg:I,m:0,tr:'D',d:t=>{const L=xo(t,5.9,.3),k=sp(t,6.62,14);box(HX,760,205,HA+.12,{col:R,lid:Math.max(.001,L),la:.5,ly:2.0,inn:()=>{if(k>0)heart(HX,lerp(760,470,k),1.25+.12*hop(t),V)}});
  B(t,90,90,900,900,[[["E NULL'ALTRO",5.8,V,'swing'],['RICORDA',6.18,K,'cut'],['È GIÀ TANTO',6.62,R,'stretch']]])}},
// 7 si sparecchia: i piatti scivolano via
{t:7.28,bg:V,m:3,tr:'rip',d:t=>{const s=io(t,8.42,.45);rr(330,730,1260,50,12,N);rr(420,770,56,340,8,N);rr(1444,770,56,340,8,N);for(let i=0;i<7;i++){const a=7.95+i*.075,k=xo(t,a,.2);const x=lerp(480+i*160,1180,k),y=lerp(712,706-i*30,k);if(k<1||true)plate(x+s*1500,y+20*0)}for(let i=0;i<3;i++){const X=560+i*400,k=xo(t,8.5+i*.05,.2);if(k<1&&i<2){rr(X-34,590-900*k,68,110,16,I);rr(X-6,700-900*k-10,12,20,0,I)}}
  B(t,90,60,1740,t<7.7?430:430,[[['CHI STAVA',7.38,N,'flap']],[['SPARECCHIANDO',7.84,N,'cut'],['UNA SALA',8.46,I,'stack']]])}},
// 8 il minimarket
{t:8.7,bg:R,m:2,tr:'L',d:t=>{const o=xo(t,9.86,.3);rr(1040,250,800,850,8,K);rr(1040,150,800,110,8,N);for(let i=0;i<7;i++)rr(1070+i*110,176,86,58,8,(i+bi(t*2))&1?V:R);rr(1090,430,430,520,6,I);for(let j=0;j<3;j++){for(let i=0;i<6;i++){const h=70+((i*37+j*53)%40),q=((i+j+bi(t*2))%3===0)?-8:0;rr(1112+i*68,560+j*165-h+q,46,h,10,[V,R,N][(i+j)%3]);rr(1126+i*68,560+j*165-h-16+q,18,20,4,K)}rr(1090,560+j*165,430,14,0,K)}rr(1560,430,220,670,6,N);disc(1590,770,14,R);rr(1590,470,160,190,6,I);if(o<1){rr(1070,420,740,690*(1-o),0,V);for(let i=0;i<14;i++)if(i*50<680*(1-o))rr(1070,420+i*50,740,8,0,V2)}
  for(let i=0;i<8;i++){const X=1020+i*105;c.beginPath();c.moveTo(X,300);c.lineTo(X+105,300);c.lineTo(X+105,390);c.arc(X+52.5,390,52.5,0,Math.PI);c.closePath();c.fillStyle=i&1?N:R;c.fill()}c.lineWidth=6;
  B(t,90,130,900,820,[[['IL CENONE',8.82,N,'stretch'],['LO PASSAVA',9.32,K,'flap']],[['DAL',9.94,N,'stack'],['BANGLADINO',10.07,K,'cut']]])}},
// 9 bilancia che si mette in pari
{t:10.94,bg:I,m:1,tr:'U',d:t=>{const a=.17*(1-io(t,11.94,.3))*cos((t-11)*3.2),X=960,Y=610;poly([[X-36,1100],[X+36,1100],[X+14,Y],[X-14,Y]],K);rr(X-190,1010,380,100,20,K);for(const g of[-1,1]){const x=X+g*560*cos(a),y=Y+g*560*sin(a);line([[x,y],[x-150,y+230]],10,K);line([[x,y],[x+150,y+230]],10,K);c.beginPath();c.arc(x,y+230,175,0,Math.PI);c.fillStyle=V;c.fill();if(g<0)heart(x,y+140,1.0,R);else heart(x,y+140,1.0,N)}line([[X-560*cos(a),Y-560*sin(a)],[X+560*cos(a),Y+560*sin(a)]],34,K);disc(X,Y,44,R);
  B(t,90,60,1740,430,[[['DOLORE',11.11,R,'swing'],['DIVENTA',11.55,V,'cut']],[['UGUAGLIANZA',11.98,V,'stretch']]])}},
// 10 lampione: la luce diventa aureola
{t:12.4,bg:V,m:2,tr:'door',d:t=>{const h=io(t,13.5,.25);rr(1020,1000,900,100,0,K);for(let i=0;i<4;i++)rr(1050+i*230-((t*200)%230),1036,130,20,8,N);line([[1790,1010],[1790,170],[1740,110],[1560,110]],34,K);poly([[1470,150],[1650,150],[1610,90],[1510,90]],K);if(t>12.6)poly([[1475,150],[1645,150],[1840,1000],[1160,1000]],I);if(h<1)rr(1490,150,140,20,10,N);
  at(1470,640,1.0,0,()=>{rr(-125,-60,250,300,90,R);rr(-105,200,86,170,24,K);rr(19,200,86,170,24,K);c.beginPath();c.arc(0,-130,130,Math.PI*.86,Math.PI*2.14);c.closePath();c.fillStyle=R;c.fill();disc(0,-120,84,K);disc(-28,-124,12,N);disc(28,-124,12,N);line([[-60,40],[0,-10]],50,R);line([[60,40],[0,-10]],50,R);rr(-26,-60+20,24,90,12,N);rr(2,-60+20,24,90,12,N)});
  if(h>0){c.beginPath();c.ellipse(1470,lerp(160,340,h)-14*hop(t),130*h,34*h,0,0,7);c.lineWidth=24;c.strokeStyle=N;c.stroke()}
  B(t,90,130,900,820,[[['PER QUESTO',12.52,N,'flap'],['LA STRADA',12.88,I,'stack']],[['FA DA',13.4,N,'cut'],['CATECHISMO',13.74,I,'stretch']]])}},
// 11 il fiocco si chiude
{t:14.68,bg:R,m:3,tr:'R',d:t=>{const k=sp(t,15.9,16),y=xo(t,14.8,.35);box(HX,HY+60,HS*1.08,HA-1.5*(1-xo(t,14.9,1.1)),{col:V,rib:N,bow:k*1.35,br:.08*sin(t*7),lid:0});
  B(t,90,130,900,820,[[['SPERO DI',14.82,N,'swing'],['POTERTI',15.36,K,'stretch'],['REGALARE',15.9,N,'flap']]])}},
// 12 dal pacco escono: luna, sorriso, vestito
{t:16.3,bg:I,m:2,tr:'flip',d:t=>{const L=xo(t,16.4,.25),ph=t<16.94?0:t<17.38?1:2,a=[16.46,16.96,17.4][ph],k=sp(t,a,18),x=HX,y=lerp(800,400,k);box(HX,800,195,HA,{col:R,lid:L,la:-.8,ly:3.6,nolid:L>.99,bow:1,inn:()=>{at(x,y,Math.max(.001,k)*1.15,.05*sin(t*8),()=>{
   if(ph===0){disc(0,0,190,V);disc(75,-55,150,I);star(110,-20,60,t,V)}
   else if(ph===1){disc(0,0,190,V);disc(-65,-40,24,N);disc(65,-40,24,N);arc(0,10,105,.15,Math.PI-.15,26,N)}
   else{line([[0,-190],[0,-150]],14,K);arc(0,-205,20,Math.PI*.9,Math.PI*2.3,14,K);poly([[-70,-150],[70,-150],[210,-60],[160,60],[110,20],[110,230],[-110,230],[-110,20],[-160,60],[-210,-60]],V);poly([[-60,-150],[60,-150],[0,-40]],N);line([[0,-40],[0,230]],8,N,'butt');for(let i=0;i<3;i++)disc(24,30+i*64,10,N);poly([[-14,-120],[14,-120],[20,-30],[0,0],[-20,-30]],R)}})}});
  B(t,90,130,900,820,[[['I SOGNI',16.42,V,'stack'],['UN GIORNO',16.72,R,'flap']],[['UN',16.92,V,'flap'],['SORRISO',17.06,R,'stretch']],[['ED UN NUOVO',17.4,V,'cut'],['VESTITO',17.82,K,'stretch']]])}},
// 13 domino di pacchi
{t:18.32,bg:V,m:0,tr:'L',d:t=>{rr(-20,960,1960,160,0,K);const n=9;for(let i=n-1;i>=0;i--){const a=19.66+i*.09,u=cl((t-a)/.24),lim=i===n-1?1.5:1.16,ang=lim*u*u+(t<19.6?.03*sin(t*9+i):0)*(i===0?3:1);at(230+i*180+45,960,1,ang,()=>{rr(-90,-360,90,360,6,i&1?R:I);rr(-90,-200,90,34,0,N);rr(-62,-360,30,360,0,N)})}
  B(t,90,60,1740,430,[[['PER CHI SPERA',18.44,N,'flap'],['NON ACCADA',19.12,I,'stack']],[['MA SA CHE',19.64,N,'swing'],['ACCADRÀ',20.15,R===0?R:I,'stretch']]])}},
// 14 il podio
{t:20.44,bg:R,m:1,tr:'D',d:t=>{const H3=[[1060,300,20.74],[1320,520,20.9],[1580,210,21.04]];H3.forEach(([x,h,a],i)=>{const k=xo(t,a-.06,.25);rr(x,1100-h*k,250,h+20,8,i===1?V:K);if(i===1){const q=1100-h*k;type(word('1',1375,q+60,140,220,{mx:1}),N,t)}});const k=xo(t,20.84,.25),y=1100-520*k-300,j=t>21.26?70*Math.abs(sin((t-21.26)*8))*Math.exp(-(t-21.26)*2):0;at(1445,y+30-j,.66,0,()=>{line([[-80,20],[-190,t>21.2?-170:130]],54,I);line([[80,20],[190,t>21.2?-170:130]],54,I)});man(1445,y+30-j,.62,I,{hat:V});
  B(t,90,130,900,820,[[['SI PREPARA',20.55,N,'cut'],['PER PRIMO',21.06,K,'stretch']]])}},
// 15 palla di neve con la città
{t:21.72,bg:V,m:2,tr:'rip',d:t=>{const a=.1*sin(t*9)*Math.exp(-(t-21.8)*1.5);rot(1440,900,a,()=>{disc(1440,520,370,I);c.save();c.beginPath();c.arc(1440,520,370,0,7);c.clip();const hs=[210,330,260,400,240,310];hs.forEach((h,i)=>{rr(1090+i*118,790-h,112,h+120,0,[V,R,K][i%3]);for(let j=0;j*70<h-60;j++)for(const g of[18,64])rr(1090+i*118+g,820-h+j*70,30,36,4,(i+j+(g>20)+bi(t*2))%3?N:I)});c.beginPath();c.ellipse(1440,900,420,150,0,0,7);c.fillStyle=N;c.fill();c.restore();arc(1440,520,310,Math.PI*1.08,Math.PI*1.32,22,N);poly([[1190,820],[1690,820],[1760,1010],[1120,1010]],R);rr(1100,980,680,60,16,N)});
  B(t,90,130,900,820,[[['BUON NATALE',21.86,N,'stack'],['DA DOVE',22.36,I,'cut']]])}},
// 16 Babbo Natale scappa dal camino
{t:22.6,bg:I,m:3,tr:'U',d:t=>{const e=t>23.98,k=e?sp(t,24.0,7):0,cx=1500,p=sp(t,22.92,12);disc(1240,210,110,N);const y=e?lerp(620,-420,cl((t-24.0)/1.25)**1.2):lerp(900,650,p)+22*hop(t);
  at(cx,y,1,e?.12*sin(t*20):0,()=>{if(e){disc(190,-10,130,V);rr(150,-160,60,60,16,V);rr(-105,60,210,260,70,R);rr(-105,170,210,44,0,K);rr(-24,164,48,56,6,N);rr(-90,290,74,120,16,K);rr(16,290,74,120,16,K)}disc(0,0,112,N);disc(0,-26,74,'#FFFDF7');disc(-30,-26,12,K);disc(32,-26,12,K);disc(0,6,17,R);c.beginPath();c.moveTo(-108,0);c.bezierCurveTo(-100,190,100,190,108,0);c.bezierCurveTo(60,50,-60,50,-108,0);c.fillStyle=N;c.fill();c.lineWidth=8;c.strokeStyle=I2;c.stroke();hat(0,-76,.86,-.06)});
  rr(1360,640,280,480,0,K);for(let j=0;j<7;j++){line([[1360,712+j*58],[1640,712+j*58]],7,V2,'butt');for(let i=0;i<3;i++)line([[1420+i*100+(j&1)*46,712+j*58],[1420+i*100+(j&1)*46,770+j*58]],7,V2,'butt')}rr(1330,620,340,64,10,N);poly([[1000,1110],[1960,770],[1960,1110]],V);poly([[985,1120],[1960,765],[1960,820],[1080,1140]],N);
  B(t,90,90,900,900,[[['QUA IL BABBO',22.72,V,'flap'],['AL POSTO',23.24,K,'swing'],['DI ENTRARE',23.54,R,'stretch']],[['È SCAPPATO',23.96,V,'stack'],['DAL CAMINO',24.42,R,'cut']]])}},
// 17 mira: gli anelli si mettono a fuoco sul pacco
{t:25.14,bg:R,m:0,tr:'door',d:t=>{const f=io(t,26.36,.18),of=(1-f)*(1+.25*sin(t*5)),x=1440,y=540;for(const[r,col]of[[400,N],[310,K],[220,I]])for(const g of f<1?[-1,0,1]:[0]){if(g)arc(x+g*70*of,y+g*34*of,r-20,0,7,12,col);else arc(x,y,r-20,0,7,f<1?16:44,col)}box(x,y+16,96+20*f+8*hop(t),t*1.2,{col:V,rib:N});if(f>0)for(let i=0;i<4;i++)rot(x,y,i*TAU/4,()=>rr(x-9,y-470+60*(1-f),18,120*f,8,N));
  B(t,90,130,860,820,[[['BUON',25.3,N,'flap'],['NATALE',25.56,K,'stack']],[['RESTA SEMPRE',25.94,N,'cut'],['FOCUS',26.5,K,'stretch']]])}},
// 18 la letterina: la scrivi tu
{t:26.78,bg:I,m:1,tr:'R',d:t=>{rot(1440,560,.05,()=>{rr(1130,110,640,860,14,N);poly([[1770-110,110],[1770,110],[1770,220]],I);poly([[1660,110],[1660,220],[1770,220]],I2);const n=6,u=cl((t-26.86)/.84)*n;for(let i=0;i<n;i++){const k=cl(u-i),y=330+i*100;if(k>0){const p=[];for(let q=0;q<=40*k;q++)p.push([1210+q*(i===5?7:11.6),y+20*sin(q*1.15+i*2)*(q%7===6?0:1)]);if(p.length>1)line(p,16,i%2?R:V)}}const i=Math.min(5,Math.floor(u)),k=u-i,px=1210+Math.min(1,k)*(i===5?280:464),py=330+i*100;at(px,py,1,.62,()=>{poly([[0,0],[-34,-80],[34,-80]],K);rr(-34,-420,68,345,0,R);rr(-34,-470,68,60,12,K)})});
  B(t,90,130,900,820,[[['SARAI TU',26.9,V,'swing'],['A SCRIVERTI',27.27,R,'flap']]])}},
// 19 la carta si ripiega e torna pacco
{t:27.64,bg:V,m:0,tr:'flip',d:t=>{const k=io(t,27.95,.72),yaw=HA-1.2*(1-io(t,27.8,1.0)),s=lerp(136,HS,k),d=t>28.6;if(!d)net(HX,lerp(520,HY,k),s,yaw,k,R,N);else box(HX,HY-up(t,46)*(t<DUR?1:1)*0+0,HS,HA,{bow:1.0*sp(t,28.62,24),lid:.35*(1-xo(t,28.58,.14))});
  for(let i=0;i<5;i++){const k=xo(t,29.5+i*.03,.12);if(k>0)rr(1120+i*128+54*(1-k),120+32*(1-k),108*k,64*k,12,K)}
  if(t<28.98)B(t,90,90,t<28.9?900:900,900,[[['IL C*ZZO',27.76,N,'stack'],['DI DESTINO',28.1,I,'stretch']]],{});
  T(t,'22',29.02,90,330,300,300,I,'flap',{out:29.62});T(t,'SIMBA',29.1,430,330,560,300,N,'stretch',{out:29.62})}}
];
S.forEach((s,i)=>{s.D=s.tr==='rip'?.34:.36;s.nx=S[(i+1)%S.length];s.end=i+1<S.length?s.nx.t:DUR});
function scene(k,t){const s=S[k];paper(s.bg,s.m,t);c.save();const e=k===0||k===S.length-1?0:.03*cl((t-s.t)/(s.end-s.t));c.translate(CX,CY);c.scale(1+e,1+e);c.translate(-CX,-CY);if(k===S.length-1&&t>28.92)GONE=xi(t,28.9,.08);s.d(t);GONE=0;c.restore()}
// ---------- passaggi: facce del pacco
const mk=()=>{const o=document.createElement('canvas');o.width=W;o.height=H;return o};let oa,ob;
const into=(o,k,t)=>{const sv=c;c=o.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.setLineDash([]);scene(k,t);c=sv};
// disegna un foglio piegato nello spazio: a strisce, prospettiva vera. f(u)->[posizione, profondità]
const DD=2600;
function sheet(o,ver,u0,u1,f,dark){const n=Math.ceil((u1-u0)/12),L=ver?H:W,M=ver?W:H;for(let i=0;i<n;i++){const a=u0+(u1-u0)*i/n,b=u0+(u1-u0)*(i+1)/n,[pa,za]=f(a),[pb,zb]=f(b),ka=DD/(DD+za),kb=DD/(DD+zb),A=L/2+pa*ka,Z=L/2+pb*kb,k=(ka+kb)/2;if(Z-A<.05)continue;
  ver?c.drawImage(o,0,a,W,b-a,W/2-W/2*k,A,W*k,Z-A+.8):c.drawImage(o,a,0,b-a,H,A,H/2-H/2*k,Z-A+.8,H*k);if(dark>0){c.globalAlpha=GA*dark;c.fillStyle=K;ver?c.fillRect(W/2-W/2*k,A,W*k,Z-A+.8):c.fillRect(A,H/2-H/2*k,Z-A+.8,H*k);c.globalAlpha=GA}}}
let GA=1;
function draw(t){c.setLineDash([]);GONE=0;let k=S.length-1;while(k&&S[k].t>t)k--;const s=S[k],p=(t-s.t)/s.D;if(k===0||p>=1){scene(k,t);return}
  oa??=mk();ob??=mk();into(oa,k-1,t);into(ob,k,t);const e=io(p,0,1),m=s.tr;
  if(m==='rip'){c.drawImage(ob,0,0);const q=xi(p,.25,.75)*1.0+.0,z=cl(p/.3),y=x=>760-x*.28+((Math.round(x/60)&1)?34:-34),P=[];for(let x=-60;x<=W+60;x+=60)P.push([x,y(x)]);const lim=-60+(W+180)*z;
    for(const g of[-1,1]){c.save();const oo=g*(26*z+q*1250);c.translate(-g*q*300,oo);c.rotate(-g*q*.22);c.beginPath();P.forEach((r,i)=>i?c.lineTo(...r):c.moveTo(...r));c.lineTo(W+400,g*3000);c.lineTo(-400,g*3000);c.closePath();c.save();c.clip();c.drawImage(oa,0,0);c.restore();line(P.map(r=>[r[0],r[1]-g*6]),30,N,'butt');c.restore()}
    if(z<1){c.save();c.beginPath();c.rect(lim,-10,W+99,H+20);c.clip();c.drawImage(oa,0,0);c.restore()}return}
  if(m==='door'){c.drawImage(ob,0,0);const a=e*Math.PI*.62;sheet(oa,0,0,CX,u=>[-CX+u*cos(a),-u*sin(a)*.9],e*.45);const f=u=>[CX-(W-u)*cos(a),-(W-u)*sin(a)*.9];sheet(oa,0,CX,W,f,e*.45);return}
  if(m==='flip'){c.drawImage(ob,0,0);const a=e*Math.PI*.62;sheet(oa,1,0,CY,u=>[-CY+u*cos(a),-u*sin(a)*1.3],e*.45);sheet(oa,1,CY,H,u=>[CY-(H-u)*cos(a),-(H-u)*sin(a)*1.3],e*.45);return}
  fill(s.bg===V||S[k-1].bg===V?K:V);const ver=m==='U'||m==='D',L=ver?H:W,g=m==='L'||m==='U'?1:-1,a=e*Math.PI/2,back=sin(a*2)*(ver?700:900),h=L/2;
  // faccia che esce e faccia che entra: spigolo comune
  const A1=u=>{const x=u-h;return[x*cos(a)-g*h*sin(a),h-h*cos(a)-g*x*sin(a)+back]},b=Math.PI/2-a,B1=u=>{const x=u-h;return[x*cos(b)+g*h*sin(b),h-h*cos(b)+g*x*sin(b)+back]};
  sheet(oa,ver,0,L,A1,.5*sin(a));sheet(ob,ver,0,L,B1,.5*cos(a))}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  oc??=mk();const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
