export {AVG, COPY, VS, WEAR} from '../asfalto/shaders';
export const MAIN = `#version 300 es
precision highp float;precision highp int;out vec4 O;
#define S(a,b,x) smoothstep(a,b,x)
uniform sampler2D Cel,Pa,Pb,Wr;uniform vec2 uR,jt,BB,NN;uniform vec3 cp,cr,cu,cf,bg,ld;uniform vec3 pal[4];uniform float fl,f,flash;
const vec2 C=vec2(48.,90.);const float Q=2.0943951;
float h1(vec2 p){uvec2 q=uvec2(ivec2(floor(p))+32768);uint s=q.x*1664525u+q.y*374761393u;s=(s^(s>>13))*1274126177u;return float((s^(s>>16))&65535u)/65535.;}
struct Hit{float t;vec3 n;float m;vec2 uv;vec4 d;vec2 id;float e;};
// prisma triangolare che gira sul suo asse: la faccia m guarda avanti quando il giro vale m
void prism(vec3 ro,vec3 rd,vec2 id,inout Hit H){
  vec4 d=texelFetch(Cel,ivec2(clamp(id,vec2(0),NN-1.)),0);bool hz=d.w>1.5;float dr=mod(d.w,2.)>.5?1.:-1.;
  float s=(hz?C.y:C.x)-2.,ap=s*.288675;vec2 c=(id+.5)*C;vec3 o=ro-vec3(c,-(s+2.)*.288675);
  vec2 a=hz?o.yz:o.xz,b=hz?rd.yz:rd.xz;float al=hz?o.x:o.y,bl=hz?rd.x:rd.y,hl=(hz?C.x:C.y)*.5+.01;
  float t0=-1e9,t1=1e9,mm=0.;vec2 nn=vec2(0);float m0=floor(d.x+.5);
  for(int k=-1;k<2;k++){float m=m0+float(k),an=(m-d.x)*Q*dr;vec2 n=vec2(sin(an),cos(an));float dn=dot(b,n),q=(ap-dot(a,n));
    if(dn<0.){float t=q/dn;if(t>t0){t0=t;mm=m;nn=n;}}else if(dn>0.)t1=min(t1,q/dn);else if(q<0.)return;}
  bool cap=false;if(abs(bl)>1e-6){float u=(-hl-al)/bl,v=(hl-al)/bl;float lo=min(u,v),hi=max(u,v);if(lo>t0){t0=lo;cap=true;}t1=min(t1,hi);}
  if(t0>=t1||t0<1e-3||t0>=H.t)return;
  vec2 p=a+b*t0;float u=dot(p,vec2(nn.y,-nn.x));
  H.t=t0;H.m=cap?-99.:mm;H.d=d;H.id=id;H.e=s*.5-abs(u);float L=al+bl*t0;
  H.n=cap?(hz?vec3(-sign(bl),0,0):vec3(0,-sign(bl),0)):(hz?vec3(0,nn.x,nn.y):vec3(nn.x,0,nn.y));
  H.uv=c+(hz?vec2(L,u):vec2(u,L));}
Hit trace(vec3 ro,vec3 rd){Hit H;H.t=1e8;H.m=0.;float za=min(27.,ro.z),a=(za-ro.z)/rd.z,b=(-80.-ro.z)/rd.z;if(rd.z>0.){a=0.;b=(27.-ro.z)/rd.z;}
  vec2 p=(ro+rd*a).xy/C,q=(ro+rd*b).xy/C;ivec2 i0=ivec2(floor(min(p,q)-vec2(.10,.0))),i1=ivec2(floor(max(p,q)+vec2(.10,.0)));i1=min(i1,i0+4);
  for(int j=i0.y;j<=i1.y;j++)for(int i=i0.x;i<=i1.x;i++)prism(ro,rd,vec2(i,j),H);return H;}
vec3 cont(Hit h){if(h.m<-50.)return vec3(.10);float N=h.d.y;vec2 uv=vec2(h.uv.x,BB.y-h.uv.y)/BB;
  if(h.m<.5)return h.d.z<.5?texture(Pa,uv).rgb:mod(h.d.z,2.)>.5?bg:texture(Pa,uv).rgb;
  if(h.m>N-.5)return h.d.z>1.5?texture(Pb,uv).rgb:bg;
  return pal[int(mod(h.m+floor(h1(h.id)*1.99),4.))];}
void main(){
  vec2 s=(gl_FragCoord.xy+jt-uR*.5)/uR.x*1920./fl;vec3 d=normalize(cf+cr*s.x+cu*s.y);
  Hit h=trace(cp,d);vec3 c;
  if(h.t>1e7)c=vec3(.020,.021,.023);
  else{vec3 p=cp+d*h.t;vec3 a=cont(h);a=pow(a,vec3(2.2));
    vec4 w=texture(Wr,h.uv/2300.+h.m*.17),w2=texture(Wr,h.uv/620.+.4);
    a*=.90+.26*(w.g-.35)+.20*(w2.b-.5);                       // vernice opaca, un po' vissuta
    a=mix(a,vec3(.30,.29,.27),S(.60,.72,w2.b*.6+w.b*.3+S(3.,.0,h.e)*.18)*.55);
    vec3 n=h.n;n=normalize(n+vec3(w2.g-.5,w2.a-.5,0.)*.035);
    float nl=max(dot(n,ld),0.),sh=1.;
    if(nl>0.){Hit q=trace(p+h.n*.15,ld);if(q.t<1e7)sh=.12;}
    float ao=mix(.30,1.,S(-62.,-2.,p.z));
    c=a*(vec3(.40,.44,.50)*ao*(.62+.38*n.z)+vec3(1.10,1.0,.86)*nl*sh);
    vec3 r=reflect(d,n);c+=vec3(.9,.86,.78)*.09*pow(max(dot(r,ld),0.),14.)*sh;
    c*=mix(.55,1.,S(0.,1.3,h.e));}
  c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.80);vec2 v=gl_FragCoord.xy/uR-.5;c*=1.06-.50*dot(v,v);
  c=c/(1.+max(c-.7,0.)*.6);c=pow(max(c,0.),vec3(1./2.2));c=mix(c,vec3(.93,.90,.83),flash);
  c+=(h1(gl_FragCoord.xy+vec2(f*17.,f*29.))-.5)*.022;O=vec4(c,1);}`;
