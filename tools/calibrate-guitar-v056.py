from pathlib import Path
import json,re,sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/music-python'))
import numpy as np
from scipy.io import wavfile
from scipy.signal import correlate
def measure(x,sr,expected):
 x=x.astype(float);x-=x.mean();window=np.hanning(len(x));x*=window
 c=correlate(x,x,mode='full',method='fft')[len(x)-1:]
 normal=correlate(window,window,mode='full',method='fft')[len(x)-1:];c/=np.maximum(normal,1e-10)
 lo=max(2,round(sr/expected/1.08));hi=min(len(c)-1,round(sr/expected*1.08));lag=lo+int(np.argmax(c[lo:hi]))
 frac=.5*(c[lag-1]-c[lag+1])/(c[lag-1]-2*c[lag]+c[lag+1]);return sr/(lag+frac)
for hz in [100,440,880]:
 t=np.arange(13230)/44100;error=1200*np.log2(measure(np.sin(2*np.pi*hz*t),44100,hz)/hz);assert abs(error)<1,error
notes={'c':0,'db':1,'d':2,'eb':3,'e':4,'f':5,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11};rows={}
for p in sorted((R/'build-cache/music-v051/Emilyguitar/notes').glob('*_f_rr*.wav')):
 m=re.match(r'([a-g]b?)(\d)',p.stem);key=(int(m[2])+1)*12+notes[m[1]];hz=440*2**((key-69)/12);sr,x=wavfile.read(p)
 if x.ndim>1:x=x.mean(axis=1)
 estimates=[1200*np.log2(measure(x[round(sr*start):round(sr*(start+.20))],sr,hz)/hz) for start in [.10,.18,.26]]
 cents=float(np.median(estimates));assert abs(cents)<50,(p.name,cents)
 rows[p.name]=dict(midi=key,cents=cents,windowCents=estimates)
Q=R/'verification-v056';Q.mkdir(exist_ok=True)
(Q/'sample-tuning.json').write_text(json.dumps(rows,indent=2),encoding='utf8')
print(json.dumps(dict(samples=len(rows),maxCorrectionCents=max(abs(r['cents']) for r in rows.values()))))
