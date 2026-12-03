from pathlib import Path
import sys,subprocess,json
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
ff=imageio_ffmpeg.get_ffmpeg_exe();D=R/'dist/video-eight-speedrun-v075';D.mkdir(exist_ok=True);out=D/'Stage5-Boss-proof.mp4'
with (R/'verification-v075/boss-proof-encode.log').open('w') as log:subprocess.run([ff,'-y','-hide_banner','-ss','89','-i',str(R/'video/eight-speedrun-v074/edit/scene-5.mp4'),'-t','15.433333','-c:v','libx264','-preset','veryfast','-crf','18','-c:a','aac','-b:a','192k','-movflags','+faststart',str(out)],stdout=log,stderr=log,check=True)
subprocess.run([ff,'-v','error','-i',str(out),'-f','null','-'],check=True)
print(out,flush=True)
