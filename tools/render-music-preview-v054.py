"""Build on the user-preferred v053: tighter riff kicks and controlled fills."""
from pathlib import Path
import functools,hashlib,json,re,shutil,subprocess,sys,wave
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/music-python'));sys.path.insert(2,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,resample_poly
SR=44100;N=36*SR;SPF=735;TAIL=2*SR
P=R/'verification-v053-music';Q=R/'verification-v054-music';D=R/'art/v054-music-preview'
Q.mkdir(exist_ok=True);D.mkdir(exist_ok=True)
B=R/'build-cache/music-v051/BigRustyDrums'
provenance=json.loads((B.parent/'drum-provenance.json').read_text());mapping=provenance['mapping']
FF=imageio_ffmpeg.get_ffmpeg_exe();events=[];used=set();counter={};scheduled=set()

def rms(x):return float(np.sqrt(np.mean(x*x)))
def level(x,target):return x*target/max(1e-9,rms(x))
def pan(x,p):return x[:,None]*np.array([np.sqrt((1-p)/2),np.sqrt((1+p)/2)])[None,:]
def write(path,x):
 with wave.open(str(path),'wb') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())

@functools.lru_cache(maxsize=90)
def sample(path):
 p=B/path;used.add(path)
 raw=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(p),'-ar',str(SR),'-ac','1','-f','f32le','-'])
 x=np.frombuffer(raw,'<f4').astype(float)
 active=np.flatnonzero(np.abs(x)>max(1e-6,float(np.max(np.abs(x)))*.001))
 if len(active):x=x[max(0,int(active[0])-16):]
 return x

buses={name:np.zeros((N+TAIL,2)) for name in ['kick','snare','toms','cymbals']}
prefixes={'kick':'kick_24/kick/kick','snare':'snare_14/center/top','bottom':'snare_14/center/btm','rim':'snare_14/rimshot/top','hat':'hihat_14/cl/cl','open':'hihat_14/open/cl','crash':'crash_17/cr/oh','high':'tom_14/center/cl','mid':'tom_15/center/cl','low':'tom_18/center/cl'}
peaks={'kick':.95,'snare':.80,'bottom':.42,'rim':.82,'hat':.32,'open':.42,'crash':.66,'high':.74,'mid':.77,'low':.80}

def hit(kind,f,velocity=1,p=0,soft=False,duration=None):
 if not 0<=f<2160:return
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
 pos=round(f*SPF);end=min(len(buses[bus]),pos+len(x));buses[bus][pos:end]+=pan(x[:end-pos],p)*velocity
 events.append(dict(kind=kind,frame=f,velocity=velocity,pan=p,sample=path))

intro=299
for start,stop in [(0,intro),(intro,2160)]:
 for bar,base in enumerate(range(start,stop,96)):
  # Kick accents share the v052 rhythm guitar's actual six-frame riff grid.
  kicks=[[0,12,18,36,48,60,66,84],[0,12,36,42,48,60,84,90],[0,18,24,36,48,66,72,84],[0,12,18,36,48,60,72,78,84,90]]
  for step in kicks[bar%4]:
   if base+step<stop:hit('kick',base+step,1 if step in [0,48] else .88)
  # Short double-pedal bursts appear as the theme develops, with open space
  # between them. Avoid a constant machine-gun layer through the whole song.
  if start==intro and bar>=4 and bar%4 in [1,3]:
   for step in ([48,54,60,66] if bar%4==1 else [0,6,12,18,72,78,84,90]):
    if base+step<stop:hit('kick',base+step,.84 if step%12 else .94)
  for step in [24,72]:
   if bar%4==3 and step==72:continue
   if base+step<stop:
    hit('rim' if step==72 else 'snare',base+step,1,-.07,duration=.62)
    hit('bottom',base+step,.25,-.07,duration=.40)
  if bar%4 in [0,2] and base+66<stop:hit('snare',base+66,.24,-.07,soft=True,duration=.15)
  for step in range(0,96,12):
   if base+step>=stop:continue
   opened=(step==84 and bar%2==1) or (start==intro and bar>=8 and step==36 and bar%2==0)
   hit('open' if opened else 'hat',base+step,.78 if step%24==0 else .56,-.34,soft=step%24!=0,duration=.19 if opened else .095)
  if bar%2==0:hit('crash',base,.95 if bar%4==0 else .70,-.58 if bar%4==0 else .58,duration=2.0)
  # A short tom pickup every two bars; one longer fill at four-bar boundaries.
  if bar%2==1:
   steps=[60,66,72,78,84,90] if bar%4==3 else [84,90]
   kinds=['snare','snare','high','mid','low','low'] if len(steps)==6 else ['mid','low']
   for j,(step,kind) in enumerate(zip(steps,kinds)):
    if base+step<stop:hit(kind,base+step,.73+j*.045,[-.07,-.07,-.42,-.05,.42,.5][j] if len(steps)==6 else [-.05,.45][j],duration=.48)
   for step in [72,84,90]:
    if base+step<stop:hit('kick',base+step,.83)

# Intro pickup and clear cymbal attack on the main-theme entrance.
for step,kind,p in [(72,'snare',-.07),(78,'high',-.4),(84,'mid',0),(90,'low',.45)]:hit(kind,step,.85,p,duration=.48)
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
drums=drums[:N]
build=np.ones(N)
for bar,base in enumerate(range(intro,2160,96)):
 lo=base*SPF;hi=min(N,(base+96)*SPF)
 build[lo:hi]=.96 if bar<4 else 1.0 if bar<8 else 1.04 if bar<12 else 1.08
drums*=build[:,None]
drums=level(drums,.145)
write(Q/'drums.wav',drums)
stems={}
for name in ['lead','harmony','rhythm-0','rhythm-1','bass']:
 src=P/(name+'.wav');sr,x=wavfile.read(src);assert sr==SR and x.shape==(N,2)
 stems[name]=x.astype(float)/32768;shutil.copy2(src,Q/src.name)
 # Make a small, fast pocket in the rhythm guitars for each real kick event.
 # Pitch, timing and the lead melody stay unchanged.
 if name.startswith('rhythm-'):
  duck=np.ones(N)
  for event in events:
   if event['kind']!='kick':continue
   lo=event['frame']*SPF;n=min(round(.055*SR),N-lo)
   duck[lo:lo+n]=np.minimum(duck[lo:lo+n],1-.085*np.exp(-np.arange(n)/(SR*.017)))
  stems[name]*=duck[:,None]*1.045
  write(Q/(name+'.wav'),stems[name])
stems['drums']=drums
mix=sum(stems.values());write(Q/'mix-before-master.wav',mix*.88/max(.88,float(np.max(np.abs(mix)))))
raw=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(Q/'mix-before-master.wav'),'-af','highpass=f=35,equalizer=f=250:t=q:w=0.8:g=-1,acompressor=threshold=0.34:ratio=1.5:attack=30:release=90,loudnorm=I=-14:TP=-2:LRA=9','-ar',str(SR),'-ac','2','-f','f32le','-'])
master=np.frombuffer(raw,'<f4').reshape(-1,2).copy();assert len(master)==N
master[-round(.4*SR):]*=np.linspace(1,0,round(.4*SR))[:,None]
dest=D/'第一关-热血摇滚推进版-v054.wav';write(dest,master);mp3=dest.with_suffix('.mp3')
subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(dest),'-c:a','libmp3lame','-q:a','1',str(mp3)],check=True)
for name in ['Emilyguitar-CC0-LICENSE.txt','BigRustyDrums-CC0-LICENSE.txt','Bass-GeneralUser-GS-LICENSE.txt','Chameleon-GPL-3-LICENSE.txt','Cabinet-IR-SOURCE.md']:shutil.copy2(R/'art/v052-music-preview'/name,D/name)
old=json.loads((R/'art/v053-music-preview/production.json').read_text(encoding='utf8'))
report=dict(version='v054-rock-drive-audition',duration=36,sampleRate=SR,channels=2,sourceSHA256=old['sourceSHA256'],unchangedBandStems={name:hashlib.sha256((Q/(name+'.wav')).read_bytes()).hexdigest() for name in ['lead','harmony','bass']},processedRhythmStems=['rhythm-0','rhythm-1'],stemRMS={name:rms(x) for name,x in stems.items()},drumGainRelativeToV053DB=float(20*np.log10(rms(drums)/old['stemRMS']['drums'])),drumHits=counter,recordedDrumSource=provenance,usedDrumSamples=[dict(file=p,sha256=hashlib.sha256((B/p).read_bytes()).hexdigest()) for p in sorted(used)],inheritedBandProduction='art/v053-music-preview/production.json',referenceRecordingsUsed=False,referenceAudioAuditioned=False,gameModified=False,listeningStatus='User said v053 much better and requested further strengthening; v054 pending audition',outputs={p.name:dict(bytes=p.stat().st_size,sha256=hashlib.sha256(p.read_bytes()).hexdigest()) for p in [dest,mp3]})
(D/'production.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
(Q/'drum-events.json').write_text(json.dumps(events,indent=2),encoding='utf8')
shutil.copy2(P/'melody-events.json',Q/'melody-events.json')
print(json.dumps(dict(duration=36,drumGainDB=report['drumGainRelativeToV053DB'],drumHits=counter,outputs=report['outputs']),ensure_ascii=False),flush=True)
