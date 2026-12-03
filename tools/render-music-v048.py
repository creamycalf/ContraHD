"""Re-orchestrate ROM-derived note/gate events; no generic replacement tune."""
from pathlib import Path
import json,hashlib,subprocess,wave,sys,math
import numpy as np
R=Path(__file__).resolve().parents[1];Q=R/'verification-v048';D=R/'art/v048-music';D.mkdir(exist_ok=True)
sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe();SR=32000
rng=np.random.default_rng(48048);manifest={'version':1,'style':'electronic rock: original lead/bass notes and gates, distorted harmonic guitar timbre, bass, original-noise-triggered drums and restrained stereo delay','source':'Japan original ROM APU event transcription in an isolated frozen-gameplay music fixture; not an AI-generated generic melody','tracks':[]}
loop_analysis=json.loads((Q/'music-loop-analysis.json').read_text())
def write_wav(path,data):
 with wave.open(str(path),'wb') as out:
  out.setnchannels(2);out.setsampwidth(2);out.setframerate(SR);out.writeframes((np.clip(data,-1,1)*32767).astype('<i2').tobytes())
for stage in range(1,9):
 source=Q/f'state-music-{stage}.json';d=json.loads(source.read_text());a=np.zeros((d['frames'],8),dtype=np.int32)
 for i,e in enumerate(d['events']):a[e[0]:d['events'][i+1][0] if i+1<len(d['events']) else d['frames']]=e[1:]
 # Pitch/gate equality, rather than guessing a bar length from wall time.
 keys=a[:,[0,2,4,7]].copy();keys[:,3]=(keys[:,3]>0)
 best=(0,0)
 for lag in range(480,3601):
  match=np.all(keys[240:d['frames']-lag]==keys[240+lag:d['frames']],axis=1).mean()
  if match>best[0]:best=(float(match),lag)
 score,loop=loop_analysis[stage-1]['best'][0]
 assert score>.85,'No reliable musical cycle'
 start=next((i for i in range(240,min(900,d['frames']-loop-1)) if a[i,0]!=a[i-1,0] and a[i,1]>0 and np.all(a[i,[0,2,4]]==a[i+loop,[0,2,4]])),240)
 end=min(d['frames'],start+loop);length=end/60;count=round(length*SR);mix=np.zeros((count,2),np.float32)
 for ch,pan,gain in [(0,-.16,.20),(1,.28,.12),(2,0,.23)]:
  periods=a[:end,ch*2];volumes=a[:end,ch*2+1];beg=0
  while beg<end:
   p=periods[beg];stop=beg+1
   while stop<end and periods[stop]==p:stop+=1
   if p>7 and volumes[beg:stop].max()>0:
    lo=round(beg/60*SR);hi=min(count,round(stop/60*SR));t=np.arange(hi-lo,dtype=np.float32)/SR;f=1789773/((32 if ch==2 else 16)*(p+1));f=min(6000,max(28,f))
    env=np.interp(t*60,np.arange(stop-beg),volumes[beg:stop]/15).astype(np.float32)
    attack=np.minimum(1,t/.005);release=np.minimum(1,(len(t)/SR-t)/.012);env*=attack*release
    phase=2*np.pi*f*t
    if ch<2:
     tone=np.zeros_like(t)
     for k in range(1,9):tone+=np.sin(phase*k+(k%2)*.15)/k*np.exp(-t*(.8+k*.18))
     tone+=.16*np.sin(phase*1.002)+.08*np.sin(phase*.998)
     tone=np.tanh(tone*2.7)*env
    else:tone=(np.sin(phase)+.24*np.sin(phase*2)+.08*np.sin(phase*3))*env
    mix[lo:hi,0]+=tone*gain*(1-pan);mix[lo:hi,1]+=tone*gain*(1+pan)
   beg=stop
 # Preserve the original noise-triggered rhythm; modernize only the drum tone.
 noise=a[:end,7];attacks=np.where((noise>3)&(np.r_[0,noise[:-1]]<=3))[0];last=-99;hits=0
 for f in attacks:
  if f-last<3:continue
  last=f;hits+=1;lo=round(f/60*SR);duration=.20 if hits%2 else .14;n=min(round(duration*SR),count-lo)
  if n<=0:continue
  t=np.arange(n)/SR;white=rng.normal(0,1,n).astype(np.float32);high=white-np.convolve(white,np.ones(7)/7,'same')
  if hits%4 in [1,3]:drum=np.sin(2*np.pi*(43*t+1.2*(1-np.exp(-t*30))))*np.exp(-t*22)*.42+white*np.exp(-t*140)*.08
  else:drum=high*np.exp(-t*32)*.17+np.sin(2*np.pi*180*t)*np.exp(-t*30)*.12
  mix[lo:lo+n]+=drum[:,None]
 # New rock backbeat follows the source score's dominant six/seven-frame
 # subdivision. The melody/bass event timeline itself is never retimed.
 unit=7 if loop_analysis[stage-1]['noteDurations'][0][1]==7 else 6
 quarter=unit*4
 for beat,f in enumerate(range(0,end,quarter)):
  lo=round(f/60*SR);n=min(round(.26*SR),count-lo);t=np.arange(n)/SR;white=rng.normal(0,1,n).astype(np.float32)
  if beat%2==0:
   drum=(np.sin(2*np.pi*(46*t+1.5*(1-np.exp(-t*35))))*np.exp(-t*24)+white*np.exp(-t*180)*.11)*.30
  else:
   high=white-np.convolve(white,np.ones(9)/9,'same');drum=(high*np.exp(-t*23)*.42+np.sin(2*np.pi*185*t)*np.exp(-t*29)*.23)*.24
  mix[lo:lo+n]+=drum[:,None]
 for f in range(0,end,quarter//2):
  p=a[f,4]
  if p<=7:continue
  lo=round(f/60*SR);n=min(round(.16*SR),count-lo);t=np.arange(n)/SR;root=1789773/(32*(p+1))*2;phase=2*np.pi*root*t
  chord=np.tanh((np.sin(phase)+.65*np.sin(phase*1.5)+.4*np.sin(phase*2)+.15*np.sin(phase*3))*3)*np.exp(-t*16)*np.minimum(1,t/.003)*.065
  mix[lo:lo+n,0]+=chord;mix[lo:lo+n,1]+=chord*.82
 # Quiet eighth-note cymbal layer follows the median native note subdivision.
 step=unit
 for f in range(0,end,max(4,step)):
  lo=round(f/60*SR);n=min(round(.045*SR),count-lo);t=np.arange(n)/SR;white=rng.normal(0,1,n).astype(np.float32);hat=(white-np.convolve(white,np.ones(5)/5,'same'))*np.exp(-t*100)*.025
  mix[lo:lo+n,0]+=hat*.75;mix[lo:lo+n,1]+=hat
 dry=mix.copy();delay=round(step/60*SR*1.5)
 if delay<count:mix[delay:,0]+=dry[:-delay,1]*.13;mix[delay:,1]+=dry[:-delay,0]*.13
 # Eight-millisecond ramps avoid a waveform discontinuity at the note-aligned
 # loop; some tracks contain native vibrato/phrase variants, not byte repeats.
 seam=round(start/60*SR);ramp=min(256,count-seam);mix[seam:seam+ramp]*=np.linspace(0,1,ramp)[:,None];mix[-ramp:]*=np.linspace(1,0,ramp)[:,None]
 peak=float(np.abs(mix).max());mix*=.88/max(.88,peak)
 wav=Q/f'music-stage-{stage}-mix.wav';write_wav(wav,mix)
 dest=D/f'stage-{stage}-rock.ogg'
 subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(wav),'-af','highpass=f=35,lowpass=f=12500,equalizer=f=220:t=q:w=0.7:g=1.5,acompressor=threshold=0.25:ratio=2.2:attack=15:release=130,alimiter=limit=0.91','-c:a','libvorbis','-q:a','5','-threads','2',str(dest)],check=True)
 row=dict(stage=stage,file=dest.name,musicCodes=d['diagnostic'][0]['slots'][6:10],sampleRate=SR,duration=length,loopStart=start/60,loopEnd=end/60,loopMatch=score,loopExact=score==1,cycleFrames=loop,events=len(d['events']),sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),bytes=dest.stat().st_size,peakBeforeMaster=peak,subdivisionFrames=step,quarterFrames=quarter,noiseTriggeredDrums=hits,newRockBackbeat=True)
 manifest['tracks'].append(row);print(json.dumps(row),flush=True)
 if stage==1:subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(dest),'-t','24','-c:a','libmp3lame','-q:a','2',str(D/'第一关-电子摇滚试听.mp3')],check=True)
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
