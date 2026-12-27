# Mascotte pulita, sfondi stadio sfocati, musica + effetti sonori del reel MOTB
import sys,json,numpy as np,soundfile as sf
from PIL import Image,ImageFilter,ImageDraw
from scipy import ndimage as nd
M,V=sys.argv[1:3]; O='public/motb/'
for k in ['palmo','indice','saluto','giu']:
    im=np.array(Image.open(f'{M}/m_{k}.png')); a=im[...,3]; l,n=nd.label(a>40); big=np.argmax(np.bincount(l.ravel())[1:])+1
    keep=nd.binary_dilation(l==big,iterations=3); a=np.where(keep,a,0).astype(float); a=np.clip((a-50)/(215-50),0,1)*255; im[...,3]=a.astype('uint8')
    Image.fromarray(im).save(O+f'm_{k}.png'); ys,xs=np.where(a>128); print(k,im.shape,xs.min(),xs.max(),ys.min(),ys.max())
R=np.random.default_rng(7)
def stadium(name,sky,cols,W=1240,H=2100):
    im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im); hz=1180
    for y in range(H):
        if y<hz: f=y/hz; c=tuple(int(sky[0][i]*(1-f)+sky[1][i]*f) for i in range(3))
        else: f=(y-hz)/(H-hz); c=(int(16+20*f),int(82+50*(1-f)),int(26+8*f))
        d.line([(0,y),(W,y)],fill=c)
    for i in range(9):  # strisce del prato in prospettiva
        x0=W/2+(i-4.5)*90; x1=W/2+(i-4.5)*560
        if i%2: d.polygon([(x0,hz),(x0+90,hz),(x1+560,H),(x1,H)],fill=(34,128,40))
    for _ in range(5200):  # pubblico
        x=R.integers(0,W); y=int(480+R.random()**.8*(hz-520)); s=R.integers(3,10); c=cols[R.integers(len(cols))]; f=.25+.75*R.random(); d.ellipse([x-s,y-s,x+s,y+s],fill=tuple(int(q*f) for q in c))
    d.rectangle([0,hz-46,W,hz],fill=tuple(int(q*.8) for q in cols[0]))
    im=im.filter(ImageFilter.GaussianBlur(9)); a=np.asarray(im).astype(float)
    g=Image.new('RGB',(W,H)); e=ImageDraw.Draw(g)
    for cx in (190,W-190):
        for r in range(4):
            for q in range(6): x=cx-125+q*50; y=250+r*44; e.ellipse([x-17,y-17,x+17,y+17],fill=(255,250,235))
    for _ in range(80):
        x=R.integers(0,W); y=R.integers(520,1080); s=R.integers(4,13); e.ellipse([x-s,y-s,x+s,y+s],fill=(150,150,165))
    a+=np.asarray(g.filter(ImageFilter.GaussianBlur(7))).astype(float)+1.5*np.asarray(g.filter(ImageFilter.GaussianBlur(60))).astype(float)+1.4*np.asarray(g.filter(ImageFilter.GaussianBlur(170))).astype(float)
    a=255*(1-np.exp(-a/200)); a+=R.normal(0,3,a.shape); Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+name,quality=90)
stadium('st_blu.jpg',((6,8,46),(20,24,92)),[(40,60,190),(220,225,240),(30,30,60),(90,120,230)])
stadium('st_rosso.jpg',((40,2,28),(96,8,48)),[(200,20,50),(235,220,225),(60,10,40),(240,90,60)])
g=np.clip(R.normal(128,46,(480,480)),0,255).astype('uint8'); Image.fromarray(g).save(O+'grain.png')

# ---- audio
J=json.load(open('src/motb/voice.json')); SR=48000; END=J['dur']+J['tail']+.05; N=int(END*SR); T=lambda s,i:[w for w in J['words'] if w['seg']==s][i]['start']
mus=np.zeros(N); fx=np.zeros(N)
def put(b,x,t,g=1):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),N-i)
    if n>0: b[i:i+n]+=x[:n]*g
tt=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi):
    f=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(f*(1/(1+(lo/np.maximum(q,1))**4))*(1/(1+(q/hi)**4)),len(x))
def kick(): t=tt(.32); return np.sin(2*np.pi*(46*t+9*(1-np.exp(-t*38))))*np.exp(-t*11)
def hat(d=.05): t=tt(d); return bp(R.normal(0,1,len(t)),7000,15000)*np.exp(-t*70)
def clap(): t=tt(.2); return bp(R.normal(0,1,len(t)),900,5000)*(np.exp(-t*26)+.6*np.exp(-np.abs(t-.012)*300))
def bass(f,d): t=tt(d); return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)))*np.minimum(1,t*80)*np.exp(-t*2.2)
def pluck(f): t=tt(.5); return sum(np.sin(2*np.pi*f*k*t)/k**1.6*np.exp(-t*(6+3*k)) for k in range(1,6))
b=60/122; bars=[(55,0),(55,0),(43.65,-4),(49,-2)]; sc=[220,261.63,329.63,261.63,349.23,329.63,261.63,246.94]
n=int(END/b)+1
for i in range(n):
    t=i*b; f=bars[(i//4)%4][0]; drop=t>T(2,0)-.05
    if drop: 
        if i%4 in(0,2) : put(mus,kick(),t,.9)
        if i%4==2: put(mus,clap(),t,.28)
        for q in range(2): put(mus,hat(),t+q*b/2,.10 if q==0 else .16)
        if i%4==3: put(mus,kick(),t+b/2,.6)
    put(mus,bass(f,b*.9),t,.34 if drop else .22)
    for q in range(2): put(mus,pluck(sc[(i*2+q)%8]*(1 if (i//4)%4<2 else .841 if (i//4)%4==2 else .891)),t+q*b/2,.085)
def whoosh(d=.34): t=tt(d); x=bp(R.normal(0,1,len(t)),500,5200); return x*np.sin(np.pi*t/d)**2.4
def pop(f=520): t=tt(.09); return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*42)
def tick(): t=tt(.02); return np.sin(2*np.pi*2300*t)*np.exp(-t*260)
def hit(): t=tt(.6); return np.tanh(2.2*np.sin(2*np.pi*(38*t+8*(1-np.exp(-t*24)))))*np.exp(-t*6)+.5*bp(R.normal(0,1,len(t)),200,2600)*np.exp(-t*22)
def whistle(d=.5): t=tt(d); m=np.sin(2*np.pi*34*t); return (np.sin(2*np.pi*2850*t+2.4*m)+.5*np.sin(2*np.pi*3080*t+2*m)+.1*R.normal(0,1,len(t)))*np.minimum(1,t*60)*np.minimum(1,(d-t)*30)
def riser(d=.7): t=tt(d); return bp(R.normal(0,1,len(t)),900,7000)*(t/d)**3
C=json.load(open('src/motb/cues.json'))
def res(c): return J['gap'][int(c[0][1])][0]+c[1] if c[0] in('g0','g1','g2') else J['dur']+c[1] if c[0]=='v' else T(c[0],c[1])+(c[2] if len(c)>2 else 0)
for k,l in C.items():
    for c in l:
        if str(c[0])[0]=='g' and J['gap'][2][1]-J['gap'][2][0]<.5: continue
        t=res(c)
        if k=='whoosh': put(fx,whoosh(),t-.17,.34)
        if k=='hit': put(fx,hit(),t-.01,.5)
        if k=='whistle': put(fx,whistle(),t,.10)
        if k=='riser': put(fx,riser(),t-.7,.3)
        if k=='cards':
            for i in range(c[3]): put(fx,pop(430+45*i),t+i*.075,.32)
        if k=='count':
            for i in range(14): put(fx,tick(),t+.75*c[3]*(1-(1-i/14)**.5),.16)
v,_=sf.read(V); v=np.pad(v,(0,N-len(v))) if len(v)<N else v[:N]
env=nd.maximum_filter1d(np.abs(v),int(.12*SR)); env=nd.uniform_filter1d(env,int(.15*SR)); duck=1-.45*np.clip(env/.25,0,1)
fade=np.minimum(1,(END-np.arange(N)/SR)/1.2)
mus=mus/np.abs(mus).max(); mix=v*.95+mus*duck*.17*fade+fx*.46*np.maximum(.35,duck)
mix=np.tanh(mix*1.35); mix=mix/np.abs(mix).max()*.93; sf.write(O+'audio.wav',np.stack([mix,mix],1),SR); print('audio',END)
r=lambda x:20*np.log10(np.sqrt((x**2).mean())); print('voce',r(v),'musica',r(mus*duck*.2),'fx',r(fx*.62))
