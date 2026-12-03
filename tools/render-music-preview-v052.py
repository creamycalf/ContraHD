"""First-stage audition: GuitarML captured amp, cab IR, and revised rock groove.

Reference videos are direction references only: no recording extracted or used.
Original Japan-ROM event timeline remains the source for melody and bass.
"""
from pathlib import Path
import functools,hashlib,json,re,shutil,subprocess,sys,wave
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/music-python'));sys.path.insert(2,str(R/'build-cache/video-python'))
import numpy as np,tinysoundfont,imageio_ffmpeg
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,resample_poly,iirpeak,iirnotch,lfilter
SR=44100;SPF=735;SECONDS=36;FRAMES=SECONDS*60;N=SR*SECONDS;TAIL=SR
Q=R/'verification-v052-music';D=R/'art/v052-music-preview';Q.mkdir(exist_ok=True);D.mkdir(exist_ok=True)
G=R/'build-cache/music-v051/Emilyguitar';B=R/'build-cache/music-v051/BigRustyDrums'
FF=imageio_ffmpeg.get_ffmpeg_exe();rng=np.random.default_rng(52052)
from neural_amp_v052 import process as captured_amp
source=R/'verification-v048/state-music-1.json';data=json.loads(source.read_text())
a=np.zeros((data['frames'],8),np.int32)
for i,e in enumerate(data['events']):a[e[0]:data['events'][i+1][0] if i+1<len(data['events']) else len(a)]=e[1:]
stems={};stats={};used=set();new_pitches=[]

def write(path,x):
 with wave.open(str(path),'wb') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())

def rms(x):return float(np.sqrt(np.mean(x*x)))
def level(x,target):return x*(target/max(1e-8,rms(x)))
def stereo(x,pan):return x[:,None]*np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)])[None,:]
def filt(x,freq,kind='lowpass',order=2):return sosfilt(butter(order,freq,btype=kind,fs=SR,output='sos'),x)

@functools.lru_cache(maxsize=128)
def load(path):
 path=Path(path);used.add(str(path.relative_to(R)))
 if path.suffix=='.wav':
  sr,x=wavfile.read(path)
  if x.dtype.kind=='i':x=x.astype(np.float64)/2**(np.iinfo(x.dtype).bits-1)
  elif x.dtype.kind=='u':x=(x.astype(np.float64)-128)/128
 else:
  raw=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(path),'-f','f32le','-ar',str(SR),'-ac','1','-'])
  x=np.frombuffer(raw,'<f4').copy();sr=SR
 if x.ndim>1:x=np.mean(x,axis=1)
 if sr!=SR:x=resample_poly(x,SR,sr)
 # Remove acquisition lead-in only; retain the pick/hit itself.
 onset=np.flatnonzero(np.abs(x)>max(1e-6,float(np.abs(x).max())*.001))
 if len(onset):x=x[max(0,int(onset[0])-16):]
 return x.astype(np.float64)

semitones={'c':0,'db':1,'d':2,'eb':3,'e':4,'f':5,'gb':6,'g':7,'ab':8,'a':9,'bb':10,'b':11}
samples={}
for path in sorted(G.glob('notes/*_f_rr*.wav')):
 m=re.match(r'([a-g]b?)(\d)_f_rr(\d)',path.stem);key=(int(m[2])+1)*12+semitones[m[1]]
 samples.setdefault(key,[]).append(path)
assert len(samples)>=16

def guitar(midi,n,rr,muted=False):
 pitch=np.broadcast_to(np.asarray(midi,dtype=float),n)
 key=min(samples,key=lambda k:abs(k-float(np.median(pitch))))
 x=load(samples[key][rr%len(samples[key])]);ratio=2**((pitch-key)/12)
 pos=np.r_[0,np.cumsum(ratio[:-1])]
 y=np.interp(pos,np.arange(len(x)),x,left=0,right=0)
 if muted:
  t=np.arange(n)/SR;y*=np.exp(-t*19)
 return y

def amp(x,drive=10,bright=False):
 return captured_amp(x,bright=bright,side=0 if bright else int(drive)%2)

def original_guitar(ch,pan,target,rr_offset):
 dry=np.zeros(N+TAIL);periods=a[:FRAMES,ch*2];vol=a[:FRAMES,ch*2+1];maxv=max(1,vol.max())
 freq=1789773/(16*(np.maximum(periods,8)+1));midi=69+12*np.log2(freq/440)
 rounded=np.rint(midi).astype(int);valid=(periods>7)&(vol>0);beg=0;attacks=0
 while beg<FRAMES:
  if not valid[beg]:beg+=1;continue
  end=beg+1
  while end<FRAMES and valid[end] and rounded[end]==rounded[beg] and not(vol[end]-vol[end-1]>=max(2,maxv//2) and end-beg>=2):end+=1
  lo=beg*SPF;body=(end-beg)*SPF;release=round(.026*SR);n=min(body+release,len(dry)-lo)
  t=np.arange(n)/SPF
  pitch=np.interp(t,np.arange(end-beg),midi[beg:end]);env=np.interp(t,np.arange(end-beg),vol[beg:end]/maxv)**.7
  env*=np.minimum(1,np.arange(n)/max(1,int(.0015*SR)))
  env[body:]*=np.linspace(1,0,n-body)
  sound=guitar(pitch,n,attacks+rr_offset)*env
  dry[lo:lo+n]+=sound
  attacks+=1;new_pitches.append(dict(channel=ch,beginFrame=beg,endFrame=end,midi=float(midi[beg])))
  beg=end
 stats['guitar-'+str(ch)+'-'+str(rr_offset)]=dict(attacks=attacks,firstFrame=int(np.flatnonzero(valid)[0]))
 return level(stereo(amp(dry,10,True),pan),target)

stems['lead']=original_guitar(0,-.05,.078,0)
stems['harmony']=original_guitar(1,.22,.023,2)

# Two independently selected recorded takes; each power chord has a few ms of
# string-to-string pick spacing. Short chugs alternate with open accents.
quarter=24;bar=96;intro=round(4.983333333333333*60)
for side,pan in [(0,-.88),(1,.88)]:
 dry=np.zeros(N+TAIL);attacks=0
 for start,stop in [(0,intro),(intro,FRAMES)]:
  for f in range(start,stop,6):
   step=((f-start)//6)%16
   bar_index=((f-start)//96)%4
   pattern=[[0,2,3,6,8,10,11,14],[0,2,4,6,7,8,10,12,14,15],[0,3,4,6,8,11,12,14],[0,2,3,6,8,10,12,13,14,15]][bar_index]
   if step not in pattern:continue
   # Sustain a stable chord through each half-bar instead of following every
   # passing bass note. Select its most persistent native bass pitch class.
   anchor=start+((f-start)//48)*48;part=a[anchor:min(anchor+48,stop),4:6]
   valid=(part[:,0]>7)&(part[:,1]>0)
   if not valid.any():continue
   notes=np.rint(69+12*np.log2(1789773/(32*(part[valid,0]+1))/440)).astype(int)
   counts=np.bincount(notes%12,minlength=12);root=int(np.argmax(counts))+36
   while root>51:root-=12
   while root<39:root+=12
   opened=step in [0,8] or (bar_index==2 and step==12)
   dur=.19 if opened else .10;n=round(dur*SR)
   lo=f*SPF+(round(.0035*SR) if side else 0)
   chord=np.zeros(n+round(.005*SR))
   for string,(offset,gain) in enumerate([(0,1),(7,.61),(12,.28)]):
    y=guitar(root+offset,n,attacks+side+string,not opened)
    y*=np.minimum(1,(np.arange(n)[::-1]/SR)/.014)
    pos=round(string*.0015*SR);chord[pos:pos+n]+=y*gain
   chord*=1.0 if opened else (.82 if step%2 else .94)
   end=min(len(dry),lo+len(chord));dry[lo:end]+=chord[:end-lo];attacks+=1
 stems['rhythm-'+str(side)]=level(stereo(amp(dry,14+side),pan),.066)
 stats['rhythm-'+str(side)]=dict(attacks=attacks)

# Bass retains the actual native triangle note/gate/cent deviations.
s=tinysoundfont.Synth(samplerate=SR);sf=R/'build-cache/music-v050/GeneralUser-GS.sf2';sid=s.sfload(str(sf),gain=-6)
s.program_select(0,sid,0,34);s.pitchbend_range(0,2);note=None;parts=[]
for f in range(FRAMES):
 p,v=map(int,a[f,4:6]);midi=69+12*np.log2(1789773/(32*(p+1))/440) if p>7 and v>0 else None
 key=int(round(midi)) if midi is not None else None
 if key!=note:
  if note is not None:s.noteoff(0,note)
  if key is not None:s.noteon(0,key,112)
  note=key
 if key is not None:s.pitchbend(0,int(np.clip(8192+(midi-key)*4096,0,16383)))
 parts.append(np.frombuffer(s.generate_simple(SPF),np.float32).reshape(-1,2).copy())
s.notes_off();parts.append(np.frombuffer(s.generate_simple(TAIL),np.float32).reshape(-1,2).copy())
bass=np.mean(np.concatenate(parts),axis=1);bass=filt(bass,2700)
stems['bass']=level(stereo(bass+.10*np.tanh(bass*6),0),.070)

# Multi-take recorded acoustic drums replace the General MIDI kit. Pick the
# hard layer for backbeats and a middle layer for ghost notes / hats.
provenance=json.loads((B.parent/'drum-provenance.json').read_text())
mapping=provenance['mapping'];drums=np.zeros((N+TAIL,2));counter={};drum_events=[]
def hit(kind,f,velocity=1,pan=0,soft=False,max_duration=None):
 prefix={'kick':'kick_24/kick/kick','snare':'snare_14/center/top','snare-bottom':'snare_14/center/btm','rim':'snare_14/rimshot/top','hat':'hihat_14/cl/cl','open':'hihat_14/open/cl','crash':'crash_17/cr/oh','tom-high':'tom_14/center/cl','tom-mid':'tom_15/center/cl','tom-low':'tom_18/center/cl'}[kind]
 paths=mapping[prefix];layers=sorted({int(re.search(r'_vl(\d+)',p)[1]) for p in paths})
 layer=layers[0 if soft else -1];choices=[p for p in paths if int(re.search(r'_vl(\d+)',p)[1])==layer]
 count=counter.get(kind,0);counter[kind]=count+1;x=load(B/choices[count%len(choices)]).copy()
 # Match hit peaks rather than whole-file RMS: long mic tails must not make
 # quiet cymbals and short backbeats hit the limiter at the same strength.
 peaks={'kick':.92,'snare':.74,'rim':.76,'snare-bottom':.40,'hat':.28,'open':.30,'crash':.48,'tom-high':.65,'tom-mid':.65,'tom-low':.68}
 x*=peaks[kind]/max(1e-8,float(np.abs(x).max()))
 if max_duration and len(x)>round(max_duration*SR):
  x=x[:round(max_duration*SR)];fade=min(len(x),round(.015*SR));x[-fade:]*=np.linspace(1,0,fade)
 pos=round(f*SPF);end=min(len(drums),pos+len(x))
 if end>pos:drums[pos:end]+=stereo(x[:end-pos],pan)*velocity
 drum_events.append(dict(kind=kind,frame=f,velocity=velocity))
for start,stop in [(0,intro),(intro,FRAMES)]:
 for beat,f in enumerate(range(start,stop,quarter)):
  # Kick follows the riff; reserve doubles for phrase endings.
  if beat%4 in [0,2]:hit('kick',f,1.0)
  if beat%4 in [0,2] and f+12<stop:hit('kick',f+12,.83)
  if beat%8 in [2,6] and f+18<stop:hit('kick',f+18,.78)
  if beat%2:
   hit('rim' if beat%4==3 else 'snare',f,1.0,.03,max_duration=.50)
   hit('snare-bottom',f,.22,.03,max_duration=.35)
  if beat%8==0:hit('crash',f,.70,-.45 if beat%16==0 else .45,max_duration=1.7)
  if beat%16==15:
   for j in range(4):
    if f+6*j<stop:hit(['snare','tom-high','tom-mid','tom-low'][j],f+6*j,.73+j*.055,-.4+j*.27,max_duration=.38)
   for k in [0,6,12,18]:
    if f+k<stop:hit('kick',f+k,.80)
 for h,f in enumerate(range(start,stop,12)):
  hit('open' if h%8==7 else 'hat',f,.67 if h%2==0 else .46,.40,soft=h%2==1,max_duration=.20 if h%8==7 else .085)
stems['drums']=level(drums,.090);stats['drumHits']=counter

# Small cross-channel lead reflections; dry rhythm preserves attack clarity.
for name in ['lead']:
 dry=stems[name].copy();delay=round(.148*SR);stems[name][delay:]+=dry[:-delay,::-1]*.075
mix=sum(stems.values())[:N]
for name,x in stems.items():write(Q/(name+'.wav'),x[:N])
write(Q/'mix-before-master.wav',mix*.88/max(.88,float(np.abs(mix).max())))
mastered=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(Q/'mix-before-master.wav'),'-af','highpass=f=35,equalizer=f=250:t=q:w=0.8:g=-1.5,acompressor=threshold=0.30:ratio=1.8:attack=25:release=100,loudnorm=I=-14:TP=-2:LRA=9','-ar',str(SR),'-f','f32le','-'])
master=np.frombuffer(mastered,'<f4').reshape(-1,2).copy();assert len(master)==N
# This is a standalone audition: preserve a smooth end rather than claim a
# tested full-stage musical loop from a 36-second cut.
fade=round(.40*SR);master[-fade:]*=np.linspace(1,0,fade)[:,None]
dest=D/'第一关-音箱建模摇滚试听-v052.wav';write(dest,master)
mp3=dest.with_suffix('.mp3')
subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(dest),'-c:a','libmp3lame','-q:a','1',str(mp3)],check=True)
shutil.copy2(G/'LICENSE',D/'Emilyguitar-CC0-LICENSE.txt');shutil.copy2(B/'LICENSE',D/'BigRustyDrums-CC0-LICENSE.txt')
shutil.copy2(R/'build-cache/music-v050/GeneralUser-GS-LICENSE.txt',D/'Bass-GeneralUser-GS-LICENSE.txt')
report=dict(version='v052-first-stage-audition',duration=SECONDS,sampleRate=SR,channels=2,sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),referenceRecordingsUsed=False,referenceAudioAuditioned=False,gameModified=False,styles=['recorded DI electric guitar','GuitarML Chameleon Red LSTM amp model','4x12 cabinet impulse responses','phrase-dependent rhythm riffs','transient-preserving recorded acoustic drums','pick bass'],stats=stats,stemRMS={name:rms(x[:N]) for name,x in stems.items()},peak=float(np.abs(master).max()),rms=rms(master),nonfinite=int((~np.isfinite(master)).sum()),sampleSources=[json.loads((R/'build-cache/music-v051/sample-provenance.json').read_text()),provenance],ampSources=json.loads((R/'build-cache/music-v052/provenance.json').read_text()),usedSamples=[dict(file=p,sha256=hashlib.sha256((R/p).read_bytes()).hexdigest()) for p in sorted(used)],outputs={p.name:dict(bytes=p.stat().st_size,sha256=hashlib.sha256(p.read_bytes()).hexdigest()) for p in [dest,mp3]},listeningStatus='Pending user; previous v051 rejected as not energetic enough; reference audio not acquired')
(D/'production.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
(Q/'melody-events.json').write_text(json.dumps(new_pitches,indent=2),encoding='utf8')
(Q/'drum-events.json').write_text(json.dumps(drum_events,indent=2),encoding='utf8')
print(json.dumps(dict(duration=SECONDS,peak=report['peak'],rms=report['rms'],outputs=report['outputs']),ensure_ascii=False),flush=True)
