"""Sample-based guitar/bass/drum rock arrangement of the original ROM score."""
from pathlib import Path
import argparse,hashlib,json,subprocess,sys,wave
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-python'));sys.path.insert(1,str(R/'build-cache/video-python'))
import numpy as np,tinysoundfont,imageio_ffmpeg
from scipy.signal import butter,sosfilt
SR=44100;SPF=735;FF=imageio_ffmpeg.get_ffmpeg_exe()
Q=R/'verification-v050';D=R/'art/v050-music';Q.mkdir(exist_ok=True);D.mkdir(exist_ok=True)
SF=R/'build-cache/music-v050/GeneralUser-GS.sf2'
old=json.loads((R/'art/v048-music/manifest.json').read_text(encoding='utf8'))
args=argparse.ArgumentParser();args.add_argument('--stage',type=int);args=args.parse_args()
manifest=dict(version=3,style='guitar/bass/drums rock; sampled overdrive lead, restrained second guitar, double muted rhythm guitars, pick bass and Power drum kit; no orchestral/synth pad layers',source=old['source'],sampleLibrary=dict(name='GeneralUser GS 2.0.3',author='S. Christian Collins',source='https://github.com/mrbumpy409/GeneralUser-GS',sha256=hashlib.sha256(SF.read_bytes()).hexdigest()),tracks=[],listeningStatus='v049 was rejected by user; v050 is a new sample-based rock arrangement awaiting listening review')

def wav(path,a):
 with wave.open(str(path),'wb') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(a,-1,1)*32767).astype('<i2').tobytes())

def synth(program,bank=0):
 s=tinysoundfont.Synth(samplerate=SR);sid=s.sfload(str(SF),gain=-6)
 s.program_select(0,sid,bank,program);s.control_change(0,7,115);s.control_change(0,10,64);s.pitchbend_range(0,2)
 return s

def normalize(a,rms):
 return a*(rms/max(1e-6,float(np.sqrt(np.mean(a*a)))))

def panmono(a,pan):
 mono=np.mean(a,axis=1)
 return mono[:,None]*np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)])[None,:]

for stage,tr in enumerate(old['tracks'],1):
 if args.stage and args.stage!=stage:continue
 source=R/f'verification-v048/state-music-{stage}.json';d=json.loads(source.read_text())
 end=round(tr['loopEnd']*60);start=round(tr['loopStart']*60);count=end*SPF;tail=SR
 a=np.zeros((d['frames'],8),np.int32)
 for i,e in enumerate(d['events']):a[e[0]:d['events'][i+1][0] if i+1<len(d['events']) else len(a)]=e[1:]
 stems={};note_counts=[]
 # Preserve note gates and exact original APU pitch through per-frame pitch
 # bend; do not retrigger a guitar for every small native vibrato period change.
 for ch,program,name,target,pan in [(0,29,'lead',.105,-.07),(1,30,'harmony',.037,.18),(2,34,'bass',.112,0)]:
  s=synth(program);parts=[];note=None;lastv=0;age=0;attacks=0;maxvol=max(1,int(a[:end,ch*2+1].max()))
  for f in range(end):
   p,v=map(int,a[f,ch*2:ch*2+2]);midi=69+12*np.log2(1789773/((32 if ch==2 else 16)*(p+1))/440) if p>7 and v>0 else None
   key=int(round(midi)) if midi is not None else None
   retrigger=key!=note or (v-lastv>=max(2,maxvol//2) and age>=2)
   if retrigger:
    if note is not None:s.noteoff(0,note)
    if key is not None:
     s.pitchbend(0,int(np.clip(8192+(midi-key)*4096,0,16383)))
     s.noteon(0,key,104 if ch<2 else 108);attacks+=1
    note=key;age=0
   if key is not None:
    s.pitchbend(0,int(np.clip(8192+(midi-key)*4096,0,16383)))
    s.control_change(0,11,int(127*(v/maxvol)**.65))
   parts.append(np.frombuffer(s.generate_simple(SPF),np.float32).reshape(-1,2).copy());lastv=v;age+=1
  s.notes_off();parts.append(np.frombuffer(s.generate_simple(tail),np.float32).reshape(-1,2).copy())
  stem=np.concatenate(parts);cutoff=5600 if ch<2 else 2600
  stem=sosfilt(butter(2,cutoff,fs=SR,output='sos'),stem,axis=0)
  stems[name]=normalize(panmono(stem,pan),target);note_counts.append(attacks)

 # Muted-guitar eighth-note power chords, voiced below the main melody. The
 # root follows the native bass; fifth/octave avoid guessed major/minor chords.
 unit=tr['subdivisionFrames'];quarter=unit*4;rhythm=np.zeros((count+tail,2),np.float32)
 for side,pan,delay_frames in [(0,-.82,0),(1,.82,.35)]:
  s=synth(28);events={}
  for left,right in [(0,start),(start,end)]:
   for step,f in enumerate(range(left,right,quarter//2)):
    p,v=map(int,a[f,4:6])
    if p<=7 or not v:continue
    midi=69+12*np.log2(1789773/(32*(p+1))/440);key=int(round(midi))
    while key>52:key-=12
    while key<40:key+=12
    pos=round((f+delay_frames)*SPF);off=round((f+delay_frames+quarter*.30)*SPF)
    for k,vel in [(key,113 if step%4==0 else 99),(key+7,78),(key+12,61)]:
     events.setdefault(pos,[]).append((True,k,vel));events.setdefault(min(count,off),[]).append((False,k,0))
  cursor=0;parts=[]
  for pos in sorted(set(events)|{count+tail}):
   if pos>cursor:parts.append(np.frombuffer(s.generate_simple(pos-cursor),np.float32).reshape(-1,2).copy());cursor=pos
   for on,k,vel in events.get(pos,[]):s.noteon(0,k,vel) if on else s.noteoff(0,k)
  dry=np.concatenate(parts);mono=np.mean(dry,axis=1)
  # Muted sampled string through a restrained amp/cabinet stage, not a sine
  # oscillator posing as a guitar. High cut keeps distortion from turning fizzy.
  drive=np.tanh(mono*9);drive=sosfilt(butter(3,4800,fs=SR,output='sos'),drive)
  drive=sosfilt(butter(2,110,btype='highpass',fs=SR,output='sos'),drive)
  stereo=drive[:,None]*np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)])
  rhythm+=normalize(stereo,.048)
 stems['rhythm']=rhythm

 # Sampled rock drum kit. Deliberate backbeat, accents, a few tom pickups;
 # constant synthetic noise hats and orchestral hits from v049 are gone.
 s=synth(16,128);events={};rng=np.random.default_rng(50000+stage)
 def drum(f,key,velocity):
  if f>=end:return
  pos=round(f*SPF);events.setdefault(pos,[]).append((key,int(np.clip(velocity,1,127))))
 for left,right in [(0,start),(start,end)]:
  for beat,f in enumerate(range(left,right,quarter)):
   if beat%2==0:drum(f,36,119)
   if beat%4==2:drum(f+quarter//2,36,97)
   if beat%2==1:drum(f,38,116 if beat%4==3 else 110)
   if beat%16==0:drum(f,49,103)
   if beat%16==15 or right-f<=quarter:
    for j,off in enumerate(range(0,min(quarter,right-f),unit)):
     drum(f+off,[48,47,45,43][j%4],87+j*7)
  for h,f in enumerate(range(left,right,quarter//2)):
   drum(f,46 if h%8==7 else 42,(73 if h%2==0 else 57)+int(rng.integers(-3,4)))
 parts=[];cursor=0
 for pos in sorted(set(events)|{count+tail}):
  if pos>cursor:parts.append(np.frombuffer(s.generate_simple(pos-cursor),np.float32).reshape(-1,2).copy());cursor=pos
  for k,v in events.get(pos,[]):s.noteon(0,k,v)
 stems['drums']=normalize(np.concatenate(parts),.115)

 # Short guitar ambience only. Keep the melody in front and the rhythm dry.
 lead=stems['lead'].copy();delay=round(unit/60*SR*1.5)
 stems['lead'][delay:]+=lead[:-delay,::-1]*.095
 mix=sum(stems.values());loop_sample=start*SPF
 # Cymbal/string releases crossing the last frame recur at the next loop head.
 mix[loop_sample:loop_sample+tail]+=mix[count:count+tail]
 mix=mix[:count];peak=float(np.abs(mix).max());mix*=.88/max(.88,peak)
 raw=Q/f'stage-{stage}-rock-mix.wav';wav(raw,mix)
 processed=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(raw),'-af','highpass=f=32,equalizer=f=280:t=q:w=0.9:g=-1.6,equalizer=f=1800:t=q:w=0.8:g=0.8,acompressor=threshold=0.23:ratio=2.4:attack=18:release=120:makeup=1.15,loudnorm=I=-14:TP=-2:LRA=9','-ar',str(SR),'-f','f32le','-'])
 master=np.frombuffer(processed,'<f4').reshape(-1,2).copy();assert len(master)==count
 ramp=round(.008*SR);master[loop_sample:loop_sample+ramp]*=np.linspace(0,1,ramp)[:,None];master[-ramp:]*=np.linspace(1,0,ramp)[:,None]
 final=Q/f'stage-{stage}-rock-master.wav';wav(final,master)
 dest=D/f'stage-{stage}-guitar-rock.ogg'
 subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(final),'-c:a','libvorbis','-q:a','6',str(dest)],check=True)
 row={**tr,'file':dest.name,'sampleRate':SR,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'bytes':dest.stat().st_size,'arrangement':'sampled-guitar-rock-v050','peakBeforeMaster':peak,'noiseTriggeredDrums':0,'instrumentPrograms':dict(lead=29,harmony=30,rhythm=28,bass=34,drums=[128,16]),'noteAttacks':note_counts,'stemsRMS':{k:float(np.sqrt(np.mean(v*v))) for k,v in stems.items()}}
 manifest['tracks'].append(row);print(json.dumps(dict(stage=stage,bytes=row['bytes'],attacks=note_counts)),flush=True)
 if stage==1:
  subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(dest),'-t','32','-c:a','libmp3lame','-q:a','2',str(D/'第一关-热血吉他摇滚试听.mp3')],check=True)
  wav(Q/'第一关-热血吉他摇滚试听.wav',master[:SR*32])
(D/('stage-1-preview-manifest.json' if args.stage else 'manifest.json')).write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
