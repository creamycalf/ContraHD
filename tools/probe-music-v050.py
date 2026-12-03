from pathlib import Path
import json,sys
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/music-python'))
import numpy as np,tinysoundfont
s=tinysoundfont.Synth(samplerate=44100);sid=s.sfload(str(R/'build-cache/music-v050/GeneralUser-GS.sf2'))
for bank,preset in [(0,i) for i in range(24,39)]+[(128,i) for i in [0,8,16,24,25,32]]:
 print(bank,preset,s.sfpreset_name(sid,bank,preset))
d=json.loads((R/'verification-v048/state-music-1.json').read_text());a=np.zeros((4800,8),int)
for i,e in enumerate(d['events']):a[e[0]:d['events'][i+1][0] if i+1<len(d['events']) else 4800]=e[1:]
for ch in range(3):
 p=a[:,ch*2];v=a[:,ch*2+1];ok=(p>7)&(v>0);hz=1789773/((32 if ch==2 else 16)*(p[ok]+1));notes=69+12*np.log2(hz/440)
 print('channel',ch,'pitch quantiles',np.quantile(notes,[0,.05,.5,.95,1]),'volumes',np.unique(v))
print('control', [x for x in dir(s) if not x.startswith('_')])
