// Tutte le inquadrature del reel sono shader a schermo intero.
// Coordinate: p = (x 0..1, y 0..1.778) con y verso il basso, unità = larghezza del quadro.
export const VS = `#version 300 es
void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`;

export const COMMON = `#version 300 es
precision highp float;precision highp sampler2D;
out vec4 O;
uniform vec2 uR;uniform float t;          // t = secondi del reel
uniform sampler2D uT;                      // testo: R dietro, G davanti, B extra
uniform sampler2D uP;uniform vec3 uH;      // cantante (colore | maschera) e testa (x, y, larghezza)
uniform vec4 a,b;                          // parametri della singola inquadratura
const vec3 INK=vec3(.035,.03,.04),BONE=vec3(.945,.9,.82),RED=vec3(1.,.235,.07),VIO=vec3(.2,.09,.42);
#define S smoothstep
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 q){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*vn(q);q=q*2.03+7.1;w*=.5;}return s;}
vec2 P(){return vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uR.x;}
vec4 T(vec2 p){return texture(uT,p/vec2(1,1.77778));}
mat2 rot(float x){float c=cos(x),s=sin(x);return mat2(c,-s,s,c);}
float out3(float x){x=1.-clamp(x,0.,1.);return 1.-x*x*x;}
float expo(float x){x=clamp(x,0.,1.);return x>=1.?1.:1.-pow(2.,-10.*x);}
// c = dove sta la cima della testa, s = larghezza della testa a schermo.
// I fotogrammi sono gia' ritagliati attorno alla testa: x da -1.45 a 1.45 teste, y da -.35 a 3.1.
vec2 psrc(vec2 p,vec2 c,float s,vec3 H){vec2 q=(p-c)/s;return vec2((q.x+1.45)/2.9,(q.y+.35)/3.45);}
float matte(sampler2D P_,vec2 u,float lod){
  float e=S(.0,.03,u.x)*S(1.,.97,u.x)*step(0.,u.y);
  return textureLod(P_,vec2(.5+clamp(u.x,.003,.997)*.5,min(u.y,.985)),lod>0.?lod+1.:0.).g*e;}
// colore naturale, luminoso: lui si deve vedere bene
vec3 grade(vec2 u){
  vec3 c=texture(uP,vec2(clamp(u.x,.003,.997)*.5,min(u.y,.985))).rgb;
  c=pow(c,vec3(.88))*1.38;c=c/(1.+max(c-.72,0.)*.55);
  float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.10);
  return clamp(c+vec3(.012,.010,.020),0.,1.);}
`;

const S1 = `void main(){
  vec2 p=P(),c=a.xy;float s=a.z;
  vec3 col=RED*(1.02-.1*length(p-vec2(.5,.7)));
  vec4 tx=T(p);
  // ombra netta delle scritte dietro
  col=mix(col,RED*.52,T(p-vec2(.012,.014)).r*(1.-tx.r));
  col=mix(col,BONE,tx.r);
  // ombra del corpo sulle scritte
  vec2 u=psrc(p,c,s,uH);
  float sh=matte(uP,psrc(p-vec2(.03,.035)*s*2.,c,s,uH),4.);
  col=mix(col,col*.42,sh*.75);
  float m=S(.5,.88,matte(uP,u,0.));
  vec3 k=grade(u);
  col=mix(col,k,m);
  col=mix(col,INK,S(1.20,1.62,p.y)*.93*b.x);
  col=mix(col,INK,b.y);
  col=mix(col,INK*1.2,T(p-vec2(.008,.012)).g*.7);
  col=mix(col,BONE,tx.g);
  O=vec4(col,1);}`;

const ENV = `
vec3 env(vec3 r){ // studio: fondo caldo scuro, due softbox
  vec3 c=mix(vec3(.02,.015,.03),vec3(.16,.05,.1),S(-.4,1.,r.y));
  float k=S(.5,.62,r.y)*S(.62,.5,abs(r.x+.25))*step(0.,-r.z+.9);c+=BONE*1.5*k;
  float s2=S(.7,.8,r.x)*S(.55,.45,abs(r.y-.05));c+=vec3(1.,.62,.45)*1.1*s2;
  c+=VIO*1.6*S(.55,.95,-r.x);return c;}
`;

const S2 = ENV + `
uniform vec4 uB[9];uniform vec3 uCam;
float smin(float A,float B,float k){float h=max(k-abs(A-B),0.)/k;return min(A,B)-h*h*k*.25;}
float map(vec3 q){float d=1e3;for(int i=0;i<9;i++)d=smin(d,length(q-uB[i].xyz)-uB[i].w,a.x);return d;}
void main(){
  vec2 p=P(),q=(p-vec2(.5,.889))*vec2(1,-1);
  vec3 ro=vec3(uCam.xy,uCam.z),rd=normalize(vec3(q,-1.5));
  vec3 bg=mix(INK,vec3(.13,.03,.05),S(1.1,.0,length(p-vec2(.5,.75))));
  vec4 tx=T(p);float z=max(0.,ro.z-1.1),d;bool hit=false;
  for(int i=0;i<48;i++){d=map(ro+rd*z);if(d<.0015){hit=true;break;}z+=d*.92;if(z>ro.z+1.6)break;}
  vec3 col=bg;float hz=-9.;
  if(hit){vec3 x=ro+rd*z;hz=x.z;vec2 e=vec2(.0012,-.0012);
    vec3 n=normalize(e.xyy*map(x+e.xyy)+e.yyx*map(x+e.yyx)+e.yxy*map(x+e.yxy)+e.xxx*map(x+e.xxx));
    float f=pow(1.-max(dot(n,-rd),0.),4.),l=max(dot(n,normalize(vec3(-.5,.8,.6))),0.);
    float ao=clamp(.5+.5*n.y+.25,0.,1.);
    col=RED*(.16+.95*l)*ao+vec3(.5,.02,.08)*.35*max(-n.y,0.);
    col+=env(reflect(rd,n))*(.13+.85*f);
    col+=RED*.4*pow(max(dot(n,-rd),0.),2.)*.4;}
  // R: dietro al piano z=0 (coperto dalle gocce davanti), G: sempre davanti
  float occ=S(-.03,.03,hz);
  col=mix(col,BONE,tx.r*(1.-occ));
  col=mix(col,BONE,tx.g);
  col=mix(col,RED,a.y);
  O=vec4(col,1);}`;

const S3 = `
float hole(float k,vec2 p,float lod,out float sc){
  sc=exp((a.x-k)*.62);vec2 q=(p-vec2(.5,.80))/sc;q*=rot(sin(k*1.7)*.1);
  vec2 g=(q+vec2(0,.2))/.3;float gy=g.y;g.y=min(g.y,1.62);
  return matte(uP,vec2((g.x+1.45)/2.9,(g.y+.35)/3.45),lod+2.*S(1.,1.6,gy));}
vec3 pal(float k){float m=mod(k,4.);return m<.5?RED:m<1.5?INK*1.6:m<2.5?VIO*1.15:vec3(.62,.06,.05);}
void main(){
  vec2 p=P();float k0=floor(a.x)-4.,sc;vec3 col=INK;bool done=false;
  for(int i=0;i<15;i++){
    float k=k0+float(i);float h=hole(k,p,2.6,sc);
    if(sc>40.)continue;
    if(h<.5||i==14){
      float s2,sd=0.;
      vec3 c=pal(k);if(k>=a.y)c=BONE;
      // ombra lasciata dalla sagoma precedente
      sd=1.-hole(k-1.,p-vec2(.018,.026)*sc,4.5,s2);
      float fg=exp(-max(k-a.x,0.)*.24);
      c*=mix(1.,.28,clamp(sd*1.3,0.,1.)*(k>=a.y?.55:1.));
      c=mix(k>=a.y?BONE*.72:INK,c,k>=a.y?1.:fg);
      c+=c*.5*S(.5,.42,h)*S(.3,.45,h); // bordo in luce
      col=c;done=true;break;}
  }
  vec4 tx=T(p);
  col=mix(col,INK,max(T(p-vec2(.008,.01)).g,T(p-vec2(.016,.02)).g)*.85);
  col=mix(col,BONE,tx.g);
  O=vec4(col,1);}`;

const S4 = `
uniform sampler2D uD;
vec3 voro(vec2 q){vec2 n=floor(q),f=fract(q),mg,mr;float md=8.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),o=h2(n+g),r=g+o-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),o=h2(n+g),r=g+o-f;
    if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}
  return vec3(md,n+mg);}
float word(vec2 p){vec2 u=(p-vec2(.03,.56))/vec2(.94,.70);u=(u-.5)/a.z+.5;
  if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))return -.03;
  return (texture(uD,u).r-.502)*.085*.94;}
float gW;
float height(vec2 p,out float crack,out float cut){
  vec2 w=p+.035*vec2(fbm(p*6.),fbm(p*6.+9.));
  vec3 v=voro(w*4.6);float grow=S(0.,.25,a.x*1.9-length(p-vec2(.5,.9))+.12*fbm(p*9.));
  float wd=.012*grow+a.y;
  crack=S(wd,wd*.25,v.x)*step(.0001,wd);
  float d=word(p+.004*(fbm(p*40.)-.5));
  cut=S(-.002,.012,d)*S(0.,.12,a.w*1.3-p.x);
  gW=S(-.001,.001,d)*S(0.,.12,a.w*1.3-p.x);
  return .010*fbm(p*9.)+.0035*fbm(p*70.)-.03*crack-.026*cut+.004*S(-.02,0.,d)*a.w;}
void main(){
  vec2 p=P();p=(p-vec2(.5,.9))/b.x+vec2(.5,.9);
  float ck,ct,x1,x2;float h=height(p,ck,ct);
  // frantumi: ogni cella si ritira verso il proprio centro
  vec2 w=p+.035*vec2(fbm(p*6.),fbm(p*6.+9.));vec3 v=voro(w*4.6);
  float gone=S(0.,.02,a.y*1.25+(h1(v.yz)-.5)*.25*S(0.,.1,a.y)-v.x)*step(.002,a.y);
  float e=.0022;
  float hx=height(p+vec2(e,0),x1,x2),hy=height(p+vec2(0,e),x1,x2);
  height(p,x1,x2);
  vec3 n=normalize(vec3((h-hx)/e,(h-hy)/e,1.));
  vec3 L=normalize(vec3(cos(b.y),sin(b.y),.62));
  float l=max(dot(n,L),0.);
  vec3 col=BONE*(.24+1.08*l);
  col=mix(col,col*vec3(.86,.78,.8),fbm(p*3.)*.5);
  float in_=max(ct,ck);
  vec3 hot=mix(vec3(.55,.03,.02),RED*1.25,S(.45,1.,in_));hot=mix(hot,vec3(1.,.72,.35),S(.86,1.,in_)*b.z*.65);
  col=mix(col,hot,S(.25,.75,in_));
  col+=RED*b.z*.16*S(.03,-.02,-word(p)-.03);
  vec4 tx=T(P());col=mix(col,INK,tx.r);
  O=vec4(col,1)*(1.-gone);}`;

const S5 = `void main(){
  vec2 p=P();vec2 c=a.xy;float s=a.z;
  vec2 u=psrc(p,c,s,uH);
  float e=.01;
  float h=matte(uP,u,4.6)*.4+matte(uP,u,3.)*.6;
  float hx=matte(uP,u+vec2(e*3.,0),5.)-matte(uP,u-vec2(e*3.,0),5.),hy=matte(uP,u+vec2(0,e*2.6),5.)-matte(uP,u-vec2(0,e*2.6),5.);
  float body=S(1.75,1.2,p.y);
  vec2 q=p+vec2(hx,hy)*.17*b.x; // rifrazione
  float amp=b.x*body;
  float F=21.;
  float y=q.y*F+h*2.4*amp+.35*sin(q.x*5.+t*4.)*(.35+b.x)-t*3.2;
  vec4 tx=T(p);
  float yt=(p.x*.62-p.y)*F*1.75+t*5.;
  float w1=fwidth(y)*.8,w2=fwidth(yt)*.8;
  float duty=b.y;
  float l1=S(duty+w1,duty-w1,abs(fract(y)-.5)*2.);
  vec3 col=mix(INK,BONE,l1);
  // luce radente sul corpo invisibile
  col*=1.-.5*amp*S(.15,.75,abs(hx))*step(.01,h);
  col=mix(col,BONE,.55*amp*S(.35,.9,-hx-hy*.4));
  // la parola esiste solo come linee che vanno nell'altro verso
  float l2=S(.15+w2,.15-w2,abs(fract(yt)-.5)*2.);
  vec3 ct=mix(RED,INK,l2*a.w);
  col=mix(col,INK,max(T(p-vec2(.008,.010)).g,T(p+vec2(.003,.003)).g));
  col=mix(col,ct,tx.g);
  col=mix(col,INK,b.w);
  O=vec4(col,1);}`;

const S6 = `void main(){vec2 p=P();vec4 tx=T(p);
  vec3 c=mix(INK,vec3(.2,.02,.03),a.x*S(.75,.0,length(p-vec2(.5,.68))));
  O=vec4(c,1);}`;
const S6T = `void main(){vec2 p=P();vec4 tx=T(p);float k=max(T(p-vec2(.008,.012)).g*.8,0.);
  float A=max(tx.g,k);O=vec4(mix(INK,BONE,tx.g)*A,A);}`;
export const VSP = `#version 300 es
precision highp float;uniform vec2 uR;uniform float t;uniform vec4 a,b;out vec4 C;
float h(uint k){uint x=uint(gl_VertexID)*7u+k;x=x*747796405u+2891336453u;x=((x>>((x>>28u)+4u))^x)*277803737u;x=(x>>22u)^x;return float(x>>8u)/16777216.;}
float ex(float x){x=clamp(x,0.,1.);return x<.5?8.*x*x*x*x:1.-pow(-2.*x+2.,4.)*.5;}
void main(){float r1=h(1u),r2=h(2u),r3=h(3u),r4=h(4u);
  // partenza: le stesse righe orizzontali della scena prima
  float row=floor(r2*37.);vec3 A=vec3((r1-.5)*2.2,.889-(row+.5)/21.,0.);
  // arrivo: volume di un cuore
  float an=r1*6.28318,z=r3*2.-1.;float sh=sqrt(1.-z*z);float rr=mix(1.,sqrt(r4),step(.72,r2));
  vec3 B=vec3(16.*sin(an)*sin(an)*sin(an),13.*cos(an)-5.*cos(2.*an)-2.*cos(3.*an)-cos(4.*an)+2.,0.)*.0262*sh*rr;B.z=z*.22*rr;
  B*=1.+a.y*(.12+.1*r4);
  float ca=cos(a.z),sa=sin(a.z);B.xz=mat2(ca,-sa,sa,ca)*B.xz;
  float k=ex(a.x*1.5-r4*.5);
  vec3 M=mix(A,B+vec3(0,.21,0),k);
  float sw=sin(k*3.14159);M+=sw*.35*vec3(sin(r3*20.+k*4.),cos(r4*17.+k*3.),sin(r1*23.));
  vec3 D=normalize(B+vec3(.0001,0,.05));M+=D*a.w*(.4+2.6*r4*r4)+vec3(0,0,a.w*1.1*r3);
  float w=1.8-M.z;if(w<.05){gl_Position=vec4(9);return;}
  vec2 q=M.xy*1.8/w;gl_Position=vec4(q*2.,0,1);gl_Position.y=q.y*2./1.77778;
  float co=abs(M.z-.05)*1.6*b.x+.0;float sz=(2.3+co*13.+a.w*8.*r4)*1.8/w;
  gl_PointSize=max(sz*uR.x/1080.,1.);
  float lum=min(1.,5./(sz*sz*.35+1.5));
  vec3 c=mix(vec3(1.,.235,.07),vec3(.945,.9,.82),step(.68,r2)*.9+.1*r4);
  float front=mix(.35,1.,smoothstep(-.3,.25,M.z));
  C=vec4(c*lum*mix(2.6,front,k),b.y);}`;
export const FSP = `#version 300 es
precision highp float;in vec4 C;out vec4 O;void main(){vec2 d=gl_PointCoord-.5;float m=smoothstep(.5,.32,length(d));O=vec4(C.rgb*m*C.a*.62,0.);}`;

const S7 = `
uniform sampler2D uF,uV,uV0;
void main(){
  vec2 p=P(),uv=p/vec2(1,1.77778);
  float rad=a.x+.03*fbm(p*7.+t)*step(.001,a.x);
  float A=S(rad,rad-.006,length(p-vec2(.5,.68)));
  vec2 D=(texture(uF,uv).rg);
  float e=.004;
  float d=D.x+D.y,gx=dot(texture(uF,uv+vec2(e,0)).rg,vec2(1))-d,gy=dot(texture(uF,uv+vec2(0,e)).rg,vec2(1))-d;
  // il testo è trasportato dal fluido (mappa di spostamento della simulazione)
  vec2 dv=(texture(uV,uv).rg-texture(uV0,uv).rg)*vec2(1,1.77778)*a.y;
  float tx=(1.-S(.75,1.,a.z))*T(p+dv+vec2(gx,gy)*.02).g;
  float gr=fbm(p*vec2(180,60));
  vec3 col=BONE*(.96+.06*gr);
  // colori di un livido: giallo-verde ai bordi, poi rosso, viola, blu notte
  float x=clamp(D.x*1.05+a.z,0.,1.),y=clamp(D.y,0.,1.);
  vec3 r1=mix(BONE,vec3(.80,.72,.30),S(.02,.18,x));r1=mix(r1,vec3(.78,.2,.2),S(.15,.4,x));r1=mix(r1,vec3(.36,.17,.74),S(.36,.66,x));r1=mix(r1,vec3(.27,.11,.6),S(.8,1.,x));
  vec3 r2=mix(BONE,vec3(.95,.62,.4),S(.02,.2,y));r2=mix(r2,RED,S(.2,.55,y));r2=mix(r2,vec3(.6,.05,.12),S(.6,1.,y));
  col*=(r1/BONE)*(r2/BONE);
  float dk=S(.42,.62,x)+S(.75,.95,y)*.0;
  float sp=pow(max(0.,dot(normalize(vec3(-gx*5.,-gy*5.,.35)),normalize(vec3(-.5,-.6,.5)))),18.);
  col+=sp*.3*S(.1,.5,d)*(1.-a.z);
  col=mix(col,mix(INK,BONE,S(.12,.0,abs(x-.5))*.9),tx);
  col=mix(col,VIO*1.25,S(.7,1.1,a.z));
  O=vec4(col,1)*A;}`;

const S8 = ENV + `
uniform mat3 uA,uBm;uniform vec4 uPa,uPb;
float to(vec3 q,float R,float r){return length(vec2(length(q.xy)-R,q.z))-r;}
vec2 map(vec3 x){float A=to(uA*(x-uPa.xyz),uPa.w,a.x),B=to(uBm*(x-uPb.xyz),uPb.w,a.x);return A<B?vec2(A,0):vec2(B,1);}
void main(){
  vec2 p=P(),q=(p-vec2(.5,.889))*vec2(1,-1);
  vec3 ro=vec3(0,0,a.y),rd=normalize(vec3(q,-1.5));
  vec3 col=mix(VIO*1.25,vec3(.05,.015,.12),S(.1,1.1,length(p-vec2(.45,.75))));
  vec4 tx=T(p);float z=0.;vec2 d;float hz=-9.;bool hit=false;
  for(int i=0;i<60;i++){d=map(ro+rd*z);if(d.x<.0015){hit=true;break;}z+=d.x;if(z>ro.z+2.5)break;}
  vec3 L=normalize(vec3(-.45,.75,.6));
  if(hit){vec3 x=ro+rd*z;hz=x.z;vec2 e=vec2(.0012,-.0012);
    vec3 n=normalize(e.xyy*map(x+e.xyy).x+e.yyx*map(x+e.yyx).x+e.yxy*map(x+e.yxy).x+e.xxx*map(x+e.xxx).x);
    float sh=1.,s=.03;for(int i=0;i<16;i++){float k=map(x+n*.004+L*s).x;sh=min(sh,9.*k/s);s+=clamp(k,.03,.2);if(sh<.01||s>1.6)break;}
    sh=clamp(sh,0.,1.);
    float ao=clamp(map(x+n*.09).x/.09,0.,1.);
    vec3 al=d.y<.5?BONE:RED;
    float l=max(dot(n,L),0.)*sh,f=pow(1.-max(dot(n,-rd),0.),4.);
    col=al*(l*1.05+.1+.12*n.y)*mix(.35,1.,ao)+al*VIO*.9*ao*max(0.,-n.x+.3);
    col+=env(reflect(rd,n))*(.07+.6*f)*mix(.3,1.,sh);}
  float o=S(.185,.215,hz);
  // ombra dei bracci sulla parola
  float s=.02,sh=1.;vec3 x0=vec3(q*(ro.z-.2)/1.5,.2);if(tx.r>.01)for(int i=0;i<14;i++){float k=map(x0+L*s).x;sh=min(sh,10.*k/s);s+=clamp(k,.03,.2);}
  col=mix(col,BONE*mix(.4,1.,clamp(sh,0.,1.)),tx.r*(1.-o));
  col=mix(col,BONE,tx.g);
  col=mix(col,INK,a.z);
  O=vec4(col,1);}`;

const S9 = `void main(){
  vec2 p=P(),c=a.xy;float s=a.z;vec2 L=vec2(b.x,b.y);
  float j=h1(gl_FragCoord.xy);float r=0.,w=1.,W=0.;vec2 dl=(L-p)*.72/26.;vec2 q=p+dl*j;
  for(int i=0;i<26;i++){float m=1.-S(.45,.8,matte(uP,psrc(q,c,s,uH),2.));r+=T(q).r*w*mix(1.,m,.85);W+=w;q+=dl;w*=.955;}
  r/=W;
  vec4 tx=T(p);
  float fg=.75+.5*fbm(p*4.+vec2(t*.6,-t));
  vec3 col=INK+(RED*1.05*S(.0,.55,r)+vec3(.9,.45,.12)*.35*S(.3,.8,r))*fg*b.z*.85;
  col*=1.-.55*T(p-vec2(.008,.01)).r;
  col=mix(col,vec3(1.,.95,.85)*mix(.16,1.15,b.z),tx.r);
  vec2 u=psrc(p,c,s,uH);float m=S(.5,.88,matte(uP,u,0.));
  float rim=S(.75,.2,matte(uP,u-vec2(0.,.022),2.5))+.5*S(.7,.2,matte(uP,u+vec2(.014,0),2.5))+.5*S(.7,.2,matte(uP,u-vec2(.014,0),2.5));
  vec3 k=grade(u)*mix(.45,1.,min(b.z*1.3,1.))+RED*.75*rim*b.z*S(1.35,.8,p.y);
  col=mix(col,k,m);
  col=mix(col,INK,S(1.45,1.78,p.y));
  O=vec4(col,1);}`;

const S10 = `
uniform sampler2D uD;
const vec2 HB=vec2(.5,.195);
float map(vec3 x){vec3 q=x-vec3(0,HB.y*a.w,0);q.y/=max(a.w,.05);
  vec2 bx=max(abs(q.xy)-HB,0.);float o=length(bx);
  vec2 u=vec2(q.x,-q.y)/(2.*HB)+.5;
  float d=-(texture(uD,clamp(u,0.,1.)).r*255.-128.)/3./1024.;
  d=max(d,0.)==0.?d:d;d=o>0.?max(o,d):d;
  vec2 w=vec2(d,abs(q.z)-.055);return min(max(w.x,w.y),0.)+length(max(w,0.));}
void main(){
  vec2 p=P(),q=(p-vec2(.5,.80))*vec2(1,-1);
  float pit=a.x,yaw=a.y,dist=a.z;
  vec3 tg=vec3(0,.12,.1);vec3 f=vec3(sin(yaw)*cos(pit),-sin(pit),-cos(yaw)*cos(pit));vec3 ro=tg-f*dist;
  vec3 r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);vec3 rd=normalize(f*1.75+r*q.x+up*q.y);
  vec3 L=normalize(vec3(b.x,b.y,-1.));
  float z=0.,d;float zf=rd.y<0.?-ro.y/rd.y:1e3;bool hit=false;
  // salto diretto al volume delle lettere
  z=max(0.,dist-.75);
  for(int i=0;i<64;i++){d=map(ro+rd*z);if(d<.0012){hit=true;break;}z+=d*.85;if(z>min(zf,dist+1.4))break;}
  vec3 al=RED,n=vec3(0,1,0),x;if(hit&&z<zf){x=ro+rd*z;vec2 e=vec2(.0016,-.0016);
    n=normalize(e.xyy*map(x+e.xyy)+e.yyx*map(x+e.yyx)+e.yxy*map(x+e.yxy)+e.xxx*map(x+e.xxx));al=BONE;}
  else x=ro+rd*zf;
  float sh=1.,s=.012;for(int i=0;i<46;i++){vec3 y=x+n*.004+L*s;if(y.y>.42||y.z<-.09&&L.z<0.)break;float k=map(y);sh=min(sh,k*26./s*max(s,.25));if(k<.0008){sh=0.;break;}s+=clamp(k*.8,.007,.09);}
  float l=max(dot(n,L),0.);
  vec3 col;
  if(al.x==RED.x&&al.y==RED.y){col=mix(INK*1.1,RED*1.05,clamp(sh,0.,1.));col*=1.-.25*S(1.2,3.,length(x.xz));}
  else col=al*(n.z>.6?vec3(1.):vec3(.5,.36,.36))*(.66+.35*n.y+.25*n.z)+al*l*sh*.85+RED*.28*max(0.,-n.y+.35)*step(x.y,.25);
  vec4 tx=T(p);col=mix(col,BONE,tx.g);
  col=mix(col,RED,b.z);
  O=vec4(col,1);}`;

const S11 = `
uniform sampler2D e1,e2,e3,e4,e5,e6;uniform vec3 g1,g2,g3,g4,g5,g6;
vec2 pc(float k){return vec2(.5+(mod(k,2.)<.5?1.:-1.)*(.10+.062*k)*a.x*step(.5,k),a.y-.085*k*a.x);}
void lay(inout vec3 c,sampler2D x,vec3 g,float k,vec2 p,vec3 cl){
  float s=a.z*(1.-.035*k*a.x);vec2 o=pc(k);
  float sd=matte(x,psrc(p-vec2(.014,.02),o,s,g),4.);c=mix(c,c*.35,sd*.7*step(k-.5,b.x));
  float m=S(.5,.88,matte(x,psrc(p,o,s,g),2.))*step(k-.5,b.x);c=mix(c,cl,m);}
void main(){
  vec2 p=P();float bd=floor(p.y*11.);
  p.x+=b.y*(mod(bd,2.)<.5?1.:-1.)*(1.+.5*h1(vec2(bd,3.)));
  bool off=b.y>0.&&(p.x<0.||p.x>1.);
  vec3 col=RED*(1.02-.1*length(p-vec2(.5,.7)));
  vec4 tx=T(p);
  col=mix(col,INK,tx.r);
  lay(col,e6,g6,6.,p,vec3(.70,.10,.05));lay(col,e5,g5,5.,p,BONE);lay(col,e4,g4,4.,p,VIO*1.2);
  lay(col,e3,g3,3.,p,RED);lay(col,e2,g2,2.,p,BONE);lay(col,e1,g1,1.,p,VIO*1.2);
  vec2 c=pc(0.);vec2 u=psrc(p,c,a.z,uH);
  float sd=matte(uP,psrc(p-vec2(.014,.02),c,a.z,uH),4.);col=mix(col,col*.35,sd*.7);
  col=mix(col,grade(u),S(.5,.88,matte(uP,u,0.)));
  col=mix(col,INK,S(1.20,1.55,p.y)*.95);
  col=mix(col,INK,T(p-vec2(.009,.012)).g*.8);
  col=mix(col,RED,tx.b);col=mix(col,BONE,tx.g);
  O=off?vec4(0):vec4(col,1);}`;

const S12 = `void main(){vec2 p=P();vec4 tx=T(p);
  vec3 col=RED*(1.02-.1*length(p-vec2(.5,.7)));
  // ombra lunga che si allunga dal marchio
  float s=0.;for(int i=1;i<110;i++){vec2 q=p-vec2(.7,1.)*float(i)*a.x/110.;vec4 k=T(q);s=max(s,max(k.r,k.g));}
  col=mix(col,RED*.42,s);
  col=mix(col,INK,tx.r);col=mix(col,BONE,tx.g);O=vec4(col,1);}`;

// iride che riporta all'inquadratura della scena "se la vive"
const IRIS = `void main(){vec2 p=P(),c=a.xy;float d=length(p-vec2(.5,.889));if(d>a.w){O=vec4(0);return;}
  vec3 col=RED*(1.02-.1*length(p-vec2(.5,.7)));col=mix(col,col*.42,matte(uP,psrc(p-vec2(.03,.035)*a.z*2.,c,a.z,uH),4.)*.75);
  col=mix(col,grade(psrc(p,c,a.z,uH)),S(.5,.88,matte(uP,psrc(p,c,a.z,uH),0.)));
  col=mix(col,INK,S(1.20,1.62,p.y)*.93);col=mix(col,BONE,S(a.w-.02,a.w-.016,d));O=vec4(col,1);}`;

export const POST = `#version 300 es
precision highp float;out vec4 O;uniform vec2 uR;uniform float t,ca,gn;uniform sampler2D uS;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233))+t*13.7)*43758.5453);}
void main(){vec2 u=gl_FragCoord.xy/uR,d=u-.5;
  vec3 c=vec3(texture(uS,u-d*ca).r,texture(uS,u).g,texture(uS,u+d*ca).b);
  float l=dot(c,vec3(.3,.6,.1));
  c+=(h(floor(gl_FragCoord.xy/max(1.,uR.x/1080.*1.5)))-.5)*gn*(1.-.5*l);
  c*=1.-.22*dot(d,d)*1.6;O=vec4(c,1);}`;

export const SHOTS: Record<string, string> = {S1, S2, S3, S4, S5, S6, S6T, S7, S8, S9, S10, S11, S12, IRIS};
