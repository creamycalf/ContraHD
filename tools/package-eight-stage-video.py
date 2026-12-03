from pathlib import Path
import json,shutil,subprocess,sys,hashlib
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];V=R/'video/eight-stage-dev';W=V/'landscape';D=R/'dist/video-eight-stage-dev-v036'
sys.path.insert(0,str(R/'build-cache/video-python'));import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
m=json.loads((D/'制作清单.json').read_text(encoding='utf-8'));movie=Path(m['file']);T=m['timeline']
meta=';FFMETADATA1\ntitle=和 AI 一起重做童年：八关开发实测\ncomment=PC v036 actual gameplay excerpts; not a continuous eight-stage clear; synthetic female narration.\n'
for row in T:
    meta+=f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(row["start"]*1000)}\nEND={round(row["end"]*1000)}\ntitle={row["name"]}\n'
mp=W/'chapters.ffmetadata';mp.write_text(meta,encoding='utf-8')
temp=W/'chaptered-final.mp4'
with (W/'chapter-metadata.log').open('w',encoding='utf-8') as log:
    subprocess.run([FF,'-y','-i',str(movie),'-i',str(mp),'-map','0:v','-map','0:a','-map_metadata','1','-map_chapters','1','-c','copy','-movflags','+faststart',str(temp)],stdout=log,stderr=log,check=True)
shutil.copy2(temp,movie)
C=D/'分关片段';C.mkdir(exist_ok=True)
for row in T[1:9]:shutil.copy2(W/f'chapter-{row["index"]}.mp4',C/f'{row["stage"]:02d}-{row["name"]}-实测片段.mp4')
def tc(x):return f'{x//60:02d}:{x%60:02d}'
transcript='和 AI 一起，把童年的想法一点点做出来\n魂斗罗高清重制 · 八关开发实测\n\n'
for row in T:transcript+=f'{tc(row["start"])}—{tc(row["end"])}  {row["name"]}\n{row["text"]}\n\n'
(D/'旁白与分镜.txt').write_text(transcript,encoding='utf-8')
copy='''分享标题：和 AI 一起，把小时候想做的游戏一点点做出来

分享正文：
这几天，我和 AI 伙伴一直在折腾小时候最喜欢的魂斗罗。
我试玩、找问题，我们再一起商量怎么改。从人物动作，到场景衔接，再到墙上的机关，很多细节只有真的玩起来，才知道哪里不对。
目前做到八关高清资源接入后的整体联调和画面修整阶段。这次把八关的实际测试各剪一段，做个阶段记录。
换的是画面，想留下的，还是当年熟悉的节奏。
还没做完，也还有问题，但童年的想法，终于可以一点一点试着实现了。

#AI协作 #游戏开发记录 #魂斗罗 #童年游戏 #AI爱好者

素材说明：
本片为 PC v036 开发版实际运行的存档/按键回放节选，不是安卓真机录屏，也不是八关连续完整通关。第一、二关已有完整通关输入路线，其他关还需继续补全通关测试。使用 AI 合成女声，非真人配音；非官方爱好者项目。本次仅交付本地文件，未发布。
主视频为 1920×1080、30fps、约3分16秒，附内置章节。分关片段目录为八段各20秒的独立文件，均已带字幕和解说。
'''
(D/'分享文案与说明.txt').write_text(copy,encoding='utf-8')
shutil.copy2(V/'HANDOFF.md',D/'交接说明.md')
shutil.copy2(V/'source/recording.json',D/'实录来源.json')
# A cover made solely from actual recorded game frames and typography.
im=Image.new('RGB',(1920,1080),'#0a1318');d=ImageDraw.Draw(im)
def text(x,y,s,size,color='#f1eadf',bold=False):d.text((x,y),s,font=ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc' if bold else 'C:/Windows/Fonts/msyh.ttc',size),fill=color,spacing=28)
text(65,78,'AI 爱好者的开发手记',28,'#d5a877',True)
text(60,185,'和 AI 一起\n重做童年',86,bold=True)
d.rectangle((68,464,175,469),fill='#d5a877')
text(66,520,'八关开发实测',54,'#e3ba86',True)
text(69,618,'试玩，讨论，再一点点打磨。',27,'#b9cac9')
text(68,888,'魂斗罗高清重制 · 阶段记录',27,'#ccd7d3')
text(68,946,'PC 实录节选 / 非连续通关 / AI 女声',22,'#91a8ab')
for stage in range(1,9):
    files=sorted((V/'source').glob(f'capture-{stage}-*.png'))
    p=(V/'source/capture-2-180.png') if stage==2 else files[min(1,len(files)-1)];shot=Image.open(p).convert('RGB').resize((256,240))
    x=790+((stage-1)%4)*275;y=180+((stage-1)//4)*385
    im.paste(shot,(x,y));d.rounded_rectangle((x-2,y-2,x+257,y+241),radius=3,outline='#637878',width=2)
    text(x+6,y+258,f'{stage:02d}  {T[stage]["name"]}',25,'#e1c29b',True)
text(790,91,'八个关卡，一段与 AI 并肩打磨的过程。',29,'#b9cac9')
im.save(D/'八关分享封面.jpg',quality=95)
m.update(sha256=hashlib.sha256(movie.read_bytes()).hexdigest(),bytes=movie.stat().st_size,embedded_chapters=True,separate_stage_clips=8)
(D/'制作清单.json').write_text(json.dumps(m,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'packaged':True,'bytes':m['bytes'],'sha256':m['sha256']}))
