from pathlib import Path
import sys,json,subprocess
from PIL import Image
v=Path('verification-current')
tag=sys.argv[1];o=v/(tag+'-summary')
o.mkdir(exist_ok=True)
ffmpeg=next((Path.home()/'AppData/Local/Microsoft/WinGet/Packages').glob('Gyan.FFmpeg*/**/ffmpeg.exe'),'ffmpeg')
for side in ['dev','pkg']:
 def path(mode):return v/(tag+mode+'-'+side+(mode if side=='pkg' else ''))
 for mode,clip,names in [('-alt','scroll',['alt-%d.jpg'%n for n in range(2700,2893,2)]),('-normal-live','wind',['wind%d.jpg'%n for n in range(91)])]:
  f=o/(side+'-'+clip+'.mp4')
  if f.exists():continue
  with subprocess.Popen([str(ffmpeg),'-n','-loglevel','error','-framerate','30','-f','image2pipe','-vcodec','mjpeg','-i','-','-c:v','libx264','-threads','2','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(f)],stdin=subprocess.PIPE) as proc:
   for name in names:proc.stdin.write((path(mode)/name).read_bytes())
   proc.stdin.close()
  assert proc.returncode==0
  subprocess.run([str(ffmpeg),'-loglevel','error','-xerror','-i',str(f),'-f','null','-'],check=True)
