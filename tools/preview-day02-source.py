from pathlib import Path
import subprocess,io
from PIL import Image,ImageDraw
import imageio_ffmpeg
R=Path(__file__).resolve().parents[1];V=R/'video/day02';FF=imageio_ffmpeg.get_ffmpeg_exe()
contact=Image.new('RGB',(1024,1000))
for i,t in enumerate([5,24,55,78]):
 b=subprocess.check_output([FF,'-v','error','-ss',str(t),'-i',str(V/'source/stage2-hd-silent.mp4'),'-frames:v','1','-f','image2pipe','-c:v','png','pipe:1'])
 im=Image.open(io.BytesIO(b)).convert('RGB');im.save(V/f'source-review-{t}.png');contact.paste(im.resize((512,480)),((i%2)*512,(i//2)*500));ImageDraw.Draw(contact).text(((i%2)*512+6,(i//2)*500+482),f'{t}s',fill='white')
contact.save(V/'source-review-contact.jpg',quality=94)
