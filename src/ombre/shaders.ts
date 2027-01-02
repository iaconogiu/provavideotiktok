export {AVG, COPY, VS, WEAR} from '../asfalto/shaders';
export const MAIN = `#version 300 es
precision highp float;precision highp int;precision highp usampler2D;out vec4 O;
#define S(a,b,x) smoothstep(a,b,x)
uniform sampler2D Sd,Wr;uniform usampler2D Id;uniform vec2 uR,jt;uniform vec3 cp,cr,cu,cf,bg,bg0,ld,sc,ac;uniform vec4 wi;uniform float fl,f,flash,hm;uniform vec4 L[64];
const vec2 B=vec2(2304.,1296.);
float h1(vec2 p){uvec2 q=uvec2(ivec2(floor(p))+32768);uint s=q.x*1664525u+q.y*374761393u;s=(s^(s>>13))*1274126177u;return float((s^(s>>16))&65535u)/65535.;}
vec2 uvp(vec2 p){return vec2(p.x,B.y-p.y)/B;}
float sd(vec2 p){vec2 q=clamp(p,vec2(2.),B-2.);return textureLod(Sd,uvp(q),0.).r+length(p-q);}
int id(vec2 p){return int(texelFetch(Id,ivec2(clamp(uvp(p),vec2(0),vec2(.9999))*vec2(1536.,864.)),0).r);}
// raggio contro le lettere solide: le distanze dal bordo fanno da passo
float hit(vec3 ro,vec3 rd,float tmax,out int li){float t=0.,lx=max(length(rd.xy),1e-4);li=-1;
  for(int i=0;i<110;i++){vec3 p=ro+rd*t;if(t>tmax||(rd.z>0.&&p.z>hm)||p.z<0.)return -1.;
    float d=sd(p.xy);if(d>.35){t+=max(d,.5)/lx;if(rd.z<0.&&ro.z+rd.z*t<0.)return -1.;continue;}
    int k=id(p.xy);float h=L[k].w;if(p.z<=h){li=k;return t;}
    float s=(-d+1.)/lx;if(rd.z<0.)s=min(s,(p.z-h)/-rd.z+.02);t+=max(s,.4);}return -1.;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
  vec2 s=(gl_FragCoord.xy+jt-uR*.5)/uR.x*1920./fl;vec3 d=normalize(cf+cr*s.x+cu*s.y);
  float ta=max((hm-cp.z)/d.z,0.),tg=-cp.z/d.z;vec3 ro=cp+d*ta;int li;float t=hit(ro,d,tg-ta+1.,li);
  vec3 p,n=vec3(0,0,1),a;bool side=false;
  if(t<0.){p=cp+d*tg;p.z=0.;float r=length(p.xy-wi.xy)+(h1(p.xy*.5)-.5)*3.;a=lin(r<wi.z?bg:bg0);}
  else{p=ro+d*t;a=lin(L[li].rgb);float h=L[li].w;
    if(p.z<h-.9){side=true;vec2 e=vec2(1.5,0);n=normalize(vec3(sd(p.xy+e)-sd(p.xy-e),sd(p.xy+e.yx)-sd(p.xy-e.yx),.0001));a*=.86;}
    else{p.z=h;float b=S(5.,0.,-sd(p.xy));if(b>0.){vec2 e=vec2(1.5,0);n=normalize(vec3(vec2(sd(p.xy+e)-sd(p.xy-e),sd(p.xy+e.yx)-sd(p.xy-e.yx))*b*.30,1.));}}}
  vec4 w=texture(Wr,p.xy/2100.+p.z*.0007),w2=texture(Wr,(side?vec2(p.x+p.y,p.z*2.):p.xy)/560.+.3);
  a*=.93+.16*(w.g-.4)+.16*(w2.b-.5);n=normalize(n+vec3(w2.g-.5,w2.a-.5,0)*.10);
  float nl=max(dot(n,ld),0.),sh=1.;
  if(nl>0.){vec2 az=normalize(ld.xy),pe=vec2(-az.y,az.x);float acc=0.;for(int i=0;i<3;i++){float k=(float(i)-1.+ (h1(gl_FragCoord.xy+float(i)*31.+jt*97.)-.5))*.035;vec3 l=normalize(ld+vec3(pe*k,k*.25));int q;acc+=hit(p+n*.9+l*.6,l,2600.,q)<0.?1.:0.;}sh=acc/3.;}
  float ao=1.;if(t<0.||side){float q=max(sd(p.xy),0.);int k=id(p.xy);float h=L[k].w;ao=side?mix(.62,1.,S(0.,70.,p.z)):1.-.42*exp(-q/22.)*S(0.,40.,h);}
  vec3 c=a*(ac*ao*(.75+.25*n.z)+sc*nl*sh);
  // luce rimbalzata dalle pareti colorate sul terreno
  if(t<0.){int k=id(p.xy);float q=max(sd(p.xy),0.);c+=lin(L[k].rgb)*a*.35*exp(-q/40.)*S(0.,60.,L[k].w)*sc*.5;}
  vec2 v=gl_FragCoord.xy/uR-.5;c*=1.07-.42*dot(v,v);
  c=c/(1.+max(c-.7,0.)*.7);c=pow(max(c,0.),vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,.92);c=mix(c,vec3(.94,.90,.82),flash);
  c+=(h1(gl_FragCoord.xy+vec2(f*17.,f*29.))-.5)*.022;O=vec4(c,1);}`;
