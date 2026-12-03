from pathlib import Path
import hashlib,json,subprocess,sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
D=R/'art/v055-music';Q=R/'verification-v055';ff=imageio_ffmpeg.get_ffmpeg_exe()
manifest=json.loads((D/'manifest.json').read_text(encoding='utf8'));old=json.loads((R/'art/v050-music/manifest.json').read_text(encoding='utf8'));rows=[]
for t,b in zip(manifest['tracks'],old['tracks']):
 stage=t['stage'];p=D/t['file'];assert hashlib.sha256(p.read_bytes()).hexdigest()==t['sha256']
 for key in ['stage','musicCodes','sourceEntryNativeFrame','sourceSHA256','loopStart','loopEnd','cycleFrames']:assert t[key]==b[key],(stage,key)
 raw=subprocess.check_output([ff,'-hide_banner','-loglevel','error','-i',str(p),'-f','f32le','-ar','44100','-ac','2','-'])
 x=np.frombuffer(raw,'<f4').reshape(-1,2);at=round(t['loopStart']*44100)
 src=json.loads((R/f'verification-v048/state-music-{stage}.json').read_text());n=round(t['loopEnd']*60);a=np.zeros((n,8),int)
 for i,e in enumerate(src['events']):a[e[0]:min(n,src['events'][i+1][0] if i+1<len(src['events']) else n)]=e[1:]
 notes=json.loads((Q/f'stage-{stage}/melody-events.json').read_text());gates=[]
 for ch in [0,1]:
  coverage=np.zeros(n,bool)
  for ev in notes:
   if ev['channel']==ch:coverage[ev['beginFrame']:ev['endFrame']]=True
  expected=(a[:,ch*2]>7)&(a[:,ch*2+1]>0)
  gates.append(dict(channel=ch,missing=int(np.sum(expected&~coverage)),extra=int(np.sum(coverage&~expected))))
 loud=subprocess.run([ff,'-hide_banner','-i',str(p),'-af','loudnorm=I=-14:TP=-2:LRA=9:print_format=json','-f','null','-'],capture_output=True,check=True).stderr.decode('utf8',errors='replace')
 loud=json.loads(loud[loud.rfind('{'):loud.rfind('}')+1])
 row=dict(stage=stage,duration=len(x)/44100,peak=float(np.max(np.abs(x))),rms=float(np.sqrt(np.mean(x*x))),nonfinite=int(np.sum(~np.isfinite(x))),clipped=int(np.sum(np.abs(x)>=1)),loopBoundaryJump=float(np.max(np.abs(x[-1]-x[at]))),integratedLUFS=float(loud['input_i']),truePeakDBTP=float(loud['input_tp']),gates=gates)
 row['passed']=abs(row['duration']-t['loopEnd'])<.001 and row['peak']<1 and not row['nonfinite'] and not row['clipped'] and row['loopBoundaryJump']<.02 and all(not g['missing'] and not g['extra'] for g in gates)
 rows.append(row);print(json.dumps(row),flush=True)
report=dict(rows=rows,passed=len(rows)==8 and all(x['passed'] for x in rows),referenceAudioUsed=False,fullCampaignClear=False)
(Q/'audio-measurements.json').write_text(json.dumps(report,indent=2),encoding='utf8');assert report['passed']
