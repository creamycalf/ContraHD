from pathlib import Path
import sys, subprocess
R=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(R/'build-cache/video-python')]
import imageio_ffmpeg
from PIL import Image,ImageDraw
V=R/'video/eight-speedrun-v074'; ff=imageio_ffmpeg.get_ffmpeg_exe()
shots=[(1,2.1),(1,53),(1,55),(3,47),(6,63),(6,65),(7,73.5),(8,30),(8,50),(8,71),(8,85),(8,94)]
canvas=Image.new('RGB',(960,220*((len(shots)+1)//2)),(18,18,18))
for i,(stage,t) in enumerate(shots):
 p=V/'edit'/f'scene-{stage}.mp4'
 if not p.exists():continue
 out=V/f'review-stage{stage}-{t}.png'
 subprocess.run([ff,'-y','-v','error','-ss',str(t),'-i',str(p),'-frames:v','1',str(out)],check=True)
 if not out.exists():continue
 im=Image.open(out);im.thumbnail((480,195));x=(i%2)*480;y=(i//2)*220
 canvas.paste(im,(x,y));ImageDraw.Draw(canvas).text((x+8,y+198),f'Stage {stage} / {t}s',fill='white')
canvas.save(V/'visual-review-contact.png')
print(V/'visual-review-contact.png')
