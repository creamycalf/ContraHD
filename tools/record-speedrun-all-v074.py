from pathlib import Path
import json,time,subprocess,os,sys
R=Path(__file__).resolve().parents[1];O=R/'video/eight-speedrun-v074/source';sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env['VIDEO_FFMPEG']=imageio_ffmpeg.get_ffmpeg_exe();deadline=time.monotonic()+18000
for stage in range(1,9):
 while time.monotonic()<deadline:
  report=O/f'stage{stage}-recording.json';error=O/f'stage{stage}-error.txt';route=O/f'clear{stage}.json';seed=O/f'clear{stage}-seed.json';gain=O/f'audio-native-gain-{stage}.json'
  if report.exists():break
  if error.exists():raise RuntimeError(error.read_text('utf8'))
  if not all(p.exists() for p in [route,seed,gain]):time.sleep(3);continue
  try:r=json.loads(route.read_text('utf8'));s=json.loads(seed.read_text('utf8'));g=json.loads(gain.read_text('utf8'))
  except (OSError,json.JSONDecodeError):time.sleep(3);continue
  if not r.get('completed') or not r.get('zeroDeaths') or g['deaths']:time.sleep(3);continue
  if stage>1:
   previous=json.loads((O/f'clear{stage-1}.json').read_text('utf8'))
   if s!=previous['state']:raise RuntimeError(f'Broken campaign boundary {stage}')
  print('RECORD',stage,flush=True)
  with (O/f'record{stage}-stdout.log').open('w') as out,(O/f'record{stage}-stderr.log').open('w') as err:
   result=subprocess.run([str(R/'pc-runtime/electron.exe'),str(R/'tools/record-speedrun-v074.cjs'),f'--stage={stage}'],cwd=R,env=env,stdout=out,stderr=err,creationflags=subprocess.CREATE_NO_WINDOW,timeout=3600)
  if result.returncode or not report.exists():raise RuntimeError(f'Recording failed {stage}')
  print('DONE',stage,flush=True);break
 else:raise TimeoutError(f'Stage {stage}')
print('ALL RECORDED',flush=True)
