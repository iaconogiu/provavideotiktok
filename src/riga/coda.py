# coda.py in.wav out.wav : canzone fino a 19.955 s + coda di riverbero dell'ultima parola (niente jingle)
import sys,numpy as np,soundfile as sf
from scipy.signal import fftconvolve
y,sr=sf.read(sys.argv[1]);n=int(21.5*sr);e=int(19.955*sr);y=y[:e].copy();f=int(.06*sr);y[-f:]*=np.linspace(1,0,f)[:,None]**.7
o=np.zeros((n,2));o[:e]=y;send=o.copy();a=int(19.35*sr);send[:a]=0;r=int(.4*sr);send[a:a+r]*=np.linspace(0,1,r)[:,None]
t=np.arange(int(1.3*sr))/sr;g=np.random.default_rng(1).standard_normal((len(t),2))*np.exp(-t/.28)[:,None];k=np.exp(-np.arange(40)/9);g=np.stack([np.convolve(g[:,c],k/k.sum(),'same') for c in(0,1)],1);g/=np.sqrt((g**2).sum(0))
w=np.stack([fftconvolve(send[:,c],g[:,c])[:n] for c in(0,1)],1);o+=w*.3
q=int(.12*sr);o[-q:]*=np.linspace(1,0,q)[:,None];sf.write(sys.argv[2],o,sr)
