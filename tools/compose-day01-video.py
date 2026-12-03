from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,subprocess,re,math,sys
import numpy as np,imageio_ffmpeg
ROOT=Path(__file__).resolve().parents[1];V=ROOT/'video/day01';D=ROOT/'dist/video-day01';D.mkdir(exist_ok=True)
FF=imageio_ffmpeg.get_ffmpeg_exe();FONT='C:/Windows/Fonts/msyh.ttc';BOLD='C:/Windows/Fonts/msyhbd.ttc'
def font(size,bold=False):return ImageFont.truetype(BOLD if bold else FONT,size)
def center(draw,text,y,size,color='#eee8dc',bold=False):
 f=font(size,bold);b=draw.textbbox((0,0),text,font=f);draw.text(((1080-(b[2]-b[0]))/2,y),text,font=f,fill=color)
im=Image.new('RGB',(1080,1920),'#080f15');a=np.asarray(im).copy()
for y in range(1920):
 a[y,:,0]=8+int(5*(1-y/1920));a[y,:,1]=15+int(10*(1-y/1920));a[y,:,2]=21+int(12*(1-y/1920))
im=Image.fromarray(a);dr=ImageDraw.Draw(im)
dr.rounded_rectangle((66,70,410,118),radius=24,fill='#b95d34');dr.text((87,78),'AI 爱好者的重制记录',font=font(25,True),fill='#fff0dc')
center(dr,'用 AI 重做童年游戏',170,64,bold=True)
center(dr,'魂斗罗 · 第一关 丛林',265,44,'#d9a66c',True)
center(dr,'一天一关  /  DAY 01',338,25,'#91a5ad')
dr.rounded_rectangle((34,424,1046,1376),radius=8,fill='#35464d')
center(dr,'高清开发版 · PC 实际运行画面',1404,24,'#9bb2b7')
center(dr,'画面重绘，原版动作与关卡布局保留',1460,30,'#c3c6bd')
for i in range(8):
 x=342+i*55;dr.ellipse((x,1818,x+16,1834),fill='#d99058' if i==0 else '#35434a')
center(dr,'非官方爱好者项目 · 画面与适配仍在测试',1865,21,'#7a8d94')
im.save(V/'frame-layout.png')
config=json.loads((V/'narration.json').read_text(encoding='utf-8'));voice=json.loads((V/'voice-local/report.json').read_text(encoding='utf-8'))
def stamp(t):
 h=int(t//3600);m=int(t//60)%60;s=t%60;return f'{h}:{m:02}:{s:05.2f}'
header='''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Voice,Microsoft YaHei,40,&H00F5F1E8,&H000000FF,&H00100B08,&H80000000,-1,0,0,0,100,100,0,0,1,2,0,5,60,60,0,1
Style: End,Microsoft YaHei,49,&H00DCB07D,&H000000FF,&H00100B08,&H80000000,-1,0,0,0,100,100,0,0,1,2,0,5,60,60,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
lines=[];srt=[];number=0
for row in voice['segments']:
 text=row['text'];pieces=[p.strip() for p in re.split(r'(?<=[，。？！：])',text) if p.strip()]
 # Keep short clauses together, with no subtitle crossing the gameplay frame.
 clauses=[]
 for part in pieces:
  if clauses and len(clauses[-1])+len(part)<=21:clauses[-1]+=part
  else:clauses.append(part)
 total=sum(len(c) for c in clauses);offset=0
 for clause in clauses:
  start=row['start']+row['duration']*offset/total;offset+=len(clause);end=row['start']+row['duration']*offset/total
  caption=clause.replace('AI','AI ')
  lines.append(f'Dialogue: 1,{stamp(start)},{stamp(end)},Voice,,0,0,0,,{{\\pos(540,1630)}}{caption}')
  def srtstamp(t):return f'{int(t//3600):02}:{int(t//60)%60:02}:{int(t)%60:02},{int(t%1*1000):03}'
  number+=1;srt.append(f'{number}\n{srtstamp(start)} --> {srtstamp(end)}\n{clause}\n')
lines.append('Dialogue: 2,0:01:24.50,0:01:32.00,End,,0,0,0,,{\\pos(540,385)}明天继续 · 第二关')
(V/'captions.ass').write_text(header+'\n'.join(lines),encoding='utf-8');(D/'day01-字幕.srt').write_text('\n'.join(srt),encoding='utf-8')
# A single voice stem with deliberate space between short conversational lines.
sr=24000;stem=np.zeros((int(92*sr),),dtype=np.float32)
sys.path.insert(0,str(ROOT/'build-cache/video-python'));import soundfile as sf
for row in voice['segments']:
 samples,sr0=sf.read(V/'voice-local'/f"{row['index']:02}.wav");assert sr0==sr
 start=int(row['start']*sr);stem[start:start+len(samples)]+=samples
sf.write(V/'voice-stem.wav',stem,sr)
def run(args,log):
 with (V/log).open('w',encoding='utf-8') as out:subprocess.run([FF,'-y']+args,stdout=out,stderr=out,check=True)
run(['-f','f32le','-ar','48000','-ac','2','-i',str(V/'source/stage1-native-stereo.f32'),'-c:a','pcm_s16le',str(V/'source/stage1-native.wav')],'audio-convert.log')
run(['-i',str(V/'source/stage1-hd-silent.mp4'),'-i',str(V/'source/stage1-native.wav'),'-af','apad=pad_dur=0.3','-t','100.6','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',str(D/'day01-第一关完整实录.mp4')],'full-game.log')
run(['-i',str(V/'voice-stem.wav'),'-af','loudnorm=I=-17:TP=-2:LRA=8','-c:a','pcm_s16le',str(V/'voice-normalized.wav')],'voice-normalize.log')
layout=str(V/'frame-layout.png');game=str(V/'source/stage1-hd-silent.mp4');ass=str(V/'captions.ass').replace('\\','/').replace(':','\\:')
filters=f"[0:v]fps=30[bg];[1:v]trim=duration=85.1,setpts=PTS-STARTPTS,scale=1000:938:flags=lanczos,tpad=stop_mode=clone:stop_duration=7[g];[bg][g]overlay=40:430,ass='{ass}',format=yuv420p[v];[3:a]apad,atrim=duration=92,volume=0.24[gameaudio];[2:a]asplit=2[voice][side];[gameaudio][side]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=250[duck];[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]"
run(['-loop','1','-i',layout,'-i',game,'-i',str(V/'voice-normalized.wav'),'-i',str(V/'source/stage1-native.wav'),'-filter_complex',filters,'-map','[v]','-map','[a]','-t','92','-c:v','libx264','-preset','fast','-crf','20','-threads','3','-c:a','aac','-b:a','192k','-movflags','+faststart',str(D/'day01-AI重制魂斗罗-竖屏配音版.mp4')],'vertical-compose.log')
run(['-i',str(V/'voice-normalized.wav'),'-c:a','libmp3lame','-b:a','192k',str(D/'day01-旁白试听.mp3')],'voice-mp3.log')
# Cover uses a real boss-frame capture and the same repeatable series design.
run(['-ss','76','-i',game,'-frames:v','1',str(V/'boss-frame.png')],'cover-source.log')
cover=im.copy();cover.paste(Image.open(V/'boss-frame.png').convert('RGB').resize((1000,938),Image.Resampling.LANCZOS),(40,430));cd=ImageDraw.Draw(cover);cd.rectangle((46,1550,1034,1745),fill='#14232a');center(cd,'小时候的第一关',1570,56,bold=True);center(cd,'现在，我想用 AI 重新画一遍',1660,34,'#dfa671');cover.save(D/'day01-封面.jpg',quality=95)
summary={'duration':92,'resolution':[1080,1920],'fps':30,'native_source_frames':6035,'raw_recording_completed':True,'narration':'local neural synthesis / Kokoro v1.1-zh zm_010; original conversational script; no specific person impersonated','files':[str(p) for p in D.iterdir()]}
(V/'delivery.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(summary,ensure_ascii=True))
