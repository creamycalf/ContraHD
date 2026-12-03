"""Listening copies only: eight full stage loops and a sequential compilation."""
from pathlib import Path
import hashlib,json,subprocess,sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
ff=imageio_ffmpeg.get_ffmpeg_exe();SR=44100;D=R/'art/v055-listening';D.mkdir(exist_ok=True)
source=R/'art/v055-music';manifest=json.loads((source/'manifest.json').read_text(encoding='utf8'))
names=['丛林','基地一','瀑布','基地二','雪原','能源区','机库','异形巢穴'];clips=[];rows=[];cursor=0
def encode(path,x):
 subprocess.run([ff,'-y','-hide_banner','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0','-c:a','libmp3lame','-q:a','1',str(path)],input=x.astype('<f4').tobytes(),check=True)
for tr,name in zip(manifest['tracks'],names):
 src=source/tr['file'];assert hashlib.sha256(src.read_bytes()).hexdigest()==tr['sha256']
 raw=subprocess.check_output([ff,'-hide_banner','-loglevel','error','-i',str(src),'-f','f32le','-ar',str(SR),'-ac','2','-'])
 x=np.frombuffer(raw,'<f4').reshape(-1,2).copy();assert np.isfinite(x).all() and np.max(np.abs(x))<1
 fade=round(.25*SR);x[-fade:]*=np.linspace(1,0,fade)[:,None]
 dest=D/f"{tr['stage']:02d}-{name}-新版摇滚.mp3";encode(dest,x)
 rows.append(dict(stage=tr['stage'],name=name,file=dest.name,duration=len(x)/SR,compilationStart=cursor/SR,sourceSHA256=tr['sha256'],sha256=hashlib.sha256(dest.read_bytes()).hexdigest()))
 clips.append(x);cursor+=len(x)
 if tr['stage']<8:clips.append(np.zeros((round(.4*SR),2)));cursor+=round(.4*SR)
dest=D/'八关新版摇滚-完整串听-v055.mp3';all_clips=np.concatenate(clips);encode(dest,all_clips)
raw=subprocess.check_output([ff,'-hide_banner','-loglevel','error','-i',str(dest),'-f','f32le','-ar',str(SR),'-ac','2','-'])
decoded=np.frombuffer(raw,'<f4').reshape(-1,2);assert len(decoded)==len(all_clips) and np.isfinite(decoded).all() and np.max(np.abs(decoded))<1
report=dict(tracks=rows,compilation=dict(file=dest.name,duration=len(decoded)/SR,peak=float(np.max(np.abs(decoded))),sha256=hashlib.sha256(dest.read_bytes()).hexdigest()),gameAndReleaseUnchanged=True,scope='Eight stage BGM only; Boss/death/clear/ending remixes not completed',listeningOnlyEndFadeSeconds=.25)
(D/'listening.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False,indent=2))
