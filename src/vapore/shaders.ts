export {AVG, COPY, VS, WEAR} from '../asfalto/shaders';
export const MAIN = `#version 300 es
precision highp float;precision highp int;out vec4 O;
#define S(a,b,x) smoothstep(a,b,x)
uniform sampler2D Ma,Mb,Wr;uniform vec2 uR,jt;uniform vec4 cam;uniform vec3 A[4],B[4];uniform vec4 tr;uniform vec2 md,ce;uniform float f,t,flash,beat;
const vec2 G=vec2(2112.,1188.);
float h1(vec2 p){uvec2 q=uvec2(ivec2(floor(p))+32768);uint s=q.x*1664525u+q.y*374761393u;s=(s^(s>>13))*1274126177u;return float((s^(s>>16))&65535u)/65535.;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
// quello che c'e' dietro il vetro: macchie di colore fuori fuoco
vec3 dietro(vec2 p,vec3 c[4],float b){vec2 u=p/1188.;vec3 k=mix(c[0],c[1],S(.1,1.1,u.y*.7+.25*sin(u.x*2.2+t*.25)));
  for(int i=0;i<6;i++){float n=float(i);vec2 o=vec2(.12+.33*n+.10*sin(t*.35+n*2.1),.30+.45*fract(n*.618)+.08*cos(t*.3+n*1.7));float r=.10+.12*fract(n*.37+.2),d=length((u-o)*vec2(1.,.85+.3*fract(n*.77)));
    k=mix(k,i%3==1?c[1]*1.45:c[2],(i%3==1?.5:.34)*S(r+b,max(r-b,0.),d));}
  return k;}
// campo di goccioline ferme sul vetro
vec3 perle(vec2 p,float s,float q,float r0,float r1){vec2 i=floor(p/s),o=(i+.3+.4*vec2(h1(i),h1(i+31.)))*s;float e=h1(i+77.),r=mix(r0,r1,h1(i+53.));vec2 d=p-o;float l=length(d*vec2(1.,.88));return e<q&&l<r?vec3(d/r,sqrt(max(1.-l*l/(r*r),0.))):vec3(0);}
vec4 mk(sampler2D m,vec2 p,float l){return textureLod(m,p/G,l);}
// quanto e' pulito il vetro in una scena
float pul(vec4 m,float md){return md<.5?m.r:max(1.-m.b,m.r*.9);}
void main(){
  vec2 s=(vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)+jt)/uR.x*1920.-vec2(960.,540.);float c0=cos(cam.w),s0=sin(cam.w);
  vec2 p=mat2(c0,s0,-s0,c0)*s/cam.z+G*.5+cam.xy;
  vec4 w=texture(Wr,p/1500.),w2=texture(Wr,p/430.+.3);
  vec2 j=(vec2(w2.b,w2.g)-.5)*9.+(vec2(h1(p*.45),h1(p*.45+9.))-.5)*2.6;
  // passaggio: il fiato si allarga (0) oppure una passata di mano pulisce (1)
  float d0=length((p-ce)*vec2(1.,1.25))+ (w.g-.5)*420.+(w2.b-.5)*90.,x1=p.x+.28*p.y+(w.b-.5)*120.;
  float k=md.y<.5?S(tr.x+90.,tr.x-90.,d0):S(tr.x+26.,tr.x-26.,x1);if(tr.y>.5)k=1.;
  vec4 a=mk(Ma,p+j,0.),b=mk(Mb,p+j,0.);float cl=mix(pul(a,md.x),pul(b,md.y),k);
  vec3 cc[4];for(int i=0;i<4;i++)cc[i]=lin(mix(A[i],B[i],k));
  // orlo d'acqua attorno a cio' che e' stato pulito
  float e=3.5;vec2 gx;{vec2 q=vec2(e,0);float l=1.6;float p1=mix(pul(mk(Ma,p+q,l),md.x),pul(mk(Mb,p+q,l),md.y),k),p2=mix(pul(mk(Ma,p-q,l),md.x),pul(mk(Mb,p-q,l),md.y),k),p3=mix(pul(mk(Ma,p+q.yx,l),md.x),pul(mk(Mb,p+q.yx,l),md.y),k),p4=mix(pul(mk(Ma,p-q.yx,l),md.x),pul(mk(Mb,p-q.yx,l),md.y),k);gx=vec2(p1-p2,p3-p4);}
  float pass=md.y>.5&&tr.y<.5?exp(-pow((x1-tr.x)/22.,2.)):0.;
  // teste delle gocce
  vec2 q=vec2(1.6,0);float g=mix(a.g,mk(Mb,p,0.).g,k);vec2 gg=vec2(mix(mk(Ma,p+q,0.).g,mk(Mb,p+q,0.).g,k)-mix(mk(Ma,p-q,0.).g,mk(Mb,p-q,0.).g,k),mix(mk(Ma,p+q.yx,0.).g,mk(Mb,p+q.yx,0.).g,k)-mix(mk(Ma,p-q.yx,0.).g,mk(Mb,p-q.yx,0.).g,k));
  vec3 pe=perle(p,54.,.30,3.,8.5);if(pe.z<=0.)pe=perle(p+27.,31.,.20,1.8,4.);float pv=pe.z>0.?S(.5,.95,cl):0.;pe*=pv;
  vec2 rf=-gx*46.+ -gg*150.+pe.xy*pe.z*-190.;
  vec3 net=dietro(p+rf,cc,.17),sf=dietro(p*.96,cc,.34);
  // vapore: minuscole gocce che diffondono la luce
  float mic=perle(p,6.5,.9,1.4,3.2).z,mi2=perle(p+3.,15.,.5,2.,5.5).z;
  float dens=.90+.20*(w.g-.5)+.12*(w2.g-.5)-.10*mic*S(.3,.9,1.-cl)-.13*mi2;
  vec3 nb=mix(sf*1.35,cc[3]*(.80+.34*S(1188.,0.,p.y)+.10*(w.b-.5)),.80)*mix(1.,.93,mic*.6);
  nb+=.05*(S(.35,0.,abs(mic-.55))-.3)*.5;
  float str=.10*S(.45,.75,texture(Wr,vec2(p.x/2600.,p.y/190.)).b);          // aloni della passata
  float D=clamp((1.-cl)*dens+cl*(.035+str*.6),0.,1.);D*=1.-S(.03,.3,g)*.96;D*=1.-pe.z*.9;
  vec3 c=mix(net,nb,D);
  float ori=length(gx);c*=1.-.34*S(.10,.85,ori)*(1.-g);                     // ombra dell'orlo
  c+=vec3(.9,.88,.82)*(.34*S(.12,.8,dot(gx,normalize(vec2(.55,.83))))*S(.2,.8,ori)+.28*pass);
  c*=1.-.42*S(.25,.9,dot(gg,vec2(-.45,-.9))*1.4)-.30*S(.2,1.,-dot(pe.xy,vec2(.4,.9)))*step(.001,pe.z);
  c+=vec3(1.,.97,.9)*(.55*S(.35,.10,length(vec2(gg)*1.5-vec2(.34,.42)))*step(.25,g)+.34*S(.42,.05,length(pe.xy+vec2(.35,.42)))*step(.001,pe.z)+.14*S(.3,1.,dot(pe.xy,vec2(.4,.9)))*step(.001,pe.z));
  vec2 v=gl_FragCoord.xy/uR-.5;c*=1.06-.62*dot(v,v);
  c=c/(1.+max(c-.7,0.)*.6);c=pow(max(c,0.),vec3(1./2.2));c=mix(c,vec3(.93,.91,.85),flash);
  c+=(h1(gl_FragCoord.xy+vec2(f*17.,f*29.))-.5)*.024;O=vec4(c,1);}`;
