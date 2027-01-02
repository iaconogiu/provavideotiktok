export const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const N = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;out vec4 O;
#define S(a,b,x) smoothstep(a,b,x)
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float h1(vec2 p){ivec2 i=ivec2(floor(p));return float(pcg(uint(i.x+32768)+pcg(uint(i.y+32768))))/4294967295.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.52,1.33,-1.33,1.52)*p+17.;a*=.5;}return s;}
// versioni periodiche, per piastrelle senza giunte
float pn(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h1(mod(i,m)),h1(mod(i+vec2(1,0),m)),f.x),mix(h1(mod(i+vec2(0,1),m)),h1(mod(i+vec2(1,1),m)),f.x),f.y);}
float pf(vec2 p,float m){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*pn(p+float(i)*m*.37,m);p*=2.;m*=2.;a*=.5;}return s;}
vec3 vor(vec2 p,float m){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;float id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,m);vec2 r=g+vec2(h1(c),h1(c+57.))*.9-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h1(c+113.);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
`;
/** grana dell'asfalto: normale, altezza, tono del sassolino */
export const GRAIN = N + `float H(vec2 u){vec3 a=vor(u*74.,74.),b=vor(u*131.+.5,131.);return max((1.-S(.15,.62,a.x))*(.45+.55*a.z),(1.-S(.1,.6,b.x))*.55*b.z)+.25*pn(u*300.,300.);}
void main(){vec2 u=gl_FragCoord.xy/1024.;float e=1./1024.,h=H(u);vec3 a=vor(u*74.,74.);
  O=vec4(.5+.28*(H(u+vec2(e,0))-h)*2.,.5+.28*(H(u+vec2(0,e))-h)*2.,h*.8,a.z);}`;
/** crepe, macchie, usura della vernice, pozzanghere */
export const WEAR = N + `void main(){vec2 u=gl_FragCoord.xy/2048.;vec2 w=vec2(pf(u*12.,12.),pf(u*12.+5.,12.))-.5;
  vec3 v=vor(u*7.+w*1.3,7.);float c=S(.045,.0,v.y-v.x)*S(.48,.64,pf(u*6.+3.,6.));vec3 v2=vor(u*19.+w*2.4,19.);c=max(c,S(.05,.0,v2.y-v2.x)*.7*S(.56,.70,pf(u*5.+1.,5.)));
  float us=pf(u*60.,60.)*.55+pf(u*16.,16.)*.45;O=vec4(c,pf(u*4.,4.),us,pf(u*5.+2.,5.));}`;

export const MAIN = N + `
uniform sampler2D G,Wr,Live,Sky;uniform sampler2DArray Old;
uniform vec2 uR;uniform vec3 cp,cr,cu,cf;            // camera
uniform vec4 bp[5];uniform vec4 bs[5];uniform int bn;  // blocchi: centro, cos, sin | semi-lati, strato
uniform float L,wet,f,flash,fl,sy,skyA,imp;uniform vec2 sd;uniform vec3 skc;
// palette spenta: notte ardesia -> alba polverosa
vec3 ramp(vec3 a,vec3 b,vec3 c,vec3 d){return L<.4?mix(a,b,L/.4):L<.7?mix(b,c,(L-.4)/.3):mix(c,d,(L-.7)/.3);}
vec3 skyBase(vec3 d){
  float e=max(d.z,0.);float az=dot(normalize(d.xy+1e-5),sd);
  vec3 hz=ramp(vec3(.16,.18,.22),vec3(.50,.36,.30),vec3(.80,.56,.40),vec3(.86,.72,.56)),zn=ramp(vec3(.055,.07,.10),vec3(.13,.16,.22),vec3(.28,.34,.41),vec3(.46,.54,.58));
  vec3 c=mix(hz,zn,pow(S(0.,.62,e),.62));c+=ramp(vec3(0),vec3(.20,.09,.03),vec3(.22,.12,.05),vec3(.14,.09,.04))*pow(max(az,0.),6.)*exp(-e*5.5);
  return c;}
vec3 sky(vec3 d,bool clouds){
  vec3 c=skyBase(d);float e=max(d.z,0.);
  if(clouds&&d.z>0.){vec2 q=d.xy/(d.z+.16);float n=fbm(q*vec2(1.3,1.3)+vec2(f*.0006,3.)),m=S(.46,.78,n)*S(.0,.10,e);
    vec3 cl=ramp(vec3(.10,.115,.145),vec3(.42,.30,.28),vec3(.86,.64,.50),vec3(.92,.84,.74));c=mix(c,cl,m*.62);}
  // le parole che sorgono al posto del sole
  float fw=dot(d.xy,sd);if(fw>.05&&skyA>0.){vec2 a=vec2(dot(d.xy,vec2(sd.y,-sd.x)),d.z)/fw;vec2 uv=vec2(a.x*fl/1920.+.5,1.-(a.y*fl-sy)/1080.);
    vec2 g=abs(uv-.5);float gl=0.;if(max(g.x,g.y)<.5){vec4 t=texture(Sky,uv);float al=t.a*skyA;c=mix(c,mix(skc,t.rgb/max(t.a,.01),1.)*(1.-.10*S(.3,0.,a.y)),al);}}
  return c;}
vec4 paint(int i,vec2 w){vec2 d=w-bp[i].xy;vec2 q=vec2(d.x*bp[i].z+d.y*bp[i].w,-d.x*bp[i].w+d.y*bp[i].z)/bs[i].xy;if(max(abs(q.x),abs(q.y))>.999)return vec4(0);vec2 uv=vec2(q.x,-q.y)*.5+.5;
  return bs[i].z<0.?textureLod(Live,uv,0.):texture(Old,vec3(uv,bs[i].z));}
vec4 tutti(vec2 w){vec4 c=vec4(0);for(int i=0;i<bn;i++){vec4 p=paint(i,w);c=p+c*(1.-p.a);}return c;}
void main(){
  vec2 s=(gl_FragCoord.xy-uR*.5)/uR.x*1920./fl;vec3 d=normalize(cf+cr*s.x+cu*s.y);vec3 c;
  if(d.z>-.0004)c=sky(d,true);
  else{
    float t=-cp.z/d.z;vec2 w=cp.xy+d.xy*t;float far=S(2600.,15000.,t);
    vec2 w0=w;vec4 g=texture(G,w/620.);vec4 r=texture(Wr,w/5200.+.31);
    vec2 n=(g.xy-.5)*3.4*(1.-far);
    // urto: crepe che partono dai POH
    float ck=r.r;
    vec4 p=tutti(w);float wa=clamp((p.b-p.r)*1.5,0.,1.);
    float keep=S(-.01,.06,p.a-.13-(r.b-.30)*.95+(g.b-.45)*.34)*step(.02,p.a);keep*=1.-.55*ck;
    vec3 pc=p.rgb/max(p.a,.02);float pm=keep*S(.0,.35,p.a)*(1.-wa);
    // spessore della vernice: bordo in luce
    vec2 ld=sd;vec4 p2=tutti(w+ld*3.2);float rim=(p2.a-p.a)*(1.-wa);
    // asfalto
    float al=.19+.17*g.a*g.b+.10*(r.g-.5)+.05*(fbm(w*.0011)-.5);al*=(1.-.72*ck)*(1.+.75*S(.45,1.,L));
    vec3 a=vec3(al)*vec3(1.,.985,.96);a=mix(a,pc*(.80+.22*g.b),pm);n*=1.-.55*pm;
    vec3 nn=normalize(vec3(-n*1.15,1.));
    vec3 sl=normalize(vec3(sd*1.,mix(.55,.34,S(.3,.7,L))));float nl=max(dot(nn,sl),0.)*2.2;
    vec3 sun=ramp(vec3(.62,.70,.86),vec3(.86,.70,.62),vec3(1.20,.86,.60),vec3(1.16,.98,.80)),am=ramp(vec3(.44,.50,.62),vec3(.50,.50,.56),vec3(.50,.52,.56),vec3(.60,.62,.62));
    c=a*(am+sun*nl*.92);c*=1.-.45*clamp(rim,0.,1.);c+=sun*.14*clamp(-rim,0.,1.)*pm;
    // acqua: pozzanghere e la parola fatta di pioggia
    float pud=S(.67,.72,r.a+.10*(r.g-.5)-.05*g.b)*wet*(1.-pm*.8);float wv=max(pud,wa);
    if(wv>.003||wet>0.){vec2 rp=(vec2(vn(w*.02+f*.02),vn(w*.02+9.-f*.017))-.5)*.010;vec3 rn=normalize(vec3(rp+n*.02*(1.-wv),1.));vec3 rd=reflect(d,rn);rd.z=abs(rd.z)*mix(.5,.30,wa);
      float fr=.06+.94*pow(1.-max(-d.z,0.),4.);vec3 sk=sky(normalize(rd),wv>.3);
      vec3 wc=mix(c*.34,sk*1.06,clamp(fr+wa*.72,0.,1.));float e=clamp((p2.a-p.a)*wa,-1.,1.);wc+=sun*.30*max(-e,0.);
      c=mix(c,mix(c*.80,sk,fr*.55),wet*.55*(1.-far*.4));c=mix(c,wc,wv);c*=1.-.35*S(.0,.5,wv)*S(1.,.5,wv);}
    c=mix(c,skyBase(normalize(vec3(d.xy,0.))),S(2500.,26000.,t)*.9);
    float hzn=S(-.012,0.,d.z);c=mix(c,skyBase(normalize(vec3(d.xy,0.))),hzn*.6);
  }
  vec2 v=gl_FragCoord.xy/uR-.5;c*=1.05-.52*dot(v,v);
  c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.86)*1.13;c=c/(1.+max(c-.8,0.)*.6);c=mix(c,vec3(.92,.88,.80),flash);
  c+=(h1(gl_FragCoord.xy+vec2(f*17.,f*29.))-.5)*.035;O=vec4(c,1);}`;
export const COPY = `#version 300 es
precision highp float;uniform sampler2D A;out vec4 O;void main(){O=vec4(texelFetch(A,ivec2(gl_FragCoord.xy),0).rgb,1);}`;
export const AVG = `#version 300 es
precision highp float;uniform sampler2D A;uniform float w;out vec4 O;void main(){O=vec4(texelFetch(A,ivec2(gl_FragCoord.xy),0).rgb*w,1);}`;
