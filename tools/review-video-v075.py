from pathlib import Path
import sys,subprocess,json
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
from PIL import Image,ImageDraw
V=R/'video/eight-speedrun-v075';Q=R/'verification-v075';movie=R/'dist/video-eight-speedrun-v075/ContraHD-8-stage-speedrun-60fps.mp4';ff=imageio_ffmpeg.get_ffmpeg_exe()
samples=[(5,331.15),(6,403.533333),(7,427.866667)];c=Image.new('RGB',(1440,480),(14,14,14));x=ImageDraw.Draw(c)
for i,(stage,t) in enumerate(samples):
 p=V/f'final-stage{stage}.png';subprocess.run([ff,'-y','-v','error','-ss',str(t),'-i',str(movie),'-frames:v','1',str(p)],check=True)
 im=Image.open(p).convert('RGB').crop((384,0,1536,1080)).resize((480,450));c.paste(im,(i*480,0));x.text((i*480+8,458),f'Stage {stage} / final movie {t:.2f}s',fill='white')
c.save(V/'final-review.png');print(V/'final-review.png')
