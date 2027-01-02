export const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const NOISE = `#version 300 es
precision highp float;precision highp int;out vec4 O;
#define S(a,b,x) smoothstep(a,b,x)
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float h1(vec2 p){ivec2 i=ivec2(floor(p));return float(pcg(uint(i.x+32768)+pcg(uint(i.y+32768))))/4294967295.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.52,1.33,-1.33,1.52)*p+17.;a*=.5;}return s;}
`;
/** carta incollata al muro: pieghe, bolle di colla, inchiostro mancante (calcolata una volta sola) */
export const PAPERFS = NOISE + `uniform vec2 uR;
float crease(vec2 p){float v=0.;for(int i=0;i<3;i++){float k=float(i);vec2 q=p*(.0016+.0013*k)+vec2(k*7.3,k*3.1);q+=1.1*vec2(fbm(q*1.3),fbm(q*1.3+9.));
  float r=abs(vn(q*1.6)-.5);v+=exp(-r*(34.-6.*k))*S(.38,.62,vn(q*.9+4.))*(1.-.22*k);}return v;}
float hh(vec2 p){return crease(p)*5.+fbm(p*.006)*7.+fbm(p*.05)*.8+vn(p*.45)*.28;}
void main(){vec2 p=gl_FragCoord.xy/uR*vec2(1920,1080);float e=2.;
  float a=hh(p);vec2 g=vec2(hh(p+vec2(e,0))-a,hh(p+vec2(0,e))-a)/e;
  float l=.5+dot(g,normalize(vec2(-.6,.8)))*.9;
  float fl=S(.70,.80,vn(p*.33)*.6+fbm(p*.018+3.)*.55+.10*crease(p));
  O=vec4(clamp(l,0.,1.),fl,h1(p),1);}`;

export const MAIN = NOISE + `
uniform sampler2D A,B,N;uniform vec2 uR,sd,dir,pan;uniform float k,mode,zoom,f,flash,grain,rem;
const vec2 Z=vec2(1920,1080);
vec3 pap(vec3 c,vec2 p,vec2 o){vec2 q=p/Z;q.x=mod(o.x,2.)>.5?1.-q.x:q.x;q.y=mod(o.x,4.)>1.5?1.-q.y:q.y;vec3 n=textureLod(N,clamp(q*.94+.03+vec2(h1(vec2(o.x,2.)),h1(vec2(o.x,7.)))*.06-.03,0.,1.),0.).rgb;n.r=.5+(n.r-.5)*(mod(o.x,2.)>.5?-1.:1.);c=mix(c,vec3(.80,.755,.67),n.g*.30);return c*(.64+.72*n.r);}
vec3 tA(vec2 p){return pap(texture(A,p/Z).rgb,p,sd);}
vec3 tB(vec2 p){return pap(texture(B,p/Z).rgb,p,sd-1.);}
const vec3 FIB=vec3(.885,.855,.79);
void main(){
  vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uR*Z;p=(p-Z*.5)/zoom+Z*.5+pan;
  vec3 c;float s0=sd.x*3.7;
  if(mode>1.5){                                   // manifesto nuovo incollato sopra
    float q=1.-k;vec2 o=dir*Z*1.16*q;float an=.16*q*(dir.x+dir.y);
    vec2 a=p-Z*.5-o;a=mat2(cos(an),-sin(an),sin(an),cos(an))*a+Z*.5;
    vec2 d2=max(-a,a-Z);float d=max(d2.x,d2.y)+(fbm(a*.03+s0)-.5)*22.;
    if(k>=1.)c=tA(p);
    else{c=tB(p)*(1.-.5*S(90.,0.,d));c=mix(c,FIB,S(1.,-1.,d-3.));c=mix(c,tA(clamp(a,vec2(0),Z)),S(1.,-1.,d+6.));}
  }else{
    c=tA(p);
    if(k<1.||rem>.5){
      vec3 b=tB(p);
      // brandelli rimasti attaccati ai bordi
      float bd=min(min(p.x,Z.x-p.x),min(p.y,Z.y-p.y)),nz=fbm(p*.0075+s0)*1.0,ed=bd-(nz-.40)*190.+(vn(p*.11)-.5)*9.;
      c*=1.-.34*S(34.,0.,ed)*rem;c=mix(c,FIB*(.92+.1*vn(p*.4)),S(1.5,-1.5,ed-7.)*rem);c=mix(c,b,S(1.5,-1.5,ed+2.)*rem);
      if(k<1.){                                    // strappo: la carta si arrotola e viene via
        vec2 n=dir,t=vec2(-n.y,n.x);float s=dot(p-Z*.5,n),q=dot(p-Z*.5,t);
        float R=abs(n.x)*960.+abs(n.y)*540.,sw=abs(n.y)*520.+abs(n.x)*330.;
        float u=(q+(fbm(vec2(s*.006,s0))-.5)*190.)/sw+h1(vec2(s0,1.)),id=floor(u);
        float dl=h1(vec2(id,s0+5.))*.30,kk=clamp((k-dl)/.70,0.,1.);kk=kk*kk*(2.2-1.2*kk);
        float rad=95.,d=mix(-R-70.,R+rad+60.,kk),e=s-d+(fbm(vec2(q*.02,s0+id))-.5)*80.+(vn(vec2(q*.16,s*.16))-.5)*10.;
        float fe=min(fract(u),1.-fract(u))*sw;
        c*=1.-.55*S(-120.,0.,e);
        if(e>0.){
          c=b*(1.-.45*S(rad+70.,rad,e));c=mix(c,FIB,S(5.,2.,fe)*S(rad*3.5,rad,e));
          if(e<rad){float x=e/rad;vec3 bk=FIB*(.93+.09*vn(p*.07+s0));c=bk*(.46+.60*sin(3.14159*pow(x,.8)));c=mix(c,FIB*1.05,S(7.,3.,e));}
        }}}}
  vec2 v=gl_FragCoord.xy/uR-.5;c*=1.03-.34*dot(v,v);
  c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.86);c=mix(c,vec3(.93,.90,.83),flash);
  c+=(h1(gl_FragCoord.xy+vec2(f*17.,f*29.))-.5)*grain;
  O=vec4(c,1);}`;
export const COPY = `#version 300 es
precision highp float;uniform sampler2D A;out vec4 O;void main(){O=vec4(texelFetch(A,ivec2(gl_FragCoord.xy),0).rgb,1);}`;
export const AVG = `#version 300 es
precision highp float;uniform sampler2D A;uniform float w;out vec4 O;void main(){O=vec4(texelFetch(A,ivec2(gl_FragCoord.xy),0).rgb*w,1);}`;
