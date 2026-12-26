// Prima metà del reel (0–15 s). Stesse convenzioni di shaders.ts.

// A — la pressa: una lastra scende e schiaccia la parola AMORE sulla sua testa
const A = `void main(){
  vec2 p=P();p.y-=b.x;float y0=a.w;vec4 tx=T(p);
  vec3 col=BONE*(1.-.10*length(p-vec2(.5,.9)));
  col=mix(col,RED*.55,T(p-vec2(.010,.012)).r*(1.-tx.r)*.55);
  col=mix(col,RED,tx.r);
  vec2 c=a.xy,u=psrc(p,c,a.z,uH);
  col=mix(col,col*.5,matte(uP,psrc(p-vec2(.025,.03),c,a.z,uH),4.)*.6);
  col=mix(col,grade(u),S(.5,.85,matte(uP,u,0.)));
  col*=1.-.55*S(.10,0.,p.y-y0)*step(y0,p.y)*step(.01,y0);
  vec3 sl=INK*(1.+.6*S(.012,.0,y0-p.y))+vec3(.02)*vn(p*vec2(9,160));
  col=mix(col,sl,S(.0008,-.0008,p.y-y0)*step(.001,y0));
  col=mix(col,BONE,tx.g);col=mix(col,RED,tx.b);O=vec4(col,1);}`;

// B — sognare in grande: volo dentro le nuvole
const B = `
float fb3(vec2 q){return (vn(q)*.55+vn(q*2.1+4.)*.28+vn(q*4.3+9.)*.13+vn(q*8.7+2.)*.05)/1.01;}
void main(){
  vec2 p=P();p.x+=a.w;vec2 s=vec2(.5,.80);
  float r=length(p-s);
  vec3 sky=mix(vec3(1.,.42,.16),VIO*1.25,S(.1,.85,r));sky=mix(sky,INK*1.4,S(.7,1.35,r));
  sky=mix(sky,vec3(1.,.70,.30),S(.17,.165,r));sky+=vec3(1.,.5,.2)*.35*S(.6,.1,r);
  vec3 col=mix(INK,sky,a.x);vec4 tx=T(P()+vec2(a.w,0));
  float hole=.34*exp(-r*r*5.);
  for(int i=0;i<6;i++){                                  // dal banco più lontano al più vicino
    float k=(float(i)+fract(a.y*6.))/6.,id=float(i)-floor(a.y*6.),sc=mix(3.4,.42,pow(k,.6));
    vec2 q=(p-s)*sc*vec2(.8,1.25)+vec2(id*3.71,id*1.93);
    vec2 up=normalize(s-p+vec2(0,-.25))*.16;
    float d=fb3(q*1.35),e=fb3(q*1.35+up);
    float al=S(.50,.60,d-hole)*S(0.,.25,k)*S(1.,.72,k);
    float li=S(-.10,.16,d-e);
    vec3 cc=mix(mix(VIO*1.5,vec3(.80,.20,.26),S(.9,.1,r)),mix(vec3(1.,.55,.36),BONE,li),li);
    cc=mix(sky,cc,mix(.55,1.,k));
    if(i==4){col=mix(col,col*.5,T(P()+vec2(a.w,0)-vec2(.010,.013)).r*.8);col=mix(col,BONE,tx.r);}
    col=mix(col,cc,al*a.x*mix(1.,.8,step(3.5,float(i))));}
  col=mix(col,INK,T(P()+vec2(a.w,0)-vec2(.008,.011)).g*.75);
  col=mix(col,BONE,tx.g);O=vec4(col,1);}`;

// C — il treno: carrozze in frenata, lui a ogni finestrino; poi si trova davanti sé stesso
const C = `
float rr(vec2 q,vec2 h,float r){q=abs(q)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
  vec2 p=P();float X=a.x+p.x,k=floor(X),x=X-k;   // carrozza k, posizione dentro
  float end=a.y; if(X>end){O=vec4(0);return;}
  vec3 body=RED*(1.-.16*S(.2,1.7,p.y));
  body=mix(body,BONE,S(.004,.0,abs(p.y-1.40)-.010));body=mix(body,INK,S(1.602,1.606,p.y));
  body*=1.-.28*S(.006,.0,abs(x-.0)-.0)-.28*S(.006,.0,abs(x-1.));
  vec2 wc=vec2(.5,.90),wh=vec2(.445,.435);float d=rr(vec2(x,p.y)-wc,wh,.07);
  vec3 col=body;
  col=mix(col,INK,S(.022,.018,d));
  if(d<.002){
    // notte che corre fuori
    vec2 q=vec2(p.x+a.x*.35+a.z*.9,p.y);vec3 n=mix(VIO*1.7,vec3(1.,.42,.2)*.95,S(.5,1.35,p.y));
    float h=.93+.20*h1(vec2(floor(q.x*9.),3.));n=mix(n,VIO*.5,S(h-.004,h+.004,p.y));
    vec2 g=fract(q*vec2(45.,38.))-.5;float li=step(.55,h1(floor(q*vec2(45.,38.))))*step(h+.02,p.y);
    n+=vec3(1.,.72,.35)*li*S(.32,.2,max(abs(g.x),abs(g.y)))*.85;
    bool two=k==a.w;
    float lx=x;if(two)lx=.5-abs(x-.5);
    vec2 c=two?vec2(.265,.66):vec2(.5,.60);float s=two?.25:.33;
    vec2 u=psrc(vec2(lx,p.y),c,s,uH);
    float m=S(.5,.85,matte(uP,u,0.));
    vec3 g2=grade(u);
    n=mix(n,g2,m);
    if(two)n=mix(n,BONE,S(.004,.002,abs(x-.5))*.8);
    n+=.10*S(.05,.0,abs(fract((x+p.y*.55)*1.3)-.5)-.09)*(1.-m*.7); // riflesso sul vetro
    col=mix(col,n,S(.001,-.001,d));}
  vec4 tx=T(p);col=mix(col,INK,T(p-vec2(.007,.009)).g*.6);col=mix(col,BONE,tx.g);O=vec4(col,1);}`;

// D — sulle sue gambe: le lettere allungano le gambe e si alzano
const D = `void main(){
  vec2 p=P();float base=a.x,fl=a.y;
  vec3 col=BONE*(1.-.08*length(p-vec2(.5,.9)));
  float sw=(p.y-base)/max(fl-base,.01);
  vec2 q=p;if(p.y>base){float id=floor(p.x*9.);q=vec2(p.x-a.z*sin(t*15.+id*2.1)*.035*sw*(1.-.2*sw),base-.004);}
  float lift=1.;
  vec4 tx=T(q);float g=tx.g*step(p.y,fl);
  // ombra lunga a terra
  if(p.y>fl){vec2 r=vec2(p.x-(p.y-fl)*.9,base-.004);col=mix(BONE*.93,RED*.9,1.);col=mix(col,RED*.42,T(r).g*S(1.778,fl,p.y));}
  col=mix(col,RED,T(p-vec2(.012,.012)).g*(1.-g)*step(p.y,base));
  if(p.y<=fl)col=mix(col,INK,g);
  col=mix(col,INK,T(p).r);
  float w=.012*sin(p.x*17.+t*20.)*S(0.,.4,a.w);
  col=mix(col,INK,S(-.002,.002,p.y-(1.80-1.86*a.w)-w)*step(.001,a.w));
  O=vec4(col,1);}`;

// E — notte d'eccesso: palla a specchi
const E = `void main(){
  vec2 p=P(),c=vec2(.5,a.z);float R=a.x;vec2 q=(p-c)/R;float r=length(q);
  vec3 col=mix(vec3(.10,.03,.20),INK,S(.3,1.3,length(p-c)));
  float an=atan(p.y-c.y,p.x-c.x),d=length(p-c);
  // fasci e macchie di luce che ruotano nella stanza
  float ry=pow(max(0.,sin(an*9.+t*1.7))*max(0.,sin(an*5.-t*1.1)),2.);
  col+=mix(RED,VIO*2.6,.5+.5*sin(an*3.+t))*ry*.55*S(1.5,.2,d);
  vec2 g=vec2(an*4.6+t*1.5,(log(d+.05))*4.2);vec2 id=floor(g),f=fract(g)-.5;
  float sp=S(.36,.22,length(f*vec2(1.,1.15)))*step(.45,h1(id+3.));
  col+=mix(mix(RED,BONE,step(.6,h1(id))),VIO*3.,step(.7,h1(id+7.)))*sp*.62;
  if(r<1.){
    vec3 n=vec3(q.x,-q.y,sqrt(max(0.,1.-r*r)));n.yz=rot(-.28)*n.yz;
    float la=asin(clamp(n.y,-1.,1.)),rows=17.,ro=floor(la*rows/3.14159),lc=(ro+.5)*3.14159/rows;
    float cn=max(4.,floor(34.*cos(lc))),lo=(atan(n.x,n.z)+t*1.25)*cn/6.28318;
    vec2 fc=vec2(fract(lo),fract(la*rows/3.14159)),ci=vec2(floor(lo),ro);
    float rn=h1(ci),r2=h1(ci+5.);
    float lon=(ci.x+.5)*6.28318/cn-t*1.25;vec3 fn=vec3(cos(lc)*sin(lon),sin(lc),cos(lc)*cos(lon));
    fn=normalize(fn+(vec3(rn,r2,.5)-.5)*.16);
    vec3 rf=reflect(vec3(0,0,-1),fn);
    float hi=pow(max(dot(rf,normalize(vec3(-.5,.7,.55))),0.),14.),h2=pow(max(dot(rf,normalize(vec3(.8,-.1,.5))),0.),9.),h3=pow(max(dot(rf,normalize(vec3(-.8,-.5,.3))),0.),7.);
    vec3 m=vec3(.10,.07,.13)+BONE*hi*2.2+RED*h2*1.7+VIO*3.4*h3+.22*BONE*step(.8,r2)*max(fn.z,0.);
    float gr=S(.0,.07,fc.x)*S(1.,.93,fc.x)*S(0.,.07,fc.y)*S(1.,.93,fc.y);
    m*=mix(.12,1.,gr);m*=mix(1.,.35,S(.7,1.,r));
    col=mix(col,m,S(1.,.992,r));}
  vec4 tx=T(p);
  float e1=T(p+vec2(.016*sin(t*13.),.020)).b,e2=T(p-vec2(.016*sin(t*13.),.020)).b,e3=T(p+vec2(.0,.044)).b;
  col=mix(col,VIO*2.2,e3);col=mix(col,RED,max(e1,e2));
  col=mix(col,INK,T(p-vec2(.008,.011)).g*.75);
  col=mix(col,BONE,max(tx.g,tx.b));col=mix(col,INK*1.6,a.y);O=vec4(col,1);}`;

// F — tabellone a palette: LEI diventa PADRE
const F = `
uniform float t1[5],t2[5];
void main(){
  vec2 p=P();float sg=p.x<.5?-1.:1.;p.x-=sg*a.x; if(a.x>0.&&(sg<0.?p.x>.5:p.x<.5)){O=vec4(0);return;}
  p=(p-vec2(.5,.889))/a.y+vec2(.5,.889);
  vec2 o=vec2(.02,.115),cs=vec2(.192,.31),g=(p-o)/cs,id=floor(g),f=fract(g);
  vec3 col=INK*.8;
  if(id.x>=0.&&id.x<5.&&id.y>=0.&&id.y<5.){
    int r=int(id.y);float dl=id.x*.018,D=.15;float s1=clamp((t-t1[r]-dl)/D,0.,1.),s2=clamp((t-t2[r]-dl)/D,0.,1.);
    bool B2=s2>0.;float pr=B2?s2:s1;float th=pr*3.14159,cth=abs(cos(th));
    vec2 q=(f-.5)*2.;                       // -1..1, y verso il basso
    bool top=q.y<0.;float ay=abs(q.y);bool fold=(top&&pr<.5)||(!top&&pr>.5);
    bool neu=top;float yy=q.y,sh=1.;
    if(top&&pr<.5){if(ay<cth){neu=false;yy=q.y/max(cth,.02);sh=mix(.35,1.,cth);}else{neu=true;sh=mix(1.,.55,cth);}}
    if(!top){if(pr>.5&&ay<cth){neu=true;yy=q.y/max(cth,.02);sh=mix(1.35,1.,cth);}else{neu=false;sh=mix(1.,.6,S(0.,.5,pr)*step(pr,.5));if(pr>=1.)neu=true;}}
    if(pr>=1.){neu=true;yy=q.y;sh=1.;}
    vec2 sp=o+(id+vec2(f.x,yy*.5+.5))*cs;vec4 tx=T(sp);
    int st=B2?(neu?2:1):(neu?1:0);
    float gl=st==2?tx.g:st==1?tx.r:0.;
    bool hot=(st==1&&r==3)||(st==2&&r==4);
    vec3 pl=hot?RED:INK*2.6+.02;
    vec3 k=mix(pl,BONE,gl)*sh;
    k*=1.-.75*S(.030,.018,ay)-.12*S(.0,1.,-q.y)*0.;
    vec2 e=abs(q);float ed=S(.95,.93,e.x)*S(.965,.95,e.y);
    k+=.05*S(.9,.95,ay)*step(q.y,0.);
    col=mix(col,k,ed);}
  O=vec4(col,1);}`;

// G — nessun permesso: le porte si spalancano una dopo l'altra, in fondo c'è lui
const G = `
vec3 dc(float k){float m=mod(k,3.);return m<.5?RED:m<1.5?BONE:VIO*1.6;}
void main(){
  vec2 p=P(),q=p-vec2(.5,.80);float cam=a.x;vec3 col;bool hit=false;
  vec2 HB=vec2(.42,.66);
  for(int i=0;i<7;i++){
    float k=float(i),d=(k+1.-cam)*.55;if(d<.03)continue;
    vec2 w=q*d*1.0;float x=abs(w.x),y=w.y;
    float fg=exp(-d*.20);
    if(x>HB.x||y<-HB.y||y>HB.y+.12){ // parete
      vec3 c=dc(k)*.80;float e=max(x-HB.x,max(-y-HB.y,y-HB.y-.12));
      c=mix(BONE*.95,c,S(.030,.034,e));if(e<.034&&mod(k,3.)==1.)c=INK;
      col=c*fg*(1.-.22*S(.4,1.6,length(w)));hit=true;break;}
    float op=S(2.15,1.15,k+1.-cam);op=1.-(1.-op)*(1.-op);float th=op*1.42;
    float ax=abs(q.x)*1.0,e=HB.x*sin(th)*.55;
    float s=(HB.x-ax*d)/(ax*e+HB.x*cos(th));
    if(s>0.&&s<1.){float Z=d+e*s;float yy=q.y*Z;
      if(yy>-HB.y&&yy<HB.y+.12){vec2 f=vec2(s,(yy+HB.y)/(2.*HB.y+.12));
        vec3 c=dc(k+1.);vec2 pn=abs(fract(vec2(f.x,f.y*2.))-.5);float bx=max(pn.x-.36,pn.y-.40);
        c*=1.-.28*S(.012,.0,abs(bx));c*=1.-.10*step(bx,0.);
        c=mix(c,INK,S(.035,.028,length((f-vec2(.90,.52))*vec2(1.,3.4))));
        col=c*mix(1.,.45,sin(th))*fg;hit=true;break;}}
  }
  if(!hit){float dz=max(6.6-cam,.0)*.55+1.;
    vec2 z=(p-vec2(.5,.80))*dz+vec2(.5,.80);
    col=mix(RED*1.02,RED*.62,S(.2,1.2,length(z-vec2(.5,.75))));
    float ra=atan(z.y-.75,z.x-.5);col=mix(col,vec3(1.,.42,.18),.45*step(0.,sin(ra*12.+t*1.5))*S(1.3,.2,length(z-vec2(.5,.75))));
    vec2 u=psrc(z,a.yz,a.w,uH);col=mix(col,col*.5,matte(uP,psrc(z-vec2(.02,.025),a.yz,a.w,uH),4.)*.6);
    col=mix(col,grade(u),S(.5,.85,matte(uP,u,0.)));col=mix(col,INK,S(1.08,1.36,z.y)*.97);}
  vec4 tx=T(p);col=mix(col,INK,max(T(p-vec2(.008,.011)).g,T(p-vec2(.015,.020)).g)*.85);col=mix(col,BONE,tx.g);
  O=vec4(col,1);}`;

// H — da specchio: riflesso sull'acqua, poi griglia di specchi, poi di nuovo lui
const HH = `
vec3 rays(vec2 p){vec3 c=mix(RED*1.02,RED*.62,S(.2,1.2,length(p-vec2(.5,.75))));float r=atan(p.y-.75,p.x-.5);
  return mix(c,vec3(1.,.42,.18),.45*step(0.,sin(r*12.+t*1.5))*S(1.3,.2,length(p-vec2(.5,.75))));}
vec3 him(vec3 col,vec2 p,vec2 c,float s){vec2 u=psrc(p,c,s,uH);return mix(col,grade(u),S(.5,.85,matte(uP,u,0.)));}
void main(){
  vec2 p=P();vec3 col;float rk=a.x,kr=length(p-vec2(.5,.889));
  float ed=rk;
  if(kr>ed){ // specchio d'acqua
    float wl=1.075,dp=max(p.y-wl,0.);vec2 q=p;vec3 tint=vec3(1);float refl=step(wl,p.y);
    if(refl>.5){q.y=wl-dp*mix(1.,.86,1.);q.x+=(.004+.045*dp)*sin(p.y*70./(1.+dp*3.)-t*9.)*b.x+.02*dp*sin(p.y*21.+t*5.);tint=vec3(.60,.42,.72);}
    col=mix(rays(q),VIO*1.5,b.y);col=him(col,q,b.zw,.335);
    vec4 tx=T(q);col=mix(col,INK,T(q-vec2(.008,.011)).r*.8);col=mix(col,BONE,tx.r);
    col*=tint;col+=BONE*.5*S(.004,.001,abs(p.y-wl));
  }else{ // griglia di specchi: ogni riquadro ribalta il precedente, come file di banchi
    vec2 z=(p-vec2(.5,.93))*a.z,id=floor(z+.5),l=z-id;
    float odd=mod(id.x+id.y,2.);if(odd>.5)l.x=-l.x;
    float m=mod(id.x+id.y*2.+9.,4.);vec3 bg=m<.5?RED:m<1.5?VIO*1.7:m<2.5?BONE:vec3(1.,.55,.12);
    vec2 q=l+.5;col=bg*(1.-.18*length(l));
    vec2 c=vec2(.5,.155);vec2 u=psrc(q,c,.355,uH);
    col=mix(col,col*.5,matte(uP,psrc(q-vec2(.03,.03),c,.355,uH),4.)*.6);
    col=mix(col,grade(u),S(.5,.85,matte(uP,u,0.)));
    vec2 e=.5-abs(l);col=mix(col,INK,S(.016,.012,min(e.x,e.y)));
    col=mix(col,BONE,S(.012,.006,abs(kr-ed)));
  }
  vec4 tx=T(p);
  col=mix(col,INK,max(T(p-vec2(.008,.011)).g,T(p-vec2(.016,.022)).g)*.9);col=mix(col,BONE,tx.g);
  O=vec4(col,1);}`;

export const SHOTS2: Record<string, string> = {A, B, C, D, E, F, G, HH};
