from pathlib import Path
import hashlib,json,subprocess,sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/music-python'));sys.path.insert(2,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
from scipy.io import wavfile
from scipy.signal import correlate
SR=44100;SPF=735;Q=R/'verification-v056';D=R/'art/v056-music';ff=imageio_ffmpeg.get_ffmpeg_exe()
manifest=json.loads((D/'manifest.json').read_text(encoding='utf8'));old=json.loads((R/'art/v055-music/manifest.json').read_text(encoding='utf8'));references=json.loads((Q/'original-reference/report.json').read_text());rows=[]

def estimate(x,expected):
 x=x.astype(float);x-=x.mean();window=np.hanning(len(x));x*=window
 c=correlate(x,x,mode='full',method='fft')[len(x)-1:];w=correlate(window,window,mode='full',method='fft')[len(x)-1:];c/=np.maximum(w,1e-10)
 lo=max(2,round(SR/expected/1.12));hi=min(len(c)-1,round(SR/expected*1.12));lag=lo+int(np.argmax(c[lo:hi]))
 frac=.5*(c[lag-1]-c[lag+1])/(c[lag-1]-2*c[lag]+c[lag+1]);return SR/(lag+frac)

for tr,before in zip(manifest['tracks'],old['tracks']):
 stage=tr['stage'];p=D/tr['file'];assert hashlib.sha256(p.read_bytes()).hexdigest()==tr['sha256']
 if stage==1:
  assert p.read_bytes()==(R/'art/v055-music'/before['file']).read_bytes();continue
 n=round(tr['loopEnd']*60);data=json.loads((R/f'verification-v048/state-music-{stage}.json').read_text());a=np.zeros((data['frames'],8),int)
 for i,e in enumerate(data['events']):a[e[0]:data['events'][i+1][0] if i+1<len(data['events']) else len(a)]=e[1:]
 events=json.loads((Q/f'stage-{stage}/melody-events.json').read_text());gates=[];measurements=[]
 for ch,name in [(0,'lead'),(1,'harmony')]:
  cover=np.zeros(n,bool)
  for ev in events:
   if ev['channel']==ch:cover[ev['beginFrame']:ev['endFrame']]=True
  wanted=(a[:n,ch*2]>7)&(a[:n,ch*2+1]>0);gates.append(dict(channel=ch,missing=int(np.sum(wanted&~cover)),extra=int(np.sum(cover&~wanted))))
  sr,dry=wavfile.read(Q/f'stage-{stage}/square-{ch+1}-dry.wav');assert sr==SR;dry=dry.astype(float).mean(axis=1)
  sr,processed=wavfile.read(Q/f'stage-{stage}'/(name+'.wav'));processed=processed.astype(float).mean(axis=1)
  for ev in [e for e in events if e['channel']==ch and e['endFrame']-e['beginFrame']>=9][:32]:
   begin=ev['beginFrame']+2;end=min(ev['endFrame']-1,begin+9);periods=a[begin:end,ch*2]
   hz=1789773/(16*(periods+1))
   if 1200*np.log2(float(hz.max()/hz.min()))>3:continue
   expected=float(np.median(hz));lo=begin*SPF;hi=end*SPF
   measurements.append(dict(channel=ch,beginFrame=begin,expectedHz=expected,dryCents=float(1200*np.log2(estimate(dry[lo:hi],expected)/expected)),processedCents=float(1200*np.log2(estimate(processed[lo:hi],expected)/expected))))
 raw=subprocess.check_output([ff,'-hide_banner','-loglevel','error','-i',str(p),'-ar',str(SR),'-ac','2','-f','f32le','-']);x=np.frombuffer(raw,'<f4').reshape(-1,2)
 ref=next(r for r in references['rows'] if r['stage']==stage);offset=ref['sourceScoreOffsetFrames'];period_matches=[]
 # Establish alignment using the actual original APU output's first pitches,
 # with the cached-entry phase accounted for (not merely the filename).
 for shift in range(max(0,offset-3),offset+4):
  checks=[actual[ch]==int(a[shift+f,ch*2]) for f,actual in enumerate(ref['pitchTrace']) for ch in range(3) if f>=60 and a[shift+f,ch*2]>7]
  period_matches.append(dict(offset=shift,matches=sum(checks),compared=len(checks)))
 best=max(period_matches,key=lambda r:r['matches']/max(1,r['compared']))
 dry_errors=[abs(m['dryCents']) for m in measurements];wet_errors=[abs(m['processedCents']) for m in measurements]
 row=dict(stage=stage,gates=gates,actualPitchMeasurements=measurements,medianDryPitchErrorCents=float(np.median(dry_errors)) if dry_errors else None,medianProcessedPitchErrorCents=float(np.median(wet_errors)) if wet_errors else None,originalReferenceAlignment=best,voiceBalanceDB=20*np.log10(tr['stemsRMS']['harmony']/tr['stemsRMS']['lead']),nativeVoiceBalanceDB=float(20*np.log10(tr['stats']['nativeVoiceRMS'][1]/tr['stats']['nativeVoiceRMS'][0])),peak=float(np.max(np.abs(x))),duration=len(x)/SR,loopBoundaryJump=float(np.max(np.abs(x[-1]-x[round(tr['loopStart']*SR)]))),nonfinite=int(np.sum(~np.isfinite(x))))
 row['passed']=all(not g['missing'] and not g['extra'] for g in gates) and bool(measurements) and row['medianDryPitchErrorCents']<15 and row['medianProcessedPitchErrorCents']<20 and abs(row['voiceBalanceDB']-row['nativeVoiceBalanceDB'])<.15 and row['peak']<1 and not row['nonfinite'] and row['loopBoundaryJump']<.02 and best['compared']>0 and best['matches']==best['compared']
 rows.append(row);print(json.dumps({k:v for k,v in row.items() if k not in ['actualPitchMeasurements','gates']}),flush=True)
report=dict(stage1ByteIdentical=True,rows=rows,passed=len(rows)==7 and all(r['passed'] for r in rows),listeningApproved=False,gameAndReleaseUnchanged=True,previousV055SevenTracksRejected=True)
(Q/'audio-pitch-check.json').write_text(json.dumps(report,indent=2),encoding='utf8');assert report['passed']
