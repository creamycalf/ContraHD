from pathlib import Path
import sys,subprocess,json
R=Path(__file__).resolve().parents[1];sys.path[:0]=[str(R/'build-cache/video-python')]
import imageio_ffmpeg
D=R/'video/shooting-audit-v074';out=R/'dist/video-shooting-review-v074';out.mkdir(parents=True,exist_ok=True)
movie=out/'ContraHD-shooting-60fps-preview.mp4';ff=imageio_ffmpeg.get_ffmpeg_exe()
args=[ff,'-y','-hide_banner','-i',str(D/'capture/stage1-60fps-preview.mp4'),'-i',str(R/'video/eight-speedrun-v073/edit/audio-1.wav'),'-filter_complex','[1:a]atrim=start=0:end=10,asetpts=PTS-STARTPTS[a];[1:a]atrim=start=50:end=58.1,asetpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=0:a=1[gameaudio]','-map','0:v:0','-map','[gameaudio]','-c:v','copy','-c:a','aac','-b:a','192k','-t','18.1','-metadata','comment=60fps diagnostic excerpts of the same native controller replay: first 10 seconds and first Boss. No invincibility or damage edits.','-movflags','+faststart',str(movie)]
with (D/'preview-compose.log').open('w') as log:subprocess.run(args,stdout=log,stderr=log,check=True)
subprocess.run([ff,'-v','error','-i',str(movie),'-f','null','-'],check=True)
it=imageio_ffmpeg.read_frames(str(movie));meta=next(it);it.close();assert meta['fps']==60 and abs(meta['duration']-18.1)<.1
print(movie,meta['fps'],meta['duration'])
for f in [148,149,150]:subprocess.run([ff,'-v','error','-y','-ss',str(f/60),'-i',str(movie),'-frames:v','1',str(D/f'hd-fire-{f}.png')],check=True)
