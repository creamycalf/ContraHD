from pathlib import Path
import sys,subprocess,os,json,hashlib
R=Path(__file__).resolve().parents[1];S=R/'video/eight-speedrun-v075/source';S.mkdir(parents=True,exist_ok=True);sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env['VIDEO_FFMPEG']=imageio_ffmpeg.get_ffmpeg_exe()
for stage in [6,7]:
 print('RECORD',stage,flush=True)
 with (S/f'record{stage}-stdout.log').open('w') as out,(S/f'record{stage}-stderr.log').open('w') as err:
  subprocess.run([str(R/'pc-runtime/electron.exe'),'tools/record-visual-v075.cjs',f'--stage={stage}'],cwd=R,env=env,stdout=out,stderr=err,creationflags=subprocess.CREATE_NO_WINDOW,check=True,timeout=3600)
 r=json.loads((S/f'stage{stage}-recording.json').read_text('utf8'));assert r['completed'] and r['nativeCpuMatched'] and r['outputFrames']==r['encodedPackets']
 old=R/f'video/eight-speedrun-v074/source/stage{stage}-native.f32';new=S/f'stage{stage}-native.f32'
 def sha(p):
  with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
 assert sha(old)==sha(new),'Native audio changed'
 print('DONE',stage,r['outputFrames'],flush=True)
