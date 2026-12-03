"""Mix-only revision: soften guitar fizz and bring the existing drum kit forward.

No new notes, instruments, tempo changes or event rescheduling. Uses the v056
corrected score (stage 1 uses its retained v055 stems). Does not re-amplify or
claim to undo nonlinear distortion: this is subtractive EQ and stem balance.
"""
from pathlib import Path
import hashlib,json,shutil,subprocess,sys,wave
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'))
sys.path.insert(1,str(R/'build-cache/music-python'))
sys.path.insert(2,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,welch
SR=44100;FF=imageio_ffmpeg.get_ffmpeg_exe()
Q=R/'verification-v057';D=R/'art/v057-music';L=R/'art/v057-listening'
for p in [Q,D,L]:p.mkdir(parents=True,exist_ok=True)
old=json.loads((R/'art/v056-music/manifest.json').read_text(encoding='utf8'))
names=['lead','harmony','rhythm-0','rhythm-1','bass','drums']
gains={'lead':-1.8,'harmony':-1.8,'rhythm-0':-3.0,'rhythm-1':-3.0,'bass':0,'drums':1.3}
def load(p):
 sr,x=wavfile.read(p);assert sr==SR and x.dtype==np.int16
 return x.astype(float)/32768
def rms(x):return float(np.sqrt(np.mean(x*x)))
def write(p,x,floating=False):
 assert np.isfinite(x).all()
 if floating:
  wavfile.write(p,SR,x.astype(np.float32));return
 assert np.max(np.abs(x))<1
 with wave.open(str(p),'wb') as w:
  w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
  w.writeframes((x*32767).astype('<i2').tobytes())
def bell(f,q,db):
 # RBJ peaking EQ, represented as a single SOS for zero-phase filtering.
 a=10**(db/40);w=2*np.pi*f/SR;alpha=np.sin(w)/(2*q);c=np.cos(w)
 b=np.array([1+alpha*a,-2*c,1-alpha*a]);den=np.array([1+alpha/a,-2*c,1-alpha/a])
 return np.r_[b/den[0],den/den[0]][None,:]
def soften(x,at,rhythm=False):
 # filtfilt doubles each section's dB gain, so bell gains are half the target.
 sos=np.vstack([butter(2,95 if rhythm else 85,btype='highpass',fs=SR,output='sos'),
  bell(2900,.9,-1.25),bell(4600,.85,-1.75),
  butter(2,5100 if rhythm else 5500,fs=SR,output='sos')])
 # Include next-loop context without moving or stretching samples.
 ext=np.concatenate([np.zeros((SR,2)),x,x[at:at+SR]])
 return sosfiltfilt(sos,ext,axis=0)[SR:SR+len(x)]
def high_energy(x):
 f,p=welch(x.mean(axis=1),fs=SR,nperseg=4096)
 return float(np.sum(p[(f>=4500)&(f<=11000)]))
rows=[];snips=[]
for tr in old['tracks']:
 stage=tr['stage'];src=R/f'verification-v0{55 if stage==1 else 56}/stage-{stage}'
 dest=Q/f'stage-{stage}';dest.mkdir(exist_ok=True)
 stems={n:load(src/(n+'.wav')) for n in names};n=len(stems['bass']);at=round(tr['loopStart']*SR)
 assert n==round(tr['loopEnd']*SR) and all(len(x)==n for x in stems.values())
 summed=sum(stems.values());premix=load(src/'mix-before-master.wav')
 # Recover the old pre-master peak-normalization factor outside its folded
 # one-second release tail. Keep that existing tail instead of discarding it.
 indices=np.r_[np.arange(0,at,31),np.arange(at+SR,n,31)]
 indices=indices[np.max(np.abs(stems['drums'][indices]),axis=1)<.98]
 normal=float(np.sum(premix[indices]*summed[indices])/np.sum(summed[indices]**2))
 residual=premix/normal-summed
 reconstruction=rms(residual[indices])/rms(summed[indices]);assert reconstruction<.002
 tail=np.zeros_like(residual);tail[at:at+SR]=residual[at:at+SR]
 # Old PCM16 diagnostic drum stems clipped a few peak samples; the original
 # normalized pre-master did not. Recover those missing peaks before applying
 # drum gain, using the premix residual only where that stem was saturated.
 clipped=np.abs(stems['drums'])>.999;clipped[at:at+SR]=False
 stems['drums'][clipped]+=residual[clipped]
 out={};details={}
 for name,x in stems.items():
  y=soften(x,at,name.startswith('rhythm')) if name not in ['bass','drums'] else x.copy()
  # Maintain both corrected melodic voices' relative RMS; soften their spectra
  # without accidentally making one native voice the quiet accompaniment again.
  target=rms(x)*10**(gains[name]/20);y*=target/max(rms(y),1e-12)
  out[name]=y
  details[name]=dict(gainDB=gains[name],beforeRMS=rms(x),afterRMS=rms(y),
   highBandChangeDB=float(10*np.log10(max(high_energy(y),1e-20)/max(high_energy(x),1e-20))),
   sourceSHA256=hashlib.sha256((src/(name+'.wav')).read_bytes()).hexdigest())
  write(dest/(name+'.wav'),y,floating=True)
 # The old folded tail is inseparable in cached stems. Retain it as a shared
 # release bus at -0.5dB; no new note or drum trigger is synthesized at the seam.
 mix=sum(out.values())+tail*10**(-.5/20)
 mix*=.88/max(.88,float(np.max(np.abs(mix))));write(dest/'mix-before-master.wav',mix)
 raw=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(dest/'mix-before-master.wav'),
  '-af','highpass=f=35,equalizer=f=250:t=q:w=0.8:g=-1,acompressor=threshold=0.34:ratio=1.5:attack=30:release=90,loudnorm=I=-14:TP=-2:LRA=9',
  '-ar',str(SR),'-f','f32le','-'])
 master=np.frombuffer(raw,'<f4').reshape(-1,2).copy();assert len(master)==n
 ramp=round(.008*SR);master[at:at+ramp]*=np.linspace(0,1,ramp)[:,None];master[-ramp:]*=np.linspace(1,0,ramp)[:,None]
 write(dest/'master.wav',master)
 audio=D/tr['file'];subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(dest/'master.wav'),'-c:a','libvorbis','-q:a','6',str(audio)],check=True)
 decoded=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(audio),'-ar',str(SR),'-ac','2','-f','f32le','-'])
 x=np.frombuffer(decoded,'<f4').reshape(-1,2)
 row=dict(stage=stage,duration=len(x)/SR,peak=float(np.max(np.abs(x))),nonfinite=int(np.sum(~np.isfinite(x))),
  loopJump=float(np.max(np.abs(x[-1]-x[at]))),normalizationRecovered=normal,reconstructionRelativeError=reconstruction,
  recoveredDrumStemPeakSamples=int(np.sum(clipped)),
  stemChanges=details,foldedTail='existing shared release bus retained at -0.5dB',
  drumToMelodyChangeDB=gains['drums']-gains['lead'],drumToRhythmChangeDB=gains['drums']-gains['rhythm-0'])
 row['passed']=row['peak']<1 and not row['nonfinite'] and row['loopJump']<.02 and len(x)==n and all(details[z]['highBandChangeDB']<-3 for z in ['lead','harmony','rhythm-0','rhythm-1'])
 assert row['passed'],row
 for name in ['melody-events.json','drum-events.json']:
  shutil.copy2(src/name,dest/name);assert (dest/name).read_bytes()==(src/name).read_bytes()
 new={**tr,'sha256':hashlib.sha256(audio.read_bytes()).hexdigest(),'bytes':audio.stat().st_size,
  'arrangement':'v057-softer-guitar-fizz-drums-forward-mix-only','stemsRMS':{k:rms(v) for k,v in out.items()},
  'peak':row['peak'],'mixChanges':row}
 (D/f'stage-{stage}.json').write_text(json.dumps(new,ensure_ascii=False,indent=2),encoding='utf8')
 rows.append(new)
 begin=round(tr['loopStart']*SR);snippet=master[begin:begin+10*SR].copy()
 fade=round(.04*SR);snippet[:fade]*=np.linspace(0,1,fade)[:,None];snippet[-fade:]*=np.linspace(1,0,fade)[:,None]
 if snips:snips.append(np.zeros((round(.35*SR),2)))
 snips.append(snippet)
 if stage==1:
  sample=master[:36*SR].copy();sample[-round(.4*SR):]*=np.linspace(1,0,round(.4*SR))[:,None]
  write(L/'first-stage-36s.wav',sample)
  subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(L/'first-stage-36s.wav'),'-c:a','libmp3lame','-q:a','1',str(L/'第一关-吉他柔化架子鼓增强-v057.mp3')],check=True)
 print(json.dumps(dict(stage=stage,passed=row['passed'],peak=row['peak'],guitarHighBandDB={k:round(v['highBandChangeDB'],2) for k,v in details.items() if k not in ['bass','drums']})),flush=True)
for p in (R/'art/v056-music').iterdir():
 if p.is_file() and p.suffix not in ['.ogg','.mp3'] and p.name!='manifest.json' and not p.name.startswith('stage-'):shutil.copy2(p,D/p.name)
manifest={**old,'version':6,'style':'v057 softened guitar fizz; existing acoustic drums +1.3dB, melodic guitars -1.8dB, rhythm guitars -3dB',
 'tracks':rows,'styleApproved':'v054 direction retained; v057 mix is awaiting user audition'}
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
write(L/'eight-stages-brief.wav',np.concatenate(snips))
subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(L/'eight-stages-brief.wav'),'-c:a','libmp3lame','-q:a','1',str(L/'八关-吉他柔化架子鼓增强-短听-v057.mp3')],check=True)
report=dict(passed=True,notesAndDrumEventsByteIdentical=True,tempoAndLoopParametersUnchanged=True,
 listeningApproved=False,actualReamping=False,rows=[t['mixChanges'] for t in rows])
(Q/'audio-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('Eight mix revisions and previews exported; no notes or drum events changed.',flush=True)
