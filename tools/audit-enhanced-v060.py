from pathlib import Path
import sys,json,subprocess,re,hashlib
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'));sys.path.insert(0,str(R/'build-cache/music-v052/python'))
import imageio_ffmpeg,numpy as np
from PIL import Image,ImageDraw,ImageFont
FF=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/enhanced-v060';W=V/'edit';D=R/'dist/video-enhanced-v060'
delivery=json.loads((W/'delivery.json').read_text(encoding='utf8'));rows=[]
for spec in delivery['results']:
 p=Path(spec['file']);reader=imageio_ffmpeg.read_frames(str(p));meta=next(reader);reader.close()
 assert meta['size']==(1920,1080) and abs(meta['fps']-30)<.001 and abs(meta['duration']-spec['seconds'])<.15
 result=subprocess.run([FF,'-hide_banner','-i',str(p),'-vf','blackdetect=d=0.35:pix_th=.05','-af','volumedetect','-f','null','-'],capture_output=True,text=True,encoding='utf8',errors='replace')
 (W/(p.stem+'-audit.log')).write_text(result.stderr,encoding='utf8');assert result.returncode==0
 assert not re.search(r'error while decoding|invalid NAL|non-existing PPS|corrupt decoded frame',result.stderr,re.I)
 black=re.findall(r'black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)',result.stderr);assert not black,black
 peak=float(re.search(r'max_volume: ([\-\d.]+) dB',result.stderr)[1]);assert peak<0
 rows.append(dict(file=str(p),seconds=meta['duration'],resolution=meta['size'],fps=meta['fps'],fullDecode=True,longBlackFrames=black,peakDBFS=peak,sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
short=Path(delivery['results'][0]['file']);times=[2,6,15,24,38,51,68,80,87];tiles=[]
for i,t in enumerate(times):
 p=W/f'audit-frame-{i}.jpg';subprocess.run([FF,'-y','-v','error','-ss',str(t),'-i',str(short),'-frames:v','1','-q:v','2',str(p)],check=True)
 im=Image.open(p).convert('RGB');im.thumbnail((640,360));tiles.append(im)
sheet=Image.new('RGB',(1920,1134),'#0c1119');draw=ImageDraw.Draw(sheet)
for i,(im,t) in enumerate(zip(tiles,times)):
 x=i%3*640;y=i//3*378;sheet.paste(im,(x,y));draw.text((x+10,y+360),f'{t:02} s',fill='white',font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',15))
sheet.save(W/'contact-sheet.jpg',quality=92)
report=dict(passed=True,files=rows,sourceStagesComplete=delivery['stage1Cleared']and delivery['stage2Cleared'],initialLives=delivery['sourceInitialLives'],separateEntries=True,continuousCampaign=False,voiceSynthetic=True,gameSpeed=1)
(W/'audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False),flush=True)
