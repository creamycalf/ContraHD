from pathlib import Path
import sys,json,subprocess,time,re,hashlib
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
from PIL import Image,ImageDraw,ImageFont
FF=imageio_ffmpeg.get_ffmpeg_exe();Q=R/'verification-v062';S=Q/'video-source';W=Q/'video-edit';D=R/'dist/video-scenes-v062'
for p in [W,D]:p.mkdir(exist_ok=True)
def run(args,name):
 with (W/(name+'.log')).open('w',encoding='utf8')as log:subprocess.run([FF,'-y','-hide_banner','-threads','2',*map(str,args)],stdout=log,stderr=log,check=True)
def wait_stage(stage):
 deadline=time.monotonic()+1800
 while not (S/f'stage{stage}-recording.json').exists():
  if(S/'error.txt').exists():raise RuntimeError((S/'error.txt').read_text('utf8'))
  if time.monotonic()>deadline:raise TimeoutError(stage)
  time.sleep(3)
 return json.loads((S/f'stage{stage}-recording.json').read_text('utf8'))
titles={5:('连续雪原远景','远山融入整幅雪原 · 保留冰岩细节 · 取消图块开窗'),6:('管线局部放电','贴合原有金属管线 · 局部蓝光与火花 · 撤掉悬空电线'),8:('异形巢穴氛围','暗红湿壁 · 沿纹理游走的脉冲光 · 渗液与薄雾')}
parts=[];reports=[]
for stage in [5,6,8]:
 r=wait_stage(stage);assert r['outputFrames']==300 and not r['originalMismatch'] and r['initialLives']==3;reports.append(r)
 overlay=Image.new('RGBA',(1920,1080),(0,0,0,0));d=ImageDraw.Draw(overlay)
 d.rectangle((0,0,1920,139),fill='#07121b');d.rectangle((0,984,1920,1080),fill='#07121b')
 def t(x,y,s,n=25,c='#bbc6ca',bold=False):d.text((x,y),s,font=ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc'if bold else'C:/Windows/Fonts/msyh.ttc',n),fill=c)
 t(34,20,f'第 {stage} 关 · {titles[stage][0]}',38,'#e4c194',True);t(36,86,'修改前',27);t(995,86,'v062 · 修改后',27,'#e4c194');t(34,1000,titles[stage][1],27);t(35,1045,'同一原生输入帧 · 1 倍速 · 无声画面对照 · 非连续通关',21,'#839ba7')
 overlay.save(W/f'overlay-{stage}.png');out=W/f'stage-{stage}.mp4';parts.append(out)
 if out.exists():continue
 f='[0:v]scale=896:840[l];[1:v]scale=896:840[r];[l]pad=1920:1080:32:144:color=0x07121b[b];[b][r]overlay=992:144[c];[c][2:v]overlay=0:0,format=yuv420p[v]'
 run(['-i',S/f'stage{stage}-original.mp4','-i',S/f'stage{stage}-hd.mp4','-loop','1','-i',W/f'overlay-{stage}.png','-filter_complex',f,'-map','[v]','-t','10','-an','-c:v','libx264','-preset','veryfast','-crf','18','-threads','3',out],f'stage-{stage}')
 print('Prepared comparison',stage,flush=True)
concat=W/'concat.txt';concat.write_text('\n'.join("file '"+str(p).replace('\\','/')+"'"for p in parts),encoding='utf8');out=D/'第五六八关-修改前后对比-v062.mp4'
run(['-f','concat','-safe','0','-i',concat,'-t','30','-c','copy','-movflags','+faststart',out],'final')
reader=imageio_ffmpeg.read_frames(str(out));meta=next(reader);reader.close();assert meta['size']==(1920,1080) and abs(meta['duration']-30)<.1 and meta['fps']==30
r=subprocess.run([FF,'-hide_banner','-threads','3','-i',str(out),'-vf','blackdetect=d=0.35:pix_th=.05','-f','null','-'],capture_output=True,text=True,encoding='utf8',errors='replace');assert r.returncode==0
assert not re.search(r'error while decoding|invalid NAL|corrupt decoded frame|black_start:',r.stderr,re.I)
(W/'decode.log').write_text(r.stderr,encoding='utf8')
sheet=Image.new('RGB',(1920,768),'#07121b');draw=ImageDraw.Draw(sheet)
for i,sec in enumerate([1,6,11,16,21,26]):
 p=W/f'review-{i}.jpg';subprocess.run([FF,'-y','-v','error','-ss',str(sec),'-i',str(out),'-frames:v','1',str(p)],check=True);im=Image.open(p).convert('RGB');im.thumbnail((640,360));x=i%3*640;y=i//3*384;sheet.paste(im,(x,y));draw.text((x+8,y+360),f'{sec}s',font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',16),fill='white')
sheet.save(W/'contact.jpg',quality=94);sheet.save(D/'画面对照预览.jpg',quality=94)
report=dict(passed=True,file=str(out),seconds=30,resolution=[1920,1080],fps=30,nativeControllerFrames=sum(r['inputFrames']for r in reports),nativeMismatch=sum(r['originalMismatch']for r in reports),muteComparison=True,fullDecode=True,fullEightStageClear=False,sha256=hashlib.sha256(out.read_bytes()).hexdigest())
(Q/'video-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');(D/'视频检查.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');(D/'交接说明.md').write_text((Q/'HANDOFF.md').read_text('utf8'),encoding='utf8');print(json.dumps(report,ensure_ascii=True),flush=True)
