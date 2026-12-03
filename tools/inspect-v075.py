from pathlib import Path
import sys,subprocess
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
ff=imageio_ffmpeg.get_ffmpeg_exe();Q=R/'verification-v075'
for stage,times in [(5,[89.6667,91.3333,93.8333,96.3333,99.6667]),(6,[62.6167,63.45,64.2833,65.1167]),(7,[20,30,40,50])]:
 for t in times:subprocess.run([ff,'-v','error','-y','-ss',str(t),'-i',str(R/f'video/eight-speedrun-v074/edit/scene-{stage}.mp4'),'-frames:v','1',str(Q/f'video-old-s{stage}-{t}.png')],check=True)
print('Extracted old video frames')
