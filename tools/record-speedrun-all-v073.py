from pathlib import Path
import json,time,subprocess,os,sys
R=Path(__file__).resolve().parents[1];O=R/'video/eight-speedrun-v073/source'
sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env['VIDEO_FFMPEG']=imageio_ffmpeg.get_ffmpeg_exe()
deadline=time.monotonic()+18000
for stage in range(1,9):
 while time.monotonic()<deadline:
  report=O/f'stage{stage}-recording.json';error=O/f'stage{stage}-error.txt';route=O/f'clear{stage}.json';seed=O/f'clear{stage}-seed.json'
  if error.exists():raise RuntimeError(error.read_text('utf8'))
  if report.exists():break
  if stage==1:time.sleep(3);continue
  if not route.exists() or not seed.exists():time.sleep(3);continue
  try:r=json.loads(route.read_text('utf8'));s=json.loads(seed.read_text('utf8'));prev=json.loads((O/f'clear{stage-1}.json').read_text('utf8'))
  except (OSError,json.JSONDecodeError):time.sleep(3);continue
  if not r.get('completed') or r.get('guide')!='reference-contra.fm2' or not r.get('zeroDeaths') or s!=prev['state']:time.sleep(3);continue
  print('RECORD',stage,flush=True)
  with (O/f'record{stage}-stdout.log').open('w') as out,(O/f'record{stage}-stderr.log').open('w') as err:
   result=subprocess.run([str(R/'pc-runtime/electron.exe'),str(R/'tools/record-speedrun-v073.cjs'),f'--stage={stage}'],cwd=R,env=env,stdout=out,stderr=err,creationflags=subprocess.CREATE_NO_WINDOW,timeout=3600)
  if result.returncode or not report.exists():raise RuntimeError(f'Recording failed {stage}')
  print('DONE',stage,flush=True);break
 else:raise TimeoutError(f'Stage {stage}')
print('ALL RECORDED',flush=True)
