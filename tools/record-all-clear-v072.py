from pathlib import Path
import json,time,subprocess,os,sys
R=Path(__file__).resolve().parents[1];O=R/'video/eight-clear-v072/source'
sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env['VIDEO_FFMPEG']=imageio_ffmpeg.get_ffmpeg_exe()
completed=[];deadline=time.monotonic()+14400
while time.monotonic()<deadline:
 if (O/'stage1-recording.json').exists():break
 if (O/'stage1-error.txt').exists():raise RuntimeError((O/'stage1-error.txt').read_text('utf8'))
 time.sleep(3)
while time.monotonic()<deadline:
 pending=[]
 for stage in [1,2,3,4,5,6,7,8]:
  p=O/f'stage{stage}-recording.json'
  if p.exists() and json.loads(p.read_text('utf8')).get('completed'):continue
  p=O/f'clear{stage}.json'
  if p.exists() and json.loads(p.read_text('utf8')).get('completed'):pending.append(stage)
 if not pending:
  if all((O/f'stage{s}-recording.json').exists()for s in range(1,9)):break
  time.sleep(3);continue
 stage=pending[0]
 print('RECORD',stage,flush=True)
 with (O/f'record{stage}-stdout.log').open('w')as out,(O/f'record{stage}-stderr.log').open('w')as err:
  proc=subprocess.run([str(R/'pc-runtime/electron.exe'),str(R/'tools/record-clear-v072.cjs'),f'--stage={stage}'],cwd=R,env=env,stdout=out,stderr=err,creationflags=subprocess.CREATE_NO_WINDOW,timeout=3600)
 p=O/f'stage{stage}-recording.json'
 if not p.exists() or not json.loads(p.read_text('utf8')).get('completed'):raise RuntimeError(f'Recording {stage} failed; inspect source logs')
 completed.append(stage);print('DONE',stage,flush=True)
 (O/'record-pipeline.json').write_text(json.dumps({'completedNow':completed,'finished':False}))
else:raise TimeoutError('Recording pipeline deadline')
(O/'record-pipeline.json').write_text(json.dumps({'completedNow':completed,'finished':True}))
