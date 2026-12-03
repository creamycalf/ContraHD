"""Original ROM score, with a wider symphonic rock arrangement (no retiming)."""
from pathlib import Path
import hashlib,json,subprocess,sys,wave
import numpy as np

R=Path(__file__).resolve().parents[1]
Q=R/'verification-v049';Q.mkdir(exist_ok=True)
D=R/'art/v049-music';D.mkdir(exist_ok=True)
sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe();SR=32000
old=json.loads((R/'art/v048-music/manifest.json').read_text(encoding='utf8'))
manifest=dict(version=2,style='symphonic hard rock: original melody and bass event timing; double rhythm guitars, reinforced bass, acoustic-style synthetic drums, tom fills, crashes, octave/fifth string ensemble and brass accents',source=old['source'],synthesizedInstruments=True,tracks=[])

def wav(path,data):
 with wave.open(str(path),'wb') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
  w.writeframes((np.clip(data,-1,1)*32767).astype('<i2').tobytes())

for stage,track in enumerate(old['tracks'],1):
 rng=np.random.default_rng(49000+stage)
 source=R/f'verification-v048/state-music-{stage}.json'
 score=json.loads(source.read_text(encoding='utf8'));end=round(track['loopEnd']*60)
 start=round(track['loopStart']*60);loop=end-start
 a=np.zeros((score['frames'],8),np.int32)
 for i,e in enumerate(score['events']):
  a[e[0]:score['events'][i+1][0] if i+1<len(score['events']) else len(a)]=e[1:]
 count=round(end/60*SR);mix=np.zeros((count,2),np.float32)
 stems={k:np.zeros_like(mix) for k in ['lead','bass','guitars','orchestra','drums']}
 unit=track['subdivisionFrames'];quarter=unit*4;bar=quarter*4

 def add(stem,f,sound,gain=1,pan=0):
  sound=np.asarray(sound,dtype=np.float32);lo=round(f/60*SR)
  n=min(len(sound),count-lo)
  if n<=0:return
  stereo=sound[:n,None]*np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)],np.float32)*gain
  stems[stem][lo:lo+n]+=stereo
  # Let the last cymbal/string release cross the musical loop boundary.
  if lo>=round(start/60*SR) and len(sound)>n:
   tail=sound[n:];pos=round(start/60*SR);n2=min(len(tail),count-pos)
   stems[stem][pos:pos+n2]+=tail[:n2,None]*np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)],np.float32)*gain

 def noise(n,width=9):
  x=rng.normal(0,1,n).astype(np.float32)
  return x-np.convolve(x,np.ones(width)/width,'same')

 # Original two lead voices and bass, including original rests and volumes.
 for ch,gain,pan in [(0,.26,-.10),(1,.16,.18),(2,.34,0)]:
  periods=a[:end,ch*2];volumes=a[:end,ch*2+1];beg=0
  while beg<end:
   p=periods[beg];stop=beg+1
   while stop<end and periods[stop]==p:stop+=1
   if p>7 and volumes[beg:stop].max()>0:
    n=round(stop/60*SR)-round(beg/60*SR);t=np.arange(n,dtype=np.float32)/SR
    f=np.clip(1789773/((32 if ch==2 else 16)*(p+1)),28,6000);phase=2*np.pi*f*t
    env=np.interp(t*60,np.arange(stop-beg),volumes[beg:stop]/15)
    env*=np.minimum(1,t/.004)*np.minimum(1,(n/SR-t)/.014)
    if ch<2:
     tone=np.zeros(n,np.float32)
     for h in range(1,min(11,int(11000/f))+1):
      tone+=np.sin(phase*h+.12*(h%2))*np.exp(-t*(1+h*.26))/(h**1.15)
     tone=np.tanh(1.65*tone)*.77+.10*np.sin(phase*1.0015)
     tone*=1+.008*np.sin(2*np.pi*5.1*t)*np.minimum(1,t/.12)
     add('lead',beg,tone*env,gain,pan)
    else:
     tone=np.tanh((np.sin(phase)+.26*np.sin(phase*2)+.12*np.sin(phase*3))*.95)
     add('bass',beg,tone*env,gain)
   beg=stop

 # Separate intro and complete loop: drum/phrase accents recur at loop start.
 for section_lo,section_hi in [(0,start),(start,end)]:
  if section_hi<=section_lo:continue
  beats=list(range(section_lo,section_hi,quarter))
  for beat,f in enumerate(beats):
   final=section_hi-f<=quarter*2
   # Kick on downbeats, plus eighth-note pickups; snare on 2 and 4.
   kick_offsets=[0] if beat%2==0 else ([quarter//2] if beat%4==3 and not final else [])
   for offset in kick_offsets:
    if f+offset>=section_hi:continue
    t=np.arange(round(.32*SR))/SR
    kick=(np.sin(2*np.pi*(49*t+1.7*(1-np.exp(-t*36))))*np.exp(-t*18)+noise(len(t))*np.exp(-t*200)*.10)
    add('drums',f+offset,kick,.49)
   if beat%2:
    t=np.arange(round(.27*SR))/SR
    snare=noise(len(t),13)*np.exp(-t*24)*.44+(np.sin(2*np.pi*177*t)+.4*np.sin(2*np.pi*326*t))*np.exp(-t*27)*.25
    add('drums',f,snare,.57,.05)
   # Wide crash accents; four-bar drum fills and final pickup.
   if beat%16==0:
    t=np.arange(round(1.25*SR))/SR
    crash=noise(len(t),3)*np.exp(-t*4.6)*np.minimum(1,t/.001)
    crash+=(np.sin(2*np.pi*3471*t)+np.sin(2*np.pi*5213*t))*.08*np.exp(-t*6)
    add('drums',f,crash,.11,(-.52 if beat%32==0 else .52))
   if beat%16==15 or (final and beat==len(beats)-1):
    for j,offset in enumerate(range(0,min(quarter,section_hi-f),unit)):
     t=np.arange(round(.23*SR))/SR;hz=[164,138,110,88][j%4]
     tom=np.sin(2*np.pi*(hz*t+.25*(1-np.exp(-t*28))))*np.exp(-t*17)+noise(len(t))*np.exp(-t*70)*.12
     add('drums',f+offset,tom,.25,(-.5+j*.32))
  for h,f in enumerate(range(section_lo,section_hi,unit)):
   open_hat=h%8==6;dur=.16 if open_hat else .045;t=np.arange(round(dur*SR))/SR
   hat=noise(len(t),3)*np.exp(-t*(27 if open_hat else 90))
   add('drums',f,hat,.058 if h%2==0 else .032,.42)

 # Double-tracked power chords follow the native bass. Octave and fifth only:
 # no guessed major/minor thirds conflicting with the original melody.
 for section_lo,section_hi in [(0,start),(start,end)]:
  for step,f in enumerate(range(section_lo,section_hi,max(1,quarter//2))):
   p=a[f,4]
   if p<=7 or not a[f,5]:continue
   root=1789773/(32*(p+1))*2
   n=round(min(.22,(section_hi-f)/60+.03)*SR);t=np.arange(n)/SR
   for pan,detune in [(-.78,.9988),(.78,1.0012)]:
    sig=np.zeros(n,np.float32)
    for interval,level in [(1,1),(1.5,.72),(2,.4)]:
     for h in range(1,7):
      hz=root*interval*h*detune
      if hz<8500:sig+=np.sin(2*np.pi*hz*t+rng.uniform(-.03,.03))*level/(h**1.25)
    sig=np.tanh(sig*1.9)*np.exp(-t*(12 if step%4 else 8))*np.minimum(1,t/.003)
    sig*=np.minimum(1,(n/SR-t)/.018)
    add('guitars',f,sig,.15,pan)

 # String ensemble follows one native bass note per beat, with slow edges.
 # Brass doubles original lead pitches on phrase accents rather than inventing
 # a competing fanfare. Both are synthesized harmonic instrument approximations.
 for section_lo,section_hi in [(0,start),(start,end)]:
  for beat,f in enumerate(range(section_lo,section_hi,quarter)):
   p=a[f,4]
   if p>7 and a[f,5]:
    root=1789773/(32*(p+1))*2;dur=min(quarter/60,(section_hi-f)/60)
    t=np.arange(round((dur+.12)*SR))/SR
    env=np.minimum(1,t/.065)*np.clip((dur+.12-t)/.18,0,1)
    for pan,det in [(-.55,.997),(.55,1.003)]:
     sig=np.zeros(len(t),np.float32)
     for interval,level in [(1,.6),(2,1),(3,.30),(4,.28)]:
      for h in range(1,5):
       hz=root*interval*h*det
       if hz<9000:sig+=np.sin(2*np.pi*hz*t+.018*np.sin(2*np.pi*5.3*t))/(h**1.8)*level
     add('orchestra',f,sig*env,.075,pan)
   if beat%4==0 and a[f,0]>7 and a[f,1]>0:
    root=1789773/(16*(a[f,0]+1));dur=min(quarter/60*.85,(section_hi-f)/60)
    # Match the note's actual release, never sustain a melody over its next note.
    for k in range(f+1,min(section_hi,f+quarter)):
     if a[k,0]!=a[f,0] or not a[k,1]:dur=min(dur,(k-f)/60);break
    t=np.arange(max(1,round(dur*SR)))/SR;env=np.minimum(1,t/.022)*np.minimum(1,(dur-t)/.045)
    brass=np.zeros(len(t),np.float32)
    for h in range(1,7):
     if root*h<9000:brass+=np.sin(2*np.pi*root*h*t)*np.exp(-t*h*.9)/(h**.95)
    add('orchestra',f,brass*env,.105,-.15)

 # Short cross-channel reflections give depth without blurring the attack.
 lead=stems['lead'].copy();delay=round(unit/60*SR*1.5)
 stems['lead'][delay:,0]+=lead[:-delay,1]*.11;stems['lead'][delay:,1]+=lead[:-delay,0]*.11
 orchestra=stems['orchestra'].copy()
 for seconds,gain in [(.043,.14),(.079,.10),(.131,.065)]:
  d=round(seconds*SR);stems['orchestra'][d:]+=orchestra[:-d,::-1]*gain
 for stem in stems.values():mix+=stem
 # Headroom before a gentle compressor/limiter; no blanket volume-only change.
 peak=float(np.abs(mix).max());mix*=.91/max(.91,peak)
 dest=D/f'stage-{stage}-symphonic-rock.ogg';path=Q/f'music-stage-{stage}-mix.wav';wav(path,mix)
 processed=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(path),'-af','highpass=f=32,lowpass=f=12500,equalizer=f=85:t=q:w=0.8:g=1.8,equalizer=f=280:t=q:w=0.8:g=-1.3,equalizer=f=2200:t=q:w=0.8:g=1.2,acompressor=threshold=0.22:ratio=2.0:attack=18:release=140:makeup=1.25,alimiter=limit=0.91:level=false','-f','f32le','-'])
 master=np.frombuffer(processed,'<f4').reshape(-1,2).copy();assert len(master)==count
 # Smooth AFTER filters/limiter lookahead, which otherwise shifts the seam.
 seam=round(start/60*SR);ramp=256
 master[seam:seam+ramp]*=np.linspace(0,1,ramp)[:,None]
 master[-ramp:]*=np.linspace(1,0,ramp)[:,None]
 mastered=Q/f'music-stage-{stage}-master.wav';wav(mastered,master)
 subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(mastered),'-c:a','libvorbis','-q:a','5','-threads','2',str(dest)],check=True)
 row={**track,'file':dest.name,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'bytes':dest.stat().st_size,'peakBeforeMaster':peak,'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'arrangement':'symphonic-rock-v049','stemsRMS':{k:float(np.sqrt(np.mean(v*v))) for k,v in stems.items()}}
 manifest['tracks'].append(row)
 print(json.dumps(dict(stage=stage,bytes=row['bytes'],peak=peak,loop=[track['loopStart'],track['loopEnd']])),flush=True)
 if stage==1:
  subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(dest),'-t','32','-c:a','libmp3lame','-q:a','2',str(D/'第一关-热血交响摇滚试听.mp3')],check=True)
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
