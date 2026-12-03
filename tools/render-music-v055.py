from pathlib import Path
import hashlib,json,shutil,subprocess,sys
R=Path(__file__).resolve().parents[1];D=R/'art/v055-music';D.mkdir(exist_ok=True)
old=json.loads((R/'art/v050-music/manifest.json').read_text(encoding='utf8'));seen={}
def signature(stage):
 track=old['tracks'][stage-1];src=json.loads((R/f'verification-v048/state-music-{stage}.json').read_text());n=round(track['loopEnd']*60);frames=[None]*n
 for i,event in enumerate(src['events']):
  end=min(n,src['events'][i+1][0] if i+1<len(src['events']) else n)
  for f in range(event[0],end):frames[f]=event[1:7]
 return hashlib.sha256(json.dumps([frames,track['loopStart'],track['loopEnd'],track['subdivisionFrames']],separators=(',',':')).encode()).hexdigest()
for stage in range(1,9):
 sig=signature(stage)
 if sig in seen:
  other=seen[sig];base=json.loads((D/f'stage-{other}.json').read_text(encoding='utf8'));track=old['tracks'][stage-1]
  dest=D/f'stage-{stage}-driven-rock.ogg';shutil.copy2(D/base['file'],dest)
  row={**base,**{k:track[k] for k in ['stage','musicCodes','sourceEntryNativeFrame','sourceSHA256']},'file':dest.name,'renderedFromIdenticalNativeScore':other,'nativeScoreSignature':sig}
  (D/f'stage-{stage}.json').write_text(json.dumps(row,ensure_ascii=False,indent=2),encoding='utf8')
  q=R/f'verification-v055/stage-{stage}';q.mkdir(exist_ok=True)
  for name in ['melody-events.json','drum-events.json','used-samples.json']:shutil.copy2(R/f'verification-v055/stage-{other}'/name,q/name)
  print(f'Stage {stage}: native note/gate/tempo/loop signature identical to stage {other}; reused the exact recording.',flush=True)
  continue
 seen[sig]=stage
 subprocess.run([sys.executable,str(R/'tools/render-music-stage-v055.py'),'--stage',str(stage)],check=True)
manifest=dict(version=4,style='User-approved v054 style: recorded DI guitars, captured high-gain amp, 4x12 IR, bass and prominent recorded acoustic drum kit with double-kick bursts',source='Japan ROM APU melody/bass events; native cue IDs, timing and loop points retained',tracks=[json.loads((D/f'stage-{i}.json').read_text(encoding='utf8')) for i in range(1,9)],referenceRecordingsUsed=False,styleApproved='v054 first-stage 36-second audition approved; full eight tracks pending user listening')
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
for name in ['Chameleon-GPL-3-LICENSE.txt','Cabinet-IR-SOURCE.md']:shutil.copy2(R/'art/v054-music-preview'/name,D/name)
shutil.copy2(R/'build-cache/music-v052/provenance.json',D/'amp-provenance.json')
print('Eight stage tracks and manifest completed.',flush=True)
