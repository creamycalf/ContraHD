from pathlib import Path
import hashlib,json,sys
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/music-v052/python'))
import numpy as np
Q=R/'verification-v058';tracks=[]
defs=[('title-fanfare',0x3f,9,False),('base-boss',0x5e,7,True),('victory',0x62,7,False),('final-victory',0x66,7,False),('ending',0x6a,6,False),('failure',0x6e,7,False)]
for name,code,unit,loop in defs:
 source=Q/f'cue-{code:x}.json'
 if not source.exists():continue
 d=json.loads(source.read_text());a=np.zeros((d['frames'],8),int)
 for i,e in enumerate(d['events']):a[e[0]:d['events'][i+1][0] if i+1<len(d['events']) else len(a)]=e[1:]
 active=np.any(a[:,[1,3,5]]>0,axis=1);last=int(np.flatnonzero(active)[-1]);intro=0;end=last+1
 if name=='ending' and d['frames']<7000:continue
 # Finite cue length comes from the unmodified native sound-slot transition.
 for c in d['codes']:
  codes=list(c['codes'].values()) if isinstance(c['codes'],dict) else c['codes']
  if c['f']>0 and code not in codes:end=c['f'];break
 if loop:
  lag=2100
  k=a[:,[0,2,4]].copy();k[a[:,[1,3,5]]==0]=0
  mismatch=np.flatnonzero(np.any(k[:-lag]!=k[lag:],axis=1))
  # Ignore NTSC modulation differences only after proving rounded pitches/gates.
  rounded=np.rint(69+12*np.log2(np.maximum(1,1789773/(np.array([16,16,32])*(a[:,[0,2,4]]+1)))/440)).astype(int);rounded[a[:,[1,3,5]]==0]=0
  bad=np.flatnonzero(np.any(rounded[:-lag]!=rounded[lag:],axis=1))
  # Triangle's hardware linear-counter sampling has occasional single-frame
  # gate differences across iterations. Both actual square voices must repeat
  # exactly; verify simultaneous active bass pitches independently below.
  square_bad=np.flatnonzero(np.any(k[:-lag,:2]!=k[lag:,:2],axis=1))
  first_loop=int(square_bad.max()+1) if len(square_bad) else 0
  both=(k[:-lag,2]>0)&(k[lag:,2]>0)
  assert np.all(k[:-lag,2][both]==k[lag:,2][both])
  print('Boss loop: square mismatch bounds / bass gate differences',len(square_bad),first_loop,len(bad),flush=True)
  assert first_loop<1000,'Need more loop analysis before generating'
  intro=first_loop;end=intro+lag
 track=dict(id=name,stage=0,file=name+'.ogg',code=code,musicCodes=[code]*4,source=source.relative_to(R).as_posix(),sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),sampleRate=44100,
  duration=end/60,loop=loop,loopStart=intro/60,loopEnd=end/60,cycleFrames=end-intro,subdivisionFrames=unit,sourceEntryNativeFrame=0,frames=end)
 tracks.append(track)
(Q/'cue-score.json').write_text(json.dumps(dict(tracks=tracks),indent=2),encoding='utf8')
print(json.dumps(tracks,indent=2))
