from pathlib import Path
import sys,subprocess
R=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(R/'build-cache/video-python')]
import imageio_ffmpeg
from PIL import Image,ImageOps
W=R/'video/eight-speedrun-v073/edit'
canvas=Image.new('RGB',(960,810))
for n in range(1,7):
 p=W/f'qa-{n}.png'
 subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-ss','15','-i',str(W/f'scene-{n}.mp4'),'-frames:v','1',str(p)],check=True)
 im=Image.open(p);im.thumbnail((480,270));canvas.paste(im,(((n-1)%2)*480,((n-1)//2)*270))
canvas.save(W/'qa-first-six.png')
