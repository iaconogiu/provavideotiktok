# coda.py in.wav out.wav : la musica intera (nessun jingle da togliere), taglio a 32.3 s con una sfumatura minima
import sys,numpy as np,soundfile as sf
y,sr=sf.read(sys.argv[1]);n=int(32.3*sr);y=y[:n].copy();q=int(.09*sr);y[-q:]*=np.linspace(1,0,q)[:,None];sf.write(sys.argv[2],y,sr)
