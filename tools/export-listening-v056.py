from pathlib import Path
import hashlib,json,subprocess,sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
D=R/'art/v056-listening';D.mkdir(exist_ok=True);Q=R/'verification-v056';ff=imageio_ffmpeg.get_ffmpeg_exe();SR=44100
assert json.loads((Q/'audio-pitch-check.json').read_text())['passed']
manifest=json.loads((R/'art/v056-music/manifest.json').read_text(encoding='utf8'));refs=json.loads((Q/'original-reference/report.json').read_text());names=['丛林','基地一','瀑布','基地二','雪原','能源区','机库','异形巢穴'];parts=[];full_parts=[];timeline=[];cursor=0
def decode(path):return np.frombuffer(subprocess.check_output([ff,'-hide_banner','-loglevel','error','-i',str(path),'-ar',str(SR),'-ac','2','-f','f32le','-']),'<f4').reshape(-1,2).copy()
def fade(x):
 n=min(round(.1*SR),len(x)//2);x[:n]*=np.linspace(0,1,n)[:,None];x[-n:]*=np.linspace(1,0,n)[:,None];return x
def encode(path,x):subprocess.run([ff,'-y','-hide_banner','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0','-c:a','libmp3lame','-q:a','1',str(path)],input=x.astype('<f4').tobytes(),check=True)
for tr in manifest['tracks'][1:]:
 stage=tr['stage'];new=decode(R/'art/v056-music'/tr['file']);full=new.copy();n=round(.25*SR);full[-n:]*=np.linspace(1,0,n)[:,None]
 encode(D/f'{stage:02d}-{names[stage-1]}-旋律校订版.mp3',full);full_parts.extend([full,np.zeros((round(.4*SR),2),np.float32)])
 ref=next(r for r in refs['rows'] if r['stage']==stage);original=decode(Q/f'original-reference/native-stage-{stage}.wav')
 scale=(ref['samples']/ref['sampleRate'])/(ref['nativeFrames']/60)
 for label,x,begin in [('原版',original,(tr['loopStart']-ref['sourceScoreOffsetFrames']/60)*scale),('修订版',new,tr['loopStart'])]:
  lo=round(begin*SR);clip=fade(x[lo:lo+8*SR].copy());assert len(clip)==8*SR and np.isfinite(clip).all()
  # Match reference/audition RMS for an intelligible side-by-side comparison;
  # the original rendered game tracks themselves stay unchanged.
  clip*=.14/max(1e-9,float(np.sqrt(np.mean(clip*clip))));clip*=min(1,.93/max(1e-9,float(np.max(np.abs(clip)))))
  timeline.append(dict(stage=stage,name=names[stage-1],version=label,start=cursor/SR,duration=8));parts.extend([clip,np.zeros((round(.5*SR),2))]);cursor+=len(clip)+round(.5*SR)
compiled=np.concatenate(parts[:-1]);dest=D/'第二至八关-原版与修订版对照-v056.mp3';encode(dest,compiled)
decoded=decode(dest);assert np.isfinite(decoded).all() and np.max(np.abs(decoded))<1
full_dest=D/'第二至八关-修订版完整串听-v056.mp3';all_full=np.concatenate(full_parts[:-1]);encode(full_dest,all_full)
(D/'listening.json').write_text(json.dumps(dict(file=dest.name,duration=len(decoded)/SR,fullCompilation=dict(file=full_dest.name,duration=len(all_full)/SR,sha256=hashlib.sha256(full_dest.read_bytes()).hexdigest()),timeline=timeline,stage1Unchanged=True,source='Original ROM APU from fresh native boot, isolated BGM fixture; each stage original then corrected same phrase; not YouTube audio',sha256=hashlib.sha256(dest.read_bytes()).hexdigest()),ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(file=str(dest),duration=len(decoded)/SR,peak=float(np.max(np.abs(decoded)))),ensure_ascii=False))
