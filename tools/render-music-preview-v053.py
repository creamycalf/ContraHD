"""Feature an acoustic drum kit over the unchanged v052 guitar/bass stems."""
from pathlib import Path
import functools,hashlib,json,re,shutil,subprocess,sys,wave
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/music-python'));sys.path.insert(2,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,resample_poly
SR=44100;N=36*SR;SPF=735;TAIL=2*SR
P=R/'verification-v052-music';Q=R/'verification-v053-music';D=R/'art/v053-music-preview'
Q.mkdir(exist_ok=True);D.mkdir(exist_ok=True)
B=R/'build-cache/music-v051/BigRustyDrums'
provenance=json.loads((B.parent/'drum-provenance.json').read_text());mapping=provenance['mapping']
FF=imageio_ffmpeg.get_ffmpeg_exe();events=[];used=set();counter={}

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
  # Four-beat rock backbeat, with the kick responding to the guitar riff.
  kicks=[[0,12,36,48,60,78],[0,18,36,48,66,72,84],[0,12,30,48,60,78],[0,18,36,48,60,66,84]]
  for step in kicks[bar%4]:
   if base+step<stop:hit('kick',base+step,1 if step in [0,48] else .88)
  for step in [24,72]:
   if base+step<stop:
    hit('rim' if step==72 else 'snare',base+step,1,-.07,duration=.62)
    hit('bottom',base+step,.25,-.07,duration=.40)
  if bar%2==1 and base+60<stop:hit('snare',base+60,.29,-.07,soft=True,duration=.16)
  for step in range(0,96,12):
   if base+step>=stop:continue
   opened=step==84 and bar%2==1
   hit('open' if opened else 'hat',base+step,.78 if step%24==0 else .56,-.34,soft=step%24!=0,duration=.19 if opened else .095)
  if bar%2==0:hit('crash',base,.90 if bar%4==0 else .67,-.58 if bar%4==0 else .58,duration=2.0)
  # A short tom pickup every two bars; one longer fill at four-bar boundaries.
  if bar%2==1:
   steps=[66,72,78,84,90] if bar%4==3 else [78,84,90]
   kinds=['snare','high','mid','low','low'] if len(steps)==5 else ['high','mid','low']
   for j,(step,kind) in enumerate(zip(steps,kinds)):
    if base+step<stop:hit(kind,base+step,.76+j*.04,[-.07,-.42,-.05,.42,.5][j] if len(steps)==5 else [-.42,-.05,.45][j],duration=.48)
   for step in [72,84,90]:
    if base+step<stop:hit('kick',base+step,.83)

# Intro pickup and clear cymbal attack on the main-theme entrance.
for step,kind,p in [(72,'snare',-.07),(78,'high',-.4),(84,'mid',0),(90,'low',.45)]:hit(kind,step,.85,p,duration=.48)
hit('crash',intro,1,.56,duration=2.1)

# Short stereo room reflections unite the close microphones. They are a
# synthetic room send, not a claim of an additional recorded room microphone.
drums=sum(buses.values());room=np.zeros_like(drums)
for delay,gain in [(13,.065),(23,.045),(37,.026),(61,.015)]:
 n=round(SR*delay/1000);room[n:]+=drums[:-n,::-1]*gain
drums+=room
drums[:,0]=sosfilt(butter(2,32,btype='highpass',fs=SR,output='sos'),drums[:,0])
drums[:,1]=sosfilt(butter(2,32,btype='highpass',fs=SR,output='sos'),drums[:,1])
# About 3.8 dB more drum-to-band energy than v052 at the same output LUFS.
drums=level(drums[:N],.140)
write(Q/'drums.wav',drums)
stems={}
for name in ['lead','harmony','rhythm-0','rhythm-1','bass']:
 src=P/(name+'.wav');sr,x=wavfile.read(src);assert sr==SR and x.shape==(N,2)
 stems[name]=x.astype(float)/32768;shutil.copy2(src,Q/src.name)
stems['drums']=drums
mix=sum(stems.values());write(Q/'mix-before-master.wav',mix*.88/max(.88,float(np.max(np.abs(mix)))))
raw=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(Q/'mix-before-master.wav'),'-af','highpass=f=35,equalizer=f=250:t=q:w=0.8:g=-1,acompressor=threshold=0.32:ratio=1.6:attack=28:release=95,loudnorm=I=-14:TP=-2:LRA=9','-ar',str(SR),'-ac','2','-f','f32le','-'])
master=np.frombuffer(raw,'<f4').reshape(-1,2).copy();assert len(master)==N
master[-round(.4*SR):]*=np.linspace(1,0,round(.4*SR))[:,None]
dest=D/'第一关-架子鼓加强摇滚试听-v053.wav';write(dest,master);mp3=dest.with_suffix('.mp3')
subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(dest),'-c:a','libmp3lame','-q:a','1',str(mp3)],check=True)
for name in ['Emilyguitar-CC0-LICENSE.txt','BigRustyDrums-CC0-LICENSE.txt','Bass-GeneralUser-GS-LICENSE.txt','Chameleon-GPL-3-LICENSE.txt','Cabinet-IR-SOURCE.md']:shutil.copy2(R/'art/v052-music-preview'/name,D/name)
old=json.loads((R/'art/v052-music-preview/production.json').read_text(encoding='utf8'))
report=dict(version='v053-drum-kit-audition',duration=36,sampleRate=SR,channels=2,sourceSHA256=old['sourceSHA256'],unchangedBandStems={name:hashlib.sha256((Q/(name+'.wav')).read_bytes()).hexdigest() for name in stems if name!='drums'},stemRMS={name:rms(x) for name,x in stems.items()},drumGainRelativeToV052DB=float(20*np.log10(rms(drums)/old['stemRMS']['drums'])),drumHits=counter,recordedDrumSource=provenance,usedDrumSamples=[dict(file=p,sha256=hashlib.sha256((B/p).read_bytes()).hexdigest()) for p in sorted(used)],inheritedBandProduction='art/v052-music-preview/production.json',referenceRecordingsUsed=False,referenceAudioAuditioned=False,gameModified=False,listeningStatus='Pending user; stronger acoustic drum kit requested',outputs={p.name:dict(bytes=p.stat().st_size,sha256=hashlib.sha256(p.read_bytes()).hexdigest()) for p in [dest,mp3]})
(D/'production.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
(Q/'drum-events.json').write_text(json.dumps(events,indent=2),encoding='utf8')
shutil.copy2(P/'melody-events.json',Q/'melody-events.json')
print(json.dumps(dict(duration=36,drumGainDB=report['drumGainRelativeToV052DB'],drumHits=counter,outputs=report['outputs']),ensure_ascii=False),flush=True)
