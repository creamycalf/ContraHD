"""Full-stage v054-style recorded guitar/amp/drums arrangement.

Reference videos are direction references only: no recording extracted or used.
Original Japan-ROM event timeline remains the source for melody and bass.
"""
from pathlib import Path
import argparse,functools,hashlib,json,re,shutil,subprocess,sys,wave
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/music-python'));sys.path.insert(2,str(R/'build-cache/video-python'))
import numpy as np,tinysoundfont,imageio_ffmpeg
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,resample_poly,iirpeak,iirnotch,lfilter
SR=44100;SPF=735;TAIL=SR
parser=argparse.ArgumentParser();parser.add_argument('--stage',type=int,required=True);args=parser.parse_args();stage=args.stage
assert 2<=stage<=8
previous=json.loads((R/'art/v050-music/manifest.json').read_text(encoding='utf8'))
track=previous['tracks'][stage-1];FRAMES=round(track['loopEnd']*60);intro=round(track['loopStart']*60)
SECONDS=FRAMES/60;N=FRAMES*SPF;unit=track['subdivisionFrames'];quarter=unit*4;bar=unit*16;half=unit*8
Q=R/f'verification-v056/stage-{stage}';D=R/'art/v056-music';Q.mkdir(parents=True,exist_ok=True);D.mkdir(exist_ok=True)
G=R/'build-cache/music-v051/Emilyguitar';B=R/'build-cache/music-v051/BigRustyDrums'
FF=imageio_ffmpeg.get_ffmpeg_exe();rng=np.random.default_rng(52052)
from neural_amp_v052 import process as captured_amp
source=R/f'verification-v048/state-music-{stage}.json';data=json.loads(source.read_text())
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
tuning=json.loads((R/'verification-v056/sample-tuning.json').read_text())

def guitar(midi,n,rr,muted=False):
 pitch=np.broadcast_to(np.asarray(midi,dtype=float),n)
 key=min(samples,key=lambda k:abs(k-float(np.median(pitch))))
 sample_path=samples[key][rr%len(samples[key])];x=load(sample_path);ratio=2**((pitch-key)/12-tuning[sample_path.name]['cents']/1200)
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
  lo=beg*SPF;body=(end-beg)*SPF;release=round(.008*SR);n=min(body+release,len(dry)-lo)
  t=np.arange(n)/SPF
  pitch=np.interp(t,np.arange(end-beg),midi[beg:end]);env=np.interp(t,np.arange(end-beg),vol[beg:end]/maxv)**.7
  env*=np.minimum(1,np.arange(n)/max(1,int(.0015*SR)))
  env[body:]*=np.linspace(1,0,n-body)
  sound=guitar(pitch,n,attacks+rr_offset)*env
  dry[lo:lo+n]+=sound
  attacks+=1;new_pitches.append(dict(channel=ch,beginFrame=beg,endFrame=end,midi=float(midi[beg])))
  beg=end
 stats['guitar-'+str(ch)+'-'+str(rr_offset)]=dict(attacks=attacks,firstFrame=int(np.flatnonzero(valid)[0]))
 write(Q/f'square-{ch+1}-dry.wav',stereo(dry,0)[:N]*.5/max(.5,float(np.abs(dry).max())))
 return level(stereo(amp(dry,10,True),pan),target)

# Respect original relative voice energy rather than labelling channel 2 a
# permanently quiet harmony. NES scores exchange melody between both channels.
voice_energy=np.sqrt(np.mean(np.where(a[:FRAMES,[0,2]]>7,a[:FRAMES,[1,3]],0).astype(float)**2,axis=0))
voice_targets=voice_energy/np.linalg.norm(voice_energy)*.090
stats['nativeVoiceRMS']=voice_energy.tolist();stats['voiceTargets']=voice_targets.tolist()
stems['lead']=original_guitar(0,-.10,float(voice_targets[0]),0)
stems['harmony']=original_guitar(1,.10,float(voice_targets[1]),2)

# Rhythmic guitars now double actual native bass pitches, including its cents.
# No inferred chord root, added fifth, or guessed major/minor harmony.
for side,pan in [(0,-.82),(1,.82)]:
 dry=np.zeros(N+TAIL);attacks=0;f=0
 while f<FRAMES:
  p,v=a[f,4:6]
  if p<=7 or not v:f+=1;continue
  begin=f;native=69+12*np.log2(1789773/(32*(p+1))/440);key=round(native);f+=1
  while f<FRAMES and a[f,4]>7 and a[f,5]>0 and round(69+12*np.log2(1789773/(32*(a[f,4]+1))/440))==key:f+=1
  body=min((f-begin)*SPF,round(.14*SR));n=body+round(.005*SR)
  native_path=69+12*np.log2(1789773/(32*(a[begin:f,4]+1))/440)
  shift=12*np.floor((51-float(np.median(native_path)))/12)
  pitch=np.interp(np.arange(n)/SPF,np.arange(f-begin),native_path)+shift
  x=guitar(pitch,n,attacks+side,True)+.18*guitar(pitch+12,n,attacks+side+1,True)
  x[-round(.005*SR):]*=np.linspace(1,0,round(.005*SR))
  lo=begin*SPF+round(side*.003*SR);end=min(len(dry),lo+n);dry[lo:end]+=x[:end-lo];attacks+=1
 stems['rhythm-'+str(side)]=level(stereo(amp(dry,14+side),pan),.048)
 stats['rhythm-'+str(side)]=dict(attacks=attacks,pitchSource='native bass unison and octave only; no added fifth or inferred chord')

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

provenance=json.loads((B.parent/'drum-provenance.json').read_text());mapping=provenance['mapping'];events=[];counter={};scheduled=set()
@functools.lru_cache(maxsize=90)
def sample(path):
 p=B/path;used.add(str(p.relative_to(R)))
 raw=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(p),'-ar',str(SR),'-ac','1','-f','f32le','-'])
 x=np.frombuffer(raw,'<f4').astype(float)
 active=np.flatnonzero(np.abs(x)>max(1e-6,float(np.max(np.abs(x)))*.001))
 if len(active):x=x[max(0,int(active[0])-16):]
 return x

buses={name:np.zeros((N+TAIL,2)) for name in ['kick','snare','toms','cymbals']}
prefixes={'kick':'kick_24/kick/kick','snare':'snare_14/center/top','bottom':'snare_14/center/btm','rim':'snare_14/rimshot/top','hat':'hihat_14/cl/cl','open':'hihat_14/open/cl','crash':'crash_17/cr/oh','high':'tom_14/center/cl','mid':'tom_15/center/cl','low':'tom_18/center/cl'}
peaks={'kick':.95,'snare':.80,'bottom':.42,'rim':.82,'hat':.32,'open':.42,'crash':.66,'high':.74,'mid':.77,'low':.80}

def hit(kind,f,velocity=1,p=0,soft=False,duration=None):
 f=int(round(f))
 if not 0<=f<FRAMES:return
 # One drummer cannot strike the same instrument twice at precisely the same
 # instant. Keep a single event when a fill overlaps the underlying groove.
 instrument='snare' if kind in ['snare','rim'] else kind
 if (instrument,f) in scheduled:return
 scheduled.add((instrument,f))
 paths=mapping[prefixes[kind]];layers=sorted({int(re.search(r'_vl(\d+)',s)[1]) for s in paths})
 layer=layers[0 if soft else -1];choices=[s for s in paths if int(re.search(r'_vl(\d+)',s)[1])==layer]
 count=counter.get(kind,0);counter[kind]=count+1;path=choices[count%len(choices)];x=sample(path).copy()
 x*=peaks[kind]/max(1e-8,float(np.max(np.abs(x))))
 if duration is not None and len(x)>round(duration*SR):
  x=x[:round(duration*SR)];fade=min(len(x),round(.025*SR));x[-fade:]*=np.linspace(1,0,fade)
 bus='kick' if kind=='kick' else 'snare' if kind in ['snare','bottom','rim'] else 'toms' if kind in ['high','mid','low'] else 'cymbals'
 pos=round(f*SPF);end=min(len(buses[bus]),pos+len(x));buses[bus][pos:end]+=stereo(x[:end-pos],p)*velocity
 events.append(dict(kind=kind,frame=f,velocity=velocity,pan=p,sample=path))

for start,stop in [(0,intro),(intro,FRAMES)]:
 for bar,base in enumerate(range(start,stop,16*unit)):
  # Kick accents share the v052 rhythm guitar's actual six-frame riff grid.
  kicks=[[0,12,18,36,48,60,66,84],[0,12,36,42,48,60,84,90],[0,18,24,36,48,66,72,84],[0,12,18,36,48,60,72,78,84,90]]
  for step in kicks[bar%4]:
   if base+step*unit/6<stop:hit('kick',base+step*unit/6,1 if step in [0,48] else .88)
  # Short double-pedal bursts appear as the theme develops, with open space
  # between them. Avoid a constant machine-gun layer through the whole song.
  if start==intro and bar>=4 and bar%4 in [1,3]:
   for step in ([48,54,60,66] if bar%4==1 else [0,6,12,18,72,78,84,90]):
    if base+step*unit/6<stop:hit('kick',base+step*unit/6,.84 if step%12 else .94)
  for step in [24,72]:
   if bar%4==3 and step==72:continue
   if base+step*unit/6<stop:
    hit('rim' if step==72 else 'snare',base+step*unit/6,1,-.07,duration=.62)
    hit('bottom',base+step*unit/6,.25,-.07,duration=.40)
  if bar%4 in [0,2] and base+11*unit<stop:hit('snare',base+11*unit,.24,-.07,soft=True,duration=.15)
  for step in range(0,96,12):
   if base+step*unit/6>=stop:continue
   opened=(step==84 and bar%2==1) or (start==intro and bar>=8 and step==36 and bar%2==0)
   hit('open' if opened else 'hat',base+step*unit/6,.78 if step%24==0 else .56,-.34,soft=step%24!=0,duration=.19 if opened else .095)
  if bar%2==0:hit('crash',base,.95 if bar%4==0 else .70,-.58 if bar%4==0 else .58,duration=2.0)
  # A short tom pickup every two bars; one longer fill at four-bar boundaries.
  if bar%2==1:
   steps=[60,66,72,78,84,90] if bar%4==3 else [84,90]
   kinds=['snare','snare','high','mid','low','low'] if len(steps)==6 else ['mid','low']
   for j,(step,kind) in enumerate(zip(steps,kinds)):
    if base+step*unit/6<stop:hit(kind,base+step*unit/6,.73+j*.045,[-.07,-.07,-.42,-.05,.42,.5][j] if len(steps)==6 else [-.05,.45][j],duration=.48)
   for step in [72,84,90]:
    if base+step*unit/6<stop:hit('kick',base+step*unit/6,.83)

# Intro pickup and clear cymbal attack on the main-theme entrance.
for step,kind,p in [(72,'snare',-.07),(78,'high',-.4),(84,'mid',0),(90,'low',.45)]:hit(kind,step*unit/6,.85,p,duration=.48)
hit('crash',intro,1,.56,duration=2.1)

def process_bus(x,filters):
 raw=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0','-af',filters,'-f','f32le','-'],input=x.astype('<f4').tobytes())
 return np.frombuffer(raw,'<f4').reshape(-1,2).astype(float)

# Give the recorded kick a low body and the snare a defined attack before the
# common room send. Parallel compression adds drum body while retaining dry hits.
buses['kick']=process_bus(buses['kick'],'equalizer=f=72:t=q:w=0.9:g=1.7,equalizer=f=3000:t=q:w=1:g=1.0')
buses['snare']=process_bus(buses['snare'],'equalizer=f=190:t=q:w=0.9:g=1.2,equalizer=f=2600:t=q:w=1:g=1.3')
close=buses['kick']+buses['snare']+buses['toms']
parallel=process_bus(close,'acompressor=threshold=0.12:ratio=4:attack=12:release=80:makeup=1.8')

# Short stereo room reflections unite the close microphones. They are a
# synthetic room send, not a claim of an additional recorded room microphone.
drums=sum(buses.values())+.18*parallel;room=np.zeros_like(drums)
for delay,gain in [(13,.065),(23,.045),(37,.026),(61,.015)]:
 n=round(SR*delay/1000);room[n:]+=drums[:-n,::-1]*gain
drums+=room
drums[:,0]=sosfilt(butter(2,32,btype='highpass',fs=SR,output='sos'),drums[:,0])
drums[:,1]=sosfilt(butter(2,32,btype='highpass',fs=SR,output='sos'),drums[:,1])
# The bus receives a mild section build, not a large blanket volume increase.
build=np.ones(N+TAIL)
for bar,base in enumerate(range(intro,FRAMES,16*unit)):
 lo=base*SPF;hi=min(N,(base+16*unit)*SPF)
 build[lo:hi]=.96 if bar<4 else 1.0 if bar<8 else 1.04 if bar<12 else 1.08
drums*=build[:,None]
drums*=.145/max(1e-9,rms(drums[:N]))
write(Q/'drums.wav',drums[:N])

# The accepted v054 mix creates a short pocket for each kick in the rhythm pair.
for name in ['rhythm-0','rhythm-1']:
 duck=np.ones(N+TAIL)
 for event in events:
  if event['kind']!='kick':continue
  lo=event['frame']*SPF;n=min(round(.055*SR),len(duck)-lo)
  duck[lo:lo+n]=np.minimum(duck[lo:lo+n],1-.085*np.exp(-np.arange(n)/(SR*.017)))
 stems[name]*=duck[:,None]*1.045
stems['drums']=drums;stats['drumHits']=counter

# Small cross-channel lead reflections; dry rhythm preserves attack clarity.
# Two native melodic voices remain dry and centred for pitch clarity.
mix=sum(stems.values());mix[intro*SPF:intro*SPF+TAIL]+=mix[N:N+TAIL];mix=mix[:N]
for name,x in stems.items():write(Q/(name+'.wav'),x[:N])
write(Q/'mix-before-master.wav',mix*.88/max(.88,float(np.abs(mix).max())))
mastered=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(Q/'mix-before-master.wav'),'-af','highpass=f=35,equalizer=f=250:t=q:w=0.8:g=-1,acompressor=threshold=0.34:ratio=1.5:attack=30:release=90,loudnorm=I=-14:TP=-2:LRA=9','-ar',str(SR),'-f','f32le','-'])
master=np.frombuffer(mastered,'<f4').reshape(-1,2).copy();assert len(master)==N
# Keep native loop points and wrap recorded releases into their next iteration.
# A brief de-click ramp prevents a PCM edge at the loop; no whole-track fade.
ramp=round(.008*SR);at=intro*SPF
master[at:at+ramp]*=np.linspace(0,1,ramp)[:,None];master[-ramp:]*=np.linspace(1,0,ramp)[:,None]
dest=D/f'stage-{stage}-driven-rock.ogg';wav=Q/'master.wav';write(wav,master)
subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(wav),'-c:a','libvorbis','-q:a','6',str(dest)],check=True)
if stage==1:
 subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(wav),'-t','36','-af','afade=t=out:st=35.6:d=0.4','-c:a','libmp3lame','-q:a','1',str(D/'第一关-正式摇滚版试听-v055.mp3')],check=True)
shutil.copy2(G/'LICENSE',D/'Emilyguitar-CC0-LICENSE.txt');shutil.copy2(B/'LICENSE',D/'BigRustyDrums-CC0-LICENSE.txt')
shutil.copy2(R/'build-cache/music-v050/GeneralUser-GS-LICENSE.txt',D/'Bass-GeneralUser-GS-LICENSE.txt')

base={k:v for k,v in track.items() if k not in ['instrumentPrograms','noteAttacks','peakBeforeMaster']}
report={**base,'file':dest.name,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'bytes':dest.stat().st_size,'arrangement':'v056-native-voice-balance-no-guessed-chords','stemsRMS':{name:rms(x[:N]) for name,x in stems.items()},'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'stats':stats,'referenceRecordingsUsed':False,'peak':float(np.abs(master).max()),'nonfinite':int((~np.isfinite(master)).sum())}
(D/f'stage-{stage}.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
(Q/'melody-events.json').write_text(json.dumps(new_pitches,indent=2),encoding='utf8')
(Q/'drum-events.json').write_text(json.dumps(events,indent=2),encoding='utf8')
(Q/'used-samples.json').write_text(json.dumps([dict(file=p,sha256=hashlib.sha256((R/p).read_bytes()).hexdigest()) for p in sorted(used)],indent=2),encoding='utf8')
print(json.dumps(dict(stage=stage,duration=SECONDS,peak=report['peak'],bytes=report['bytes'])),flush=True)
