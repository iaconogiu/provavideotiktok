function table(col,m,t){fill(col);const g=TN[col],s=(((t/DUR)*20)%1)*320;for(let j=-1;j<5;j++)for(let i=-1;i<8;i++)suit(i*320+(j&1)*160+s*(m&1?1:-1)+(m&1?0:320)-160,j*290+100,74,(i*0+j+m+8)%4,g)}
const CX2=1430,hit=(t,k=1)=>Math.exp(-bp(t)*5)*Math.min(1,bp(t)*12)*k,sway=(t,a=.03)=>a*sin(t*TAU/1.6);
const jack=(t,m,hc,bc)=>{face(0,-150,104,hc,m,t);poly([[-118,-225],[118,-225],[150,-300],[60,-268],[0,-330],[-60,-268],[-150,-300]],bc);rr(-118,-236,236,26,8,K);c.save();c.beginPath();c.rect(-262,-60,524,60);c.clip();rr(-190,-52,380,200,60,bc);for(let i=-3;i<4;i++)rr(i*56-9,-52,18,120,0,N);rr(-60,-60,120,34,17,K);c.restore()};
const coin=(x,y,r,k,s='€')=>{ell(x,y+r*.1,r*Math.max(.1,Math.abs(k)),r,0,K);ell(x,y,r*Math.max(.1,Math.abs(k)),r,0,O);if(Math.abs(k)>.2){c.save();c.translate(x,y);c.scale(Math.abs(k),1);c.beginPath();c.arc(0,0,r*.8,0,7);c.lineWidth=r*.07;c.strokeStyle=K;c.stroke();txt(s,0,0,r*.9,r*.9,K);c.restore()}};
// castello di carte: k piani costruiti, f crollo
function castle(x,y,s,t,k,f){const L=230*s,H1=205*s;for(let p=0;p<4;p++){const n=4-p;for(let i=0;i<n;i++){const a=cl(k-p-i*.12),X=x+(i-(n-1)/2)*L,Y=y-p*H1;if(a<=0)continue;for(const g of[-1,1]){const id=p*20+i*4+g,u=Math.max(0,f-(3-p)*.035-hash(id)*.05),dx=(hash(id+3)-.5)*900*u,dy=1500*u*u,ro=(hash(id+7)-.5)*9*u;at(X+g*L*.25+dx,Y-H1/2+dy-(1-a)*160,1,g*.47*-1+ro+sway(t,.01)*p,()=>{const b=[C,N,O,T0][(p*2+i+(g>0?1:0))%3+1],B2=H1*.56;poly([[0,-B2],[96*s,-B2-34*s],[96*s,B2-34*s],[0,B2]],b);poly([[0,-B2],[96*s,-B2-34*s],[96*s,B2-34*s],[0,B2]]);c.lineWidth=7;c.lineJoin='round';c.strokeStyle=K;c.stroke();suit(48*s,-17*s,30*s,(p+i)%4,b===N?C:K)})}
  if(i<n-1&&p<3){const id=p*20+i+90,u=Math.max(0,f-(3-p)*.035);at(X+L/2+(hash(id)-.5)*700*u,Y-H1+1500*u*u-(1-a)*160,1,(hash(id+1)-.5)*8*u,()=>{poly([[-L*.52,0],[L*.52,0],[L*.52+96*s,-34*s],[-L*.52+96*s,-34*s]],N);c.lineWidth=7;c.strokeStyle=K;c.stroke()})}}}}
const S=[
// 1 carta coperta che si gira: pila di fiches che sale fino al milione
{t:0,bg:T0,m:0,d:t=>{const th=Math.PI*(1-io(t,.22,.42)),k=t;card(CX2,540,560,.05+sway(t,0),th,()=>{for(let i=0;i<13;i++){const a=.6+i*.075,e=xo(k,a,.12);if(e<=0)continue;const y=290-i*46-(1-e)*200,w=(i&1?6:-6);rr(-136+w,y-26,272,52,16,K);rr(-130+w,y-22,260,44,14,[C,T0,O][i%3]);for(let j=0;j<4;j++)rr(-112+w+j*66,y-22,24,44,0,N)}},{i:'M',s:1,ic:C});
  B(t,90,90,900,900,[[['NON SO SE',.10,N,'turn'],['FARÒ',.72,O,'lift'],['UN MILIONE',1.12,N,'press']]])}},
// 2 la macchina
{t:1.7,bg:O,m:1,tr:'flip',d:t=>{const x=lerp(-1700,0,xo(t,1.98,.5))+(1-Math.cos(cl((t-3.1)/.5)*TAU))*40,b=5*hit(t);rr(-10,960,1940,140,0,K);for(let i=-1;i<9;i++)rr(i*280-(t*1100)%280,1012,150,18,9,N);c.save();c.translate(x+0,b);c.beginPath();c.moveTo(330,900);c.bezierCurveTo(300,850,330,790,420,770);c.bezierCurveTo(600,740,700,610,960,600);c.bezierCurveTo(1150,600,1260,690,1340,740);c.bezierCurveTo(1500,745,1600,790,1610,860);c.lineTo(1600,905);c.closePath();c.fillStyle=C;c.fill();c.beginPath();c.moveTo(700,745);c.bezierCurveTo(770,670,850,640,950,638);c.lineTo(960,745);c.closePath();c.fillStyle=K;c.fill();c.beginPath();c.moveTo(990,638);c.bezierCurveTo(1110,640,1180,690,1240,745);c.lineTo(990,745);c.closePath();c.fill();ell(1530,800,44,26,.3,N);rr(330,800,70,24,12,T0);line([[420,836],[1560,836]],8,K,'butt');for(const X of[560,1370]){disc(X,900,104,K);disc(X,900,60,N);suit(X,900,40,1,C);for(let i=0;i<5;i++){const a=t*18+i*TAU/5;line([[X+44*cos(a),900+44*sin(a)],[X+60*cos(a),900+60*sin(a)]],14,K,'butt')}}c.restore();
  B(t,90,50,1740,470,[[['PERÒ SE VUOI',1.8,K,'fan'],['TI PROMETTO',2.5,T0,'lift']],[['UN PORSCHE',3.18,K,'press']]])}},
// 3 mano di carte vuote, poi una è un cuore
{t:3.76,bg:K,m:2,tr:'deal',d:t=>{const e=xo(t,3.86,.3),v=xo(t,5.24,.22);for(const i of[0,1,3,4,2]){const a=(i-2)*.15*e+sway(t,.012),r=860,sel=i===2;const L=sel?-150*v:0;at(CX2,1500,1,a,()=>card(0,-r+L-(sel?0:0),330,0,0,sel&&v>0?()=>suit(0,0,150*v,0,C):null,{shc:'#3A3034'}))}
  B(t,90,130,860,820,[[['CHI NON HA',3.9,N,'deal'],['NULLA',4.2,O,'press']],[['SA CHE COSA',4.55,N,'lift'],['VUOLE',5.3,C,'turn']]])}},
// 4 il posto vuoto della carta che manca
{t:5.62,bg:N,m:3,tr:'toss',d:t=>{c.setLineDash([54,34]);c.lineDashOffset=-t*160;c.beginPath();c.roundRect(CX2-280,140,560,800,44);c.lineWidth=20;c.strokeStyle=K;c.stroke();c.setLineDash([]);suit(CX2,540,170+16*hit(t),0,TN[N]);const u=xo(t,6.42,.2);if(u>0){line([[CX2-150*u,540-150*u],[CX2+150*u,540+150*u]],44,C);if(t>6.5){const q=xo(t,6.5,.2);line([[CX2+150*q,540-150*q],[CX2-150*q,540+150*q]],44,C)}}
  B(t,90,130,900,820,[[['IO CIÒ CHE',5.76,K,'lift'],['NON HO',6.42,C,'press']]])}},
// 5 la donna di cuori se ne va
{t:6.86,bg:C,m:0,tr:'riffle',d:t=>{const g=xi(t,7.72,.36),q=()=>{for(const r of[0,1]){c.save();if(r)c.rotate(Math.PI);face(0,-140,100,O,'sad',t,{look:1});c.beginPath();c.moveTo(-104,-110);c.bezierCurveTo(-170,-310,170,-310,104,-110);c.bezierCurveTo(96,-230,-96,-230,-104,-110);c.fillStyle=K;c.fill();poly([[-70,-256],[-90,-330],[-35,-290],[0,-345],[35,-290],[90,-330],[70,-256]],T0);rr(-150,-36,300,36,0,C);c.restore()}};card(CX2+g*1100,540-g*260,560,-.05+sway(t)+g*1.4,0,q,{i:'Q',s:0,ic:C});if(g>.05)for(let i=0;i<3;i++)line([[1100+g*300,400+i*140],[1100+g*760,400+i*140-g*90]],18,N);
  B(t,90,130,900,820,[[['ED ORA',7.02,N,'turn'],['TI HO PERSA',7.56,K,'deal']]])}},
// 6 la carta viene mangiata a morsi
{t:8.04,bg:O,m:1,tr:'deal',d:t=>{const n=[8.66,8.98,9.3,9.62].filter(a=>t>=a-.04).length;const sh=n?hit(t)*.05:0;c.save();c.beginPath();c.rect(1000,0,1000,1080);const bt=[[1715,250],[1140,760],[1690,820],[1180,230]];for(let i=0;i<n;i++){const[x,y]=bt[i];for(let j=0;j<5;j++){const a=j*TAU/5;c.moveTo(x+75*cos(a)+95,y+75*sin(a));c.arc(x+75*cos(a),y+75*sin(a),95,0,TAU)}c.moveTo(x+80,y);c.arc(x,y,80,0,TAU)}c.clip('nonzero');c.restore();
  const oc2=ob2();const sv=c;c=oc2.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);card(CX2,540,560,.04+sh,0,()=>{for(const g of[0,1]){c.save();if(g)c.rotate(Math.PI);c.beginPath();c.moveTo(-190,-60);c.bezierCurveTo(-190,-230,160,-250,200,-130);c.bezierCurveTo(200,-60,90,-50,40,-16);c.bezierCurveTo(-60,40,-180,60,-190,-60);c.fillStyle=C;if(!g)c.fill();c.restore()}face(-20,-90,62,C,n>2?'x':n?'sad':'flat',t);suit(0,190,70,0,C)},{i:'A',s:0,ic:C});c.globalCompositeOperation='destination-out';for(let i=0;i<n;i++){const[x,y]=bt[i];for(let j=0;j<6;j++){const a=j*TAU/6;disc(x+80*cos(a),y+80*sin(a),64,K)}disc(x,y,90,K)}c.globalCompositeOperation='source-over';c=sv;c.drawImage(oc2,0,0);
  B(t,90,90,900,900,[[['MI SONO',8.16,K,'lift'],['MANGIATO',8.66,T0,'press'],['IL FEGATO',9.22,K,'fan']]])}},
// 7 la stella nel buio
{t:10.04,bg:T0,m:2,tr:'fan',d:t=>{const dk=io(t,11.4,.3),r=1700*(1-dk)+330*dk+30*hit(t);if(dk>0){c.beginPath();c.rect(-10,-10,W+20,H+20);c.arc(CX2,540,Math.max(0,r),0,TAU,true);c.fillStyle=K;c.fill('evenodd')}const p=xo(t,12.42,.16),R0=255+26*hit(t);star(CX2,550,R0,sway(t,.07),O);for(const g of[-1,1])rr(CX2+g*66-56,490,112,66,24,K);line([[CX2-20,506],[CX2+20,506]],16,K);arc(CX2,580,46,.3,Math.PI-.3,13,K);
  if(p>0){const x=lerp(1240,1090,p);line([[1290,640],[x+60,770]],50,O);rr(x-70,700,170,150,62,C);disc(x+66,720,42,C);rr(x+76,740,44,96,12,N)}
  B(t,90,90,900,900,[[['MA UNA STELLA',10.22,N,'deal'],['NON HA PAURA',10.8,O,'lift'],['DEL BUIO',11.52,N,'turn']],[['QUINDI',12.16,N,'press'],['LEVATI',12.48,C,'deal']]])}},
// 8 fante a due facce: sta male, si rovescia, fa schifo
{t:13.2,bg:C,m:3,tr:'flip',d:t=>{const q=io(t,14.62,.34);card(CX2,540,580,.04+sway(t,.02)+q*Math.PI,0,()=>{jack(t,'sad',O,T0);c.save();c.rotate(Math.PI);jack(t,'sick',T0,K);c.restore();rr(-262,-7,524,14,0,K)},{i:'J',s:3,ic:K,shc:K});
  B(t,90,90,900,900,[[['SOFFRO COME',13.36,N,'fan'],['I TOSSICI',14.02,K,'press']],[['E MI FANNO',14.66,N,'lift'],['SCHIFO',15.22,K,'turn'],['UN BOTTO',15.64,N,'press']]])}},
// 9 tre sbirri, poi giù
{t:16.5,bg:T0,m:0,tr:'riffle',d:t=>{for(let i=0;i<3;i++){const e=xo(t,16.62+i*.14,.2),f=xi(t,17.36+i*.05,.4);card(1230+i*230,lerp(1500,620+(i&1)*-90,e)+f*1300,350,(i-1)*.12+f*1.2*(i-1||.6),0,()=>{face(0,20,150,O,t>17.3?'sad':'angry',t,{look:sin(t*6)>0?1:-1});c.beginPath();c.moveTo(-170,-70);c.bezierCurveTo(-210,-240,210,-240,170,-70);c.closePath();c.fillStyle=K;c.fill();rr(-190,-90,380,48,24,K);star(0,-140,34,0,O);rr(-150,-60,300,22,11,T0)},{i:'K',s:2})}
  B(t,90,130,880,820,[[['SBIRRI IN ZONA',16.66,N,'deal'],['MOLLACI',17.32,O,'press']]])}},
// 10 la piazza è un salotto
{t:17.84,bg:N,m:1,tr:'toss',d:t=>{const y=8*hit(t);rr(960,950,980,150,0,T0);line([[1790,950],[1790,250]],22,K);poly([[1690,260],[1890,260],[1840,130],[1740,130]],O);rr(1720,940,140,22,11,K);ell(1380,985,400,34,0,K);at(1360,760,1,0,()=>{rr(-300,-230+y,600,330,90,C);rr(-370,-90,150,290,60,C);rr(220,-90,150,290,60,C);rr(-230,20,225,120,34,O);rr(5,20,225,120,34,O);rr(-330,180,40,60,8,K);rr(290,180,40,60,8,K);rr(-240,130,480,74,20,C)});const s=xo(t,18.5,.2);if(s>0){face(1360,430+y+(1-s)*-300,95*s,T0,'grin',t);rr(1270,520+y,180,220*s,50,T0);line([[1300,560+y],[1120,640]],44,T0);line([[1420,560+y],[1600,640]],44,T0)}
  B(t,90,90,860,900,[[["'STA PIAZZA",17.94,K,'lift'],['È IL MIO',18.46,T0,'turn'],['SALOTTO',18.76,C,'press']]])}},
// 11 ventaglio di problemi
{t:19.5,bg:K,m:2,tr:'deal',d:t=>{const e=lerp(.28*xo(t,19.6,.3),1,io(t,20.8,.4)),n=7,ic=[()=>txt('1',0,0,1,1,N),()=>poly([[40,-190],[-110,30],[-10,30],[-50,200],[110,-40],[10,-40]],O),()=>{suit(0,0,170,0,C);line([[10,-120],[-30,-40],[30,20],[-10,110]],22,N)},()=>{disc(0,40,130,K);rr(-30,-130,60,60,8,K);line([[0,-120],[40,-190],[100,-190]],18,O);star(110,-190,34,t*3,C)},()=>{rr(-28,-190,56,250,28,T0);disc(0,150,40,T0)},()=>{disc(0,-40,140,K);rr(-80,40,160,130,24,K);disc(-52,-40,38,N);disc(52,-40,38,N);for(let i=-1;i<2;i++)rr(i*46-6,110,12,60,0,N)},()=>{for(const g of[-1,1])line([[-130,-130*g],[130,130*g]],50,C)}];
  for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.115*e+sway(t,.012);at(1440,1600,1,a,()=>card(0,-1010+(((i+bi(t))%n)===0?-46*hit(t):0),330,0,0,()=>at(-150,0,.78,0,()=>i?ic[i]():suit(0,0,170,3,K)),{shc:'#3A3034'}))}
  B(t,90,130,760,820,[[['SE VUOI',19.66,N,'turn'],['PROBLEMI',19.96,C,'press']],[["C'HO ANCHE",20.52,N,'lift'],['PIÙ SCELTA',20.88,O,'deal']],[['CHE DEL',21.54,N,'press'],['PRODOTTO',21.92,O,'turn']]])}},
// 12 una carta... rispondiamo con il doppio
{t:22.68,bg:O,m:3,tr:'fan',d:t=>{const d=xo(t,25.18,.22),pf=()=>{ell(0,130,190,72,0,K);ell(0,40,150,68,0,K);ell(0,-46,105,58,0,K);c.beginPath();c.moveTo(-70,-70);c.bezierCurveTo(-60,-150,40,-130,30,-190);c.bezierCurveTo(90,-150,90,-90,64,-60);c.closePath();c.fillStyle=K;c.fill();for(const g of[-1,1]){ell(g*50,30,26,30,0,N);disc(g*50+6*sin(stp(t)*2),36,12,K)}arc(0,84,50,.2,Math.PI-.2,12,N)};const fl=t>24.1?Math.PI*2*io(t,24.18,.5):0,A=()=>{poly([[-190,60],[-190,-20],[60,-20],[60,-120],[220,20],[60,160],[60,60]],C)};
  if(d>0)card(CX2+170*d,540+40*d,480,.14*d,0,t>24.4?A:pf,{i:'2',s:2});card(CX2-170*d,540-30*d,lerp(560,480,d),-.03-.1*d+sway(t,.02),fl%(TAU),t>24.4?A:pf,{i:'2',s:2});
  B(t,90,130,lerp(900,800,d),820,[[['LA MERDA',22.84,K,'press'],['CHE CI HAN DATO',23.34,T0,'lift']],[['ABBIAM',24.2,K,'fan'],['RISPOSTO',24.68,T0,'turn'],['IL DOPPIO',25.24,K,'press']]])}},
// 13 la maschera
{t:25.62,bg:C,m:0,tr:'flip',d:t=>{const m=io(t,28.06,.3),q=xo(t,26.86,.18);card(CX2,540,580,sway(t,.03),0,()=>{face(0,-10,190,O,m>.5?'smile':'flat',t);at(0,-10+m*210,1,m*.4,()=>{if(q<1&&m===0)c.translate(0,-700*(1-q));c.beginPath();c.moveTo(-190,-110);c.bezierCurveTo(-60,-150,60,-150,190,-110);c.bezierCurveTo(200,120,90,200,0,205);c.bezierCurveTo(-90,200,-200,120,-190,-110);c.fillStyle=T0;c.fill();for(const g of[-1,1]){at(g*76,-20,1,g*.25,()=>ell(0,0,48,26,0,K));line([[g*140,-90],[g*36,-58]],20,K)}c.beginPath();c.arc(0,70,86,.1,Math.PI-.1);c.closePath();c.fillStyle=K;c.fill();for(let i=-2;i<3;i++)rr(i*30-10,78,20,24,4,N)})},{i:'J',s:0,ic:C});
  B(t,90,90,900,900,[[['E QUINDI',25.76,N,'lift'],['SEMBRO UN',26.14,K,'deal'],['FINTO',26.64,N,'press']],[['STRONZO',26.98,K,'press'],['PERCHÉ',27.38,N,'turn']],[['STRONZO',27.68,K,'lift'],['NON LO',28.14,N,'fan'],['SEMBRO',28.62,K,'press']]])}},
// 14 il jolly: lo sono davvero
{t:28.92,bg:T0,m:1,tr:'riffle',d:t=>{const th=Math.PI*(1-io(t,29.7,.4)),h=xo(t,30.44,.2);card(CX2,540,580,sway(t,.04),th,()=>{for(const[g,cc]of[[-1,C],[1,O]]){const a=.1*sin(t*8+g);c.beginPath();c.moveTo(g*4,-60);c.lineTo(g*176,-60);c.bezierCurveTo(g*330,-170,g*250,-300,g*170,-250);c.bezierCurveTo(g*120,-280,g*60,-260,0,-210);c.closePath();c.fillStyle=cc;c.fill();disc(g*(236+a*60),-236,28,K)}face(0,30,170,O,'grin',t);rr(-186,-96,372,50,25,K);if(h>0)for(const g of[-1,1])poly([[g*60,-90],[g*150,-90],[g*150,-90-150*h]],C);for(let i=-2;i<3;i++)poly([[i*80-40,220],[i*80+40,220],[i*80,320]],i&1?C:K)},{i:'J',s:2,ic:K});
  B(t,90,90,900,900,[[['PERÒ FORSE',28.98,N,'turn'],['POI LO SONO',29.74,O,'deal'],['PER DAVVERO',30.44,N,'press']]])}},
// 15 chi mi odia: griglia di facce che si girano
{t:31.5,bg:K,m:3,tr:'toss',d:t=>{for(let j=0;j<2;j++)for(let i=0;i<3;i++){const id=i+j*3,a=31.6+id*.06,e=xo(t,a,.2),o1=io(t,33.5+id*.07,.24),k=id===4,ang=(k?0:o1)*Math.PI;card(1160+i*270,300+j*400+(1-e)*900,230,sway(t+id,.04),ang,()=>face(0,0,190,[C,O,T0][id%3],k&&t>34.4?'grin':'angry',t,{look:id%3===0?-1:id%3===2?1:0}),{back:T0,shc:'#3A3034'})}
  B(t,90,130,880,820,[[['PER CHI',31.74,N,'lift'],['MI ODIA',32.32,C,'press']],[['E PENSA CHE',32.94,N,'deal'],['NON TUTTI',33.54,O,'turn']],[["C'HANNO",34.12,N,'fan'],['CHI LO ODIA',34.5,C,'press']]])}},
// 16 il castello sale storto
{t:35.22,bg:C,m:0,tr:'deal',d:t=>{rr(-10,1000,1940,100,0,K);castle(1370,1000,.92,t,lerp(0,4.5,cl((t-35.36)/1.9)),0);
  B(t,90,90,780,830,[[['E PENSO CHE',35.42,N,'press'],['POTEVO',36.04,K,'lift']],[['VENIRE',36.56,N,'turn'],['SU MEGLIO',37.08,K,'press']]])}},
// 17 la fissa: occhi a moneta
{t:37.86,bg:T0,m:2,tr:'fan',d:t=>{card(CX2,540,600,sway(t,.03),0,()=>{disc(0,-20,220,C);for(const g of[-1,1]){disc(g*100,-60,92,N);coin(g*100,-60,70+10*hit(t),cos((t-37.9)*5))}c.beginPath();c.ellipse(0,110,90,50+20*hit(t),0,0,7);c.fillStyle=K;c.fill();rr(-40,110,80,110,40,O)},{i:'€',ic:K});
  B(t,90,130,900,820,[[["C'HO LA FISSA",38.04,N,'fan'],['DEGLI EURO',38.68,O,'press']]])}},
// 18 l'ultima moneta sparisce
{t:39.5,bg:N,m:3,tr:'flip',d:t=>{const g=io(t,40.62,.34),y=540-60*Math.abs(sin((t-39.5)*TAU/.8));if(g<1)coin(CX2,y,250*(1-g),cos((t-39.5)*7));else{c.setLineDash([40,28]);c.lineDashOffset=-t*120;c.beginPath();c.arc(CX2,540,250,0,7);c.lineWidth=18;c.strokeStyle=K;c.stroke();c.setLineDash([])}ell(CX2,900,200*(1-g*.6),26,0,TN[N]);
  B(t,90,90,900,900,[[['PERCHÉ NON',39.66,K,'lift'],['AVEVO',40.02,T0,'deal'],['UN EURO',40.4,C,'press']]])}},
// 19 sereno sull'amaca
{t:41.06,bg:O,m:1,tr:'riffle',d:t=>{const a=.09*sin((t-41)*TAU/1.6);rr(-10,1010,1940,90,0,T0);line([[1080,1010],[1080,420]],40,K);line([[1800,1010],[1800,420]],40,K);for(const X of[1080,1800])for(let i=0;i<4;i++)suit(X+(i-1.5)*60,400-(i%2)*60,80,3,T0);rot(1440,430,a,()=>{c.beginPath();c.moveTo(1085,560);c.bezierCurveTo(1200,900,1680,900,1795,560);c.bezierCurveTo(1680,800,1200,800,1085,560);c.fillStyle=N;c.fill();face(1235,640,80,C,'smile',t,{r:-.4});line([[1300,730],[1480,770],[1640,700]],84,T0);line([[1620,700],[1700,640]],40,K);c.beginPath();c.moveTo(1085,560);c.bezierCurveTo(1200,960,1680,960,1795,560);c.bezierCurveTo(1690,820,1190,820,1085,560);c.fillStyle=C;c.fill()});for(let i=0;i<2;i++)coin(1370+i*150,955,52,1);
  B(t,90,90,800,860,[[['VEDO CHI CON',41.2,K,'turn'],['POCHI EURO',41.76,T0,'press']],[['RESTA',42.5,K,'lift'],['MOLTO',42.92,T0,'deal'],['PIÙ',43.3,K,'press']],[['SERENO',43.66,T0,'turn'],['DI ME',44.12,K,'press']]])}},
// 20 il castello crolla
{t:44.7,bg:C,m:2,tr:'toss',d:t=>{rr(-10,1000,1940,100,0,K);castle(1370,1000,.92,t,9,Math.max(0,t-45.5));
  B(t,90,90,780,830,[[['FORSE QUA',44.86,N,'lift'],['È TUTTO UNA',45.36,K,'turn'],['CAZZATA',45.96,N,'press']]])}},
// 21 carte dentro carte
{t:46.32,bg:K,m:0,tr:'flip',d:t=>{card(CX2,540,600,sway(t,.03),0,()=>inCard(()=>{const u=((t-46.32)/.8)%1,n0=Math.floor((t-46.32)/.8);for(let i=0;i<9;i++){const k=i-u,w=1150*Math.pow(.66,k);const id=i+n0;at(0,0,w/560,.16*k+t*.3,()=>{rr(-280,-400,560,800,44,[C,N,T0,O][id%4])})}suit(0,0,34+16*hit(t),0,C)}),{shc:'#3A3034'});
  B(t,90,90,820,900,[[['È TUTTO',46.42,N,'deal'],['DENTRO',46.94,O,'press'],['DI ME',47.3,C,'turn']]])}},
// 22 sei o nove
{t:47.94,bg:N,m:1,tr:'deal',d:t=>{const q=io(t,49.7,.4);card(CX2,540,600,.0+sway(t,.03)+q*Math.PI,0,()=>{const l=word('6',-170,-230,340,460,{mx:1.2});c.fillStyle=K;const dx=-(l.x0+l.x1)/2;for(const z of l){tr(z,(X,Y)=>[X+dx,Y]);c.fill()}},{paper:O,shc:K});face(960,0,0,O,'flat',t);
  B(t,90,130,900,820,[[['FORSE LA',48.06,K,'fan'],['VEDO COSÌ',48.66,T0,'press']],[['E NON È COME',49.26,K,'lift'],['LA VEDI TE',50.12,C,'turn']]])}},
// 23 re e regina, speciali
{t:50.76,bg:T0,m:2,tr:'fan',d:t=>{const p=xo(t,52.1,.25),v=xo(t,52.8,.2);for(const g of[-1,1])card(CX2+g*lerp(235,170,p),560,lerp(380,430,p),g*lerp(.25,-.1,p)+sway(t,.02),0,()=>{face(0,10,180,g<0?C:O,p>.5?'smile':'flat',t,{look:-g});if(g>0){c.beginPath();c.moveTo(-180,20);c.bezierCurveTo(-240,-260,240,-260,180,20);c.bezierCurveTo(150,-120,-150,-120,-180,20);c.fillStyle=K;c.fill()}at(0,-150-(1-v)*600,1,0,()=>{if(v>0)poly([[-130,30],[-160,-110],[-70,-40],[0,-130],[70,-40],[160,-110],[130,30]],g<0?T0:C)})},{i:g<0?'K':'Q',s:0,ic:C});
  B(t,90,130,700,820,[[['VORREI',51,N,'turn'],['DIRTI',51.58,O,'lift']],[['CHE SIAMO',52.1,N,'deal'],['SPECIALI',52.82,O,'press']]])}},
// 24 inutile: le due carte si girano e si mescolano
{t:53.68,bg:K,m:3,tr:'riffle',d:t=>{const th=Math.PI*io(t,54.72,.36),L=[0,1,2],pos=[0,1,2],sw=[[0,1],[1,2],[0,2],[0,1],[1,2]];const xs=[0,1,2],zz=[0,0,0];let ord=[0,1,2];for(let i=0;i<5;i++){const a=55.26+i*.4,u=io(t,a,.34),[p,q]=sw[i];if(t<a)break;const A=ord.indexOf(p),Bb=ord.indexOf(q);if(u>=1){ord[A]=q;ord[Bb]=p}else{xs[0]=ord[0];xs[1]=ord[1];xs[2]=ord[2];xs[A]=lerp(p,q,u);xs[Bb]=lerp(q,p,u);zz[A]=-sin(u*Math.PI)*150;zz[Bb]=sin(u*Math.PI)*150;ord=null;break}}if(ord)for(let i=0;i<3;i++)xs[i]=ord[i];
  const g2=io(t,55.1,.24);for(const i of[0,1,2].sort((a,b)=>zz[a]-zz[b])){const cen=lerp(1170+i*0,0,0),X=lerp([1250,1610,1430][i],1160+xs[i]*265,g2);if(i===2&&g2<=0)continue;card(X,560+zz[i]*1.0+(i===2?(1-g2)*900:0),lerp(340,240,g2),(1-g2)*(i?.08:-.08)+sway(t,.02),i===2?Math.PI:th,()=>face(0,10,180,i?O:C,'sad',t,{look:i?1:-1}),{i:i?'Q':'K',s:0,ic:C,back:i===2?T0:C,shc:'#3A3034'})}
  B(t,90,130,860,820,[[['MA SAREBBE',53.84,N,'lift'],['INUTILE',54.8,C,'press']]])}},
// 25 anni di sbatti: il mazzo copre il tavolo
{t:57.02,bg:O,m:0,tr:'toss',d:t=>{const n=Math.floor((t-57.1)/.1);for(let i=0;i<=Math.min(27,n);i++){const a=57.1+i*.1,e=xo(t,a,.26),X=1200+hash(i)*640,Y=130+hash(i+30)*840,r=(hash(i+60)-.5)*1.6,g=io(t,59.52+hash(i)*.08,.34);card(lerp(lerp(2300,X,e),CX2,g),lerp(lerp(-300,Y,e),540,g),lerp(300,560,g),lerp(r+(1-e)*3,.05,g),i%3===0||g>.0&&i===Math.min(27,n)?Math.PI:g*Math.PI,()=>suit(0,0,150,i%4,i%4<2?C:K),{i:'A23456789'[i%9],s:i%4,ic:i%4<2?C:K,back:i%2&&g===0?T0:C})}
  B(t,90,90,900,900,[[['E GLI SBATTI',57.26,K,'deal'],['CHE FACCIAMO',58.48,T0,'lift'],['DA ANNI',59.3,K,'press']]])}},
// 26 resta una carta coperta
{t:60.0,bg:T0,m:0,tr:'wipe',d:t=>{card(CX2,540,560,.05,Math.PI,null);T(t,'22',60.2,90,390,320,300,O,'turn',{out:61.3});T(t,'SIMBA',60.36,440,390,560,300,N,'press',{out:61.3})}}
];
S.forEach((s,i)=>{s.D=s.tr==='wipe'?.3:.34;s.nx=S[(i+1)%S.length];s.end=i+1<S.length?s.nx.t:DUR});
function scene(k,t){const s=S[k];table(s.bg,s.m,t);c.save();const e=k===0||k>=S.length-2?0:.025*cl((t-s.t)/(s.end-s.t));c.translate(CX,CY);c.scale(1+e,1+e);c.translate(-CX,-CY);s.d(t);c.restore()}
// ---------- passaggi: mosse da mazziere
const mk=()=>{const o=document.createElement('canvas');o.width=W;o.height=H;return o};let oa,ob,oz;const ob2=()=>oz??=mk();
const into=(o,k,t)=>{const sv=c;c=o.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.setLineDash([]);scene(k,t);c=sv};
// lo schermo come carta: bordo avorio, angoli tondi
const sheet=(o,x,y,s,r,kx,rd,b=1)=>{c.save();c.translate(x,y);c.rotate(r);c.transform(Math.max(.003,kx)*s,(1-kx)*.14*s,0,s,0,0);if(b>0)rr(-CX-26*b,-CY-26*b,W+52*b,H+52*b,rd+20,N);c.beginPath();c.roundRect(-CX,-CY,W,H,rd);c.clip();c.drawImage(o,-CX,-CY);c.restore()};
function draw(t){c.setLineDash([]);GONE=0;let k=S.length-1;while(k&&S[k].t>t)k--;const s=S[k],p=(t-s.t)/s.D;if(k===0||p>=1){scene(k,t);return}
  oa??=mk();ob??=mk();into(oa,k-1,t);into(ob,k,t);const e=io(p,0,1),m=s.tr;
  if(m==='flip'){fill(s.bg===K||S[k-1].bg===K?O:K);const h=sin(e*Math.PI),z=1-.34*h;e<.5?sheet(oa,CX,CY,z,-.06*h,cos(e*Math.PI),70*h,h):sheet(ob,CX,CY,z,.06*h,-cos(e*Math.PI),70*h,h)}
  else if(m==='deal'){c.drawImage(oa,0,0);const u=1-xo(p,0,1);sheet(ob,CX+u*W*1.25,CY-u*500,1,u*.7,1,60*cl(u*6),cl(u*8))}
  else if(m==='toss'){c.drawImage(ob,0,0);const u=xi(p*.9+.1,.0,1);const z=1-.12*cl(p*3);sheet(oa,CX-u*W*1.3,CY+u*400,z,-.05*cl(p*3)-u*.8,1,60*cl(p*4),cl(p*4))}
  else if(m==='fan'){c.drawImage(ob,0,0);const n=6,w=W/n;for(let i=0;i<n;i++){const j=n-1-i,u=xi(p,j*.05,.75),a=u*1.5;c.save();c.translate(CX,H*2.1);c.rotate(a);c.translate(-CX,-H*2.1);const b=cl(p*6);c.fillStyle=N;c.fillRect(i*w-5*b,-20,w+10*b,H+40);c.drawImage(oa,i*w,0,w,H,i*w+5*b,0,w-10*b,H);c.restore()}}
  else if(m==='riffle'){c.drawImage(oa,0,0);const n=10,h=H/n;for(let i=0;i<n;i++){const u=1-xo(p,i*.035,.68),g=i&1?1:-1;if(u>=1)continue;const x=g*u*(W+60),b=cl(u*10);c.fillStyle=N;c.fillRect(x-14*b,i*h-4*b,W+28*b,h+8*b);c.drawImage(ob,0,i*h,W,h,x,i*h,W,h+.6)}}
  else{const r=e*2000;c.drawImage(oa,0,0);c.save();c.beginPath();c.arc(CX2,540,r,0,7);c.clip();c.drawImage(ob,0,0);c.restore();if(e<1&&e>0){c.save();S[k].d(t);c.restore()}}}
const cv=document.getElementById('c'),main=cv.getContext('2d');let oc;
window.seek=(t,n=1,span=0)=>{main.globalAlpha=1;
  if(n===1){c=main;c.setTransform(1,0,0,1,0,0);draw(t);return}
  oc??=mk();const x=oc.getContext('2d');for(let i=0;i<n;i++){c=x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;draw((t+i*span/n)%DUR);main.globalAlpha=1/(i+1);main.drawImage(oc,0,0)}main.globalAlpha=1};
window.DUR=DUR;seek(0);
