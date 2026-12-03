"""Menu-only arrangement: retain the native fanfare, double its actual voices.
No new harmony, stage-one splice, time stretch, or pitch shift of the APU bed.
"""
from pathlib import Path
import sys,json,hashlib,shutil
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'tools'))
from music_dsp_v058 import *
import tinysoundfont
from scipy.signal import butter,sosfilt
Q=R/'verification-v060';D=R/'art/v060-music';L=R/'art/v060-listening'
for p in [Q,D,L]:p.mkdir(exist_ok=True)
source=R/'verification-v058/cue-3f.json';data=json.loads(source.read_text())
frames=305;spf=735;N=frames*spf
a=np.zeros((data['frames'],8),int)
for i,e in enumerate(data['events']):a[e[0]:data['events'][i+1][0] if i+1<len(data['events']) else len(a)]=e[1:]
a=a[:frames]
native=decode(R/'verification-v058/cue-3f-native.wav')[:N].astype(float)
assert len(native)==N
stems={'native':native.copy()};notes=[];gate_errors=0
for ch,pan in [(0,-.16),(1,.16)]:
 s=tinysoundfont.Synth(samplerate=SR);sid=s.sfload(str(R/'build-cache/music-v050/GeneralUser-GS.sf2'),gain=-6)
 s.program_select(0,sid,0,27);s.pitchbend_range(0,2)
 note=None;pieces=[];maxvol=max(1,a[:,ch*2+1].max())
 for f in range(frames):
  p,v=map(int,a[f,ch*2:ch*2+2]);pitch=69+12*np.log2(1789773/(16*(p+1))/440) if p>7 and v else None
  key=round(pitch) if pitch is not None else None
  if key!=note:
   s.sounds_off(0)
   if key is not None:s.noteon(0,key,108)
   note=key
  if key is not None:s.pitchbend(0,int(np.clip(8192+(pitch-key)*4096,0,16383)))
  x=np.frombuffer(s.generate_simple(spf),np.float32).reshape(-1,2).copy().mean(axis=1)
  # Match native volume/gate every frame. Release cannot overlap a later note.
  x*=v/maxvol if key is not None else 0
  if key is None and np.any(x):gate_errors+=1
  pieces.append(x)
  notes.append(dict(channel=ch,frame=f,period=p,volume=v,midi=pitch))
 dry=np.concatenate(pieces)
 # Clean electric tone with a little drive; no high-gain amp or invented chords.
 y=sosfilt(butter(2,[90,5000],btype='bandpass',fs=SR,output='sos'),dry)
 y=np.tanh(y*2)/2
 y*=.037/max(1e-9,rms(y))
 stems['guitar-'+str(ch)]=y[:,None]*np.sqrt([(1-pan)/2,(1+pan)/2])[None,:]
drums=read(R/'verification-v058/title-fanfare/drums.wav')[:N]
drums*=.075/max(1e-9,rms(drums));stems['drums']=drums
# Preserve the original signal directly, rather than resynthesizing its melody.
native_gain=.105/max(1e-9,rms(native));stems['native']*=native_gain
mix=sum(stems.values());y=master(mix)
for name,x in stems.items():write(Q/(name+'.wav'),x)
write(Q/'title-master.wav',y);encode(Q/'title-master.wav',D/'title.ogg')
encode(Q/'title-master.wav',L/'初始界面-原版旋律电吉他架子鼓-v060.mp3')
manifest=json.loads((R/'art/v058-music/manifest.json').read_text(encoding='utf8'))
for t in manifest['tracks']:t['file']='../v058-music/'+t['file']
for t in manifest['cues'].values():t['file']='../v058-music/'+t['file']
tr=dict(id='title',file='title.ogg',duration=N/SR,sampleRate=SR,loop=False,loopStart=0,loopEnd=N/SR,
 source='Unmodified native Japan-ROM title fanfare plus clean electric guitar doubling both native square voices and recorded drum kit',
 sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),sha256=hashlib.sha256((D/'title.ogg').read_bytes()).hexdigest())
manifest['cues']['title']=tr;manifest['version']=8;manifest['titleListeningApproved']=False
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
(D/'title.json').write_text(json.dumps(tr,ensure_ascii=False,indent=2),encoding='utf8')
shutil.copy2(R/'art/v058-music/Bass-GeneralUser-GS-LICENSE.txt',D/'GeneralUser-GS-LICENSE.txt')
shutil.copy2(R/'art/v058-music/BigRustyDrums-CC0-LICENSE.txt',D/'BigRustyDrums-CC0-LICENSE.txt')
(Q/'title-notes.json').write_text(json.dumps(notes,indent=2),encoding='utf8')
decoded=decode(D/'title.ogg');report=dict(passed=bool(gate_errors==0 and np.isfinite(decoded).all() and np.abs(decoded).max()<1 and len(decoded)==N),
 duration=N/SR,loop=False,nativeSignalRetained=True,nativeGain=native_gain,nativeResidualMax=float(np.abs(stems['native']-native*native_gain).max()),
 gateErrors=gate_errors,peak=float(np.abs(decoded).max()),stemsRMS={k:rms(v) for k,v in stems.items()},
 newHarmony=False,stageOneSplice=False,gameplayTracksChanged=False,listeningApproved=False)
assert report['passed'];(Q/'audio-report.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report),flush=True)
