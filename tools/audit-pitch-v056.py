"""Audit actual sample tuning, native voice balance and guessed chord clashes."""
from pathlib import Path
import json,re,sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/music-python'))
import numpy as np
from scipy.io import wavfile
from scipy.signal import correlate
Q=R/'verification-v056';Q.mkdir(exist_ok=True);rows=[];sample_rows=[]
semitones={'c':0,'db':1,'d':2,'eb':3,'e':4,'f':5,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11}
for p in sorted((R/'build-cache/music-v051/Emilyguitar/notes').glob('*_f_rr1.wav')):
 m=re.match(r'([a-g]b?)(\d)',p.stem);key=(int(m[2])+1)*12+semitones[m[1]];expected=440*2**((key-69)/12)
 sr,x=wavfile.read(p);x=x.astype(float)
 if x.ndim>1:x=x.mean(axis=1)
 x=x[round(sr*.12):round(sr*.42)];x-=x.mean();c=correlate(x,x,mode='full',method='fft')[len(x)-1:];c/=np.arange(len(x),0,-1)
 lo=max(2,round(sr/expected/1.08));hi=min(len(c)-1,round(sr/expected*1.08));lag=lo+int(np.argmax(c[lo:hi]))
 correction=.5*(c[lag-1]-c[lag+1])/(c[lag-1]-2*c[lag]+c[lag+1]) if 0<lag<len(c)-1 else 0
 measured=sr/(lag+correction);sample_rows.append(dict(file=p.name,midi=key,cents=float(1200*np.log2(measured/expected))))
for stage in range(1,9):
 d=json.loads((R/f'verification-v048/state-music-{stage}.json').read_text());a=np.zeros((d['frames'],8),int)
 for i,e in enumerate(d['events']):a[e[0]:d['events'][i+1][0] if i+1<len(d['events']) else len(a)]=e[1:]
 track=json.loads((R/f'art/v055-music/stage-{stage}.json').read_text());a=a[:round(track['loopEnd']*60)]
 energy=[];pitch=[];pitch_ranges=[]
 for ch in range(3):
  p=a[:,ch*2];v=a[:,ch*2+1];ok=(p>7)&(v>0)
  energy.append(float(np.sqrt(np.mean(np.where(ok,v,0)**2))))
  midi=69+12*np.log2(1789773/((32 if ch==2 else 16)*(np.maximum(p,8)+1))/440);pitch.append(np.rint(midi).astype(int));pitch_ranges.append(dict(channel=ch,quantiles=np.quantile(midi[ok],[0,.5,.95,1]).tolist(),aboveMidi100Frames=int(np.sum(ok&(midi>100)))))
 ratio=20*np.log10(max(1e-8,energy[1])/max(1e-8,energy[0]))
 intro=round(track['loopStart']*60);half=track['subdivisionFrames']*8;clashes=total=0
 for start,stop in [(0,intro),(intro,len(a))]:
  for left in range(start,stop,half):
   right=min(stop,left+half);bass=(a[left:right,4]>7)&(a[left:right,5]>0)
   if not bass.any():continue
   roots=pitch[2][left:right][bass]%12;root=int(np.argmax(np.bincount(roots,minlength=12)))
   # Detect added chord tones a semitone/tritone from native sounding voices.
   # This is a diagnostic count, not a proof of music-theory acceptability.
   for ch in [0,1]:
    active=(a[left:right,ch*2]>7)&(a[left:right,ch*2+1]>=2)
    interval=(pitch[ch][left:right]-root)%12
    wrong=active&np.isin(interval,[1,6,8])
    clashes+=int(wrong.sum());total+=int(active.sum())
 rows.append(dict(stage=stage,nativeVoiceRMS=energy,nativeSquare2RelativeDB=ratio,v055Square2RelativeDB=20*np.log10(track['stemsRMS']['harmony']/track['stemsRMS']['lead']),potentialGuessedRootClashFrames=clashes,soundingFrames=total,pitchRanges=pitch_ranges))
report=dict(recordedSampleTuning=sample_rows,stages=rows,previousGateTestsDoNotVerifyPitchOrHarmony=True)
(Q/'pitch-audit.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps(dict(sampleMedianAbsCents=float(np.median([abs(x['cents']) for x in sample_rows])),sampleMaxAbsCents=float(max(abs(x['cents']) for x in sample_rows)),stages=rows),indent=2))
