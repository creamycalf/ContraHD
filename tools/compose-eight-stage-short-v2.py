"""90-second editorial revision, using the existing real v036 recordings only."""
from pathlib import Path
import json, subprocess, sys, wave, math, re, hashlib, shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont

R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
V=R/'video/eight-stage-short-v2'; W=V/'landscape'; Q=V/'audit'
D=R/'dist/video-eight-stage-90s-v2'; OLD=R/'video/eight-stage-dev/landscape'
for p in (W,Q,D):p.mkdir(parents=True,exist_ok=True)
cfg=json.loads((V/'narration.json').read_text(encoding='utf-8'))
voice=json.loads((V/'voice/report.json').read_text(encoding='utf-8'))
assert voice['status']=='completed' and len(voice['segments'])==10
sources=json.loads((R/'video/eight-stage-dev/source/recording.json').read_text(encoding='utf-8'))
assert sources['completed'] and len(sources['stages'])==8
assert all(s['paintMutations']==s['glErrors']==0 for s in sources['stages'])
NAMES=['把童年，重新玩一次','丛林','基地一','瀑布','基地二','雪地','能源区','机库','异形巢穴','下一个，是你的童年？']
NOTES=['这次，和 AI 并肩','一个念头，变成一场冒险','想法，有了回应','一路向上，找回闯关的心跳','并肩，完成一个心愿','记忆里的雪地，又见面了','危险渐近，冒险继续','这些机关，你还记得吗？','八关画面，一段共同的记忆','你最想完成哪个童年心愿？']

def run(args,name):
    with (W/name).open('w',encoding='utf-8') as log:
        subprocess.run([FF,'-y','-hide_banner','-threads','3']+args,stdout=log,stderr=log,check=True)

durations=[]
for i,row in enumerate(cfg['segments']):
    receipt=next(x for x in voice['segments'] if x['index']==i)
    assert receipt['status']=='completed' and receipt['text']==row['text']
    path=W/f'voice-{i}.wav'
    run(['-i',str(V/'voice'/f'{i:02}.wav'),'-af','atempo=0.96,loudnorm=I=-17:TP=-2:LRA=9','-ar','48000','-c:a','pcm_s16le',str(path)],f'voice-{i}.log')
    with wave.open(str(path)) as w:durations.append(w.getnframes()/w.getframerate())

# Keep natural delivery. Borrow a few frames between sections if a line needs more room.
minimum=[math.ceil((x+.85)*30) for x in durations]
assert sum(minimum)<=2700,(durations,minimum)
targets=[225,285,270,285,270,270,270,285,300,240]
frames=[max(targets[i],minimum[i]) for i in range(10)]
while sum(frames)>2700:
    choices=[i for i in range(10) if frames[i]>minimum[i]]
    assert choices, (durations,minimum)
    j=max(choices,key=lambda k:frames[k]-minimum[k]);frames[j]-=1
while sum(frames)<2700:
    j=max(range(10),key=lambda k:targets[k]-frames[k]);frames[j]+=1

assert sum(frames)==2700
assert all(frames[i]<=330 for i in range(1,9)),frames

def overlay(i):
    im=Image.new('RGBA',(1920,1080),(0,0,0,0));d=ImageDraw.Draw(im)
    def t(x,y,s,size=28,color='#dce5e5',bold=False):
        font=ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc' if bold else 'C:/Windows/Fonts/msyh.ttc',size)
        d.text((x,y),s,font=font,fill=color,spacing=18)
    d.rectangle((0,0,447,1080),fill=(7,14,18,230));d.rectangle((1472,0,1920,1080),fill=(7,14,18,230))
    d.rectangle((0,0,1920,55),fill=(7,14,18,205));d.rectangle((0,1016,1920,1080),fill=(7,14,18,250))
    d.rounded_rectangle((445,53,1474,1018),radius=3,outline=(162,175,167,130),width=2)
    t(57,132,'AI 爱好者的游戏梦',25,'#d9b586',True)
    if i==0:
        t(55,256,'把童年，\n重新玩一次',61,'#fff4e5',True)
        t(57,466,'这次，和 AI 并肩',40,'#e5b980',True)
        t(59,639,'90 秒，八关冒险。',25,'#becdca')
    else:
        t(55,262,'和 AI 并肩\n把童年点亮',58,'#fff4e5',True)
        d.rectangle((59,472,135,476),fill='#d8aa77')
        t(59,523,'陪一个童年心愿，走远一点。',27,'#c2cfca')
    t(59,866,'魂斗罗高清重制',29,'#dfbe94',True)
    t(59,919,'八关开发实测 · 90 秒',24,'#a7bbba')
    t(1526,226,'和 AI 一起做点喜欢的事',23,'#a7bbba')
    t(1526,313,f'{i:02d} / 08' if 1<=i<=8 else ('童年，继续' if i==0 else '一起继续'),39,'#d8aa77',True)
    if i in (0,9):
        t(1525,410,'八关，等你认出' if i==0 else '轮到你了',37,'#fff4e5',True)
    else:t(1525,410,NAMES[i],55,'#fff4e5',True)
    # Split the longer, emotional captions into two short lines.
    note=NOTES[i]
    if len(note)>12:
        split=note.find('，')+1
        if split<3:split=10
        note=note[:split]+'\n'+note[split:]
    t(1528,537,note,26,'#d1d9d1')
    for n in range(8):
        x=1530+n*40;d.rounded_rectangle((x,740,x+26,745),radius=2,fill='#dfb17a' if 0<n+1<=i<=8 else '#3a4b4b')
    t(1528,851,'PC 实录 · 分关节选\nAI 合成女声',23,'#9db2b3')
    path=W/f'overlay-{i}.png';im.save(path);return path

def stamp(t):return f'{int(t//3600)}:{int(t//60)%60:02}:{t%60:05.2f}'
def srtstamp(t):
    m=round(t*1000);return f'{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}'
HEADER='''[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Voice,Microsoft YaHei,36,&H00F5F1E8,&H000000FF,&H00100B08,&H80000000,-1,0,0,0,100,100,0,0,1,2,0,5,40,40,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''

timeline=[];subtitles=[];offset=0
for i,row in enumerate(cfg['segments']):
    T=frames[i]/30;start=.18
    clauses=[]
    for c in re.split(r'(?<=[，。？！：])',row['text']):
        if not c:continue
        if clauses and len(clauses[-1])+len(c)<=24:clauses[-1]+=c
        else:clauses.append(c)
    total=sum(map(len,clauses));pos=0;lines=[]
    for c in clauses:
        a=start+durations[i]*pos/total;pos+=len(c);b=start+durations[i]*pos/total
        lines.append(f'Dialogue: 1,{stamp(a)},{stamp(b)},Voice,,0,0,0,,{{\\pos(960,1047)}}{c}')
        subtitles.append(f'{len(subtitles)+1}\n{srtstamp(offset+a)} --> {srtstamp(offset+b)}\n{c}\n')
    ass=W/f'captions-{i}.ass';ass.write_text(HEADER+'\n'.join(lines),encoding='utf-8')
    timeline.append(dict(index=i,stage=row['stage'],name=NAMES[i],start=offset,end=offset+T,frames=frames[i],voice_start=offset+start,voice_duration=durations[i],text=row['text']))
    offset+=T;overlay(i)
assert abs(offset-90)<1e-6

def cut(stage,start,T,path,label):
    run(['-ss',str(start),'-i',str(OLD/f'scene-{stage}.mp4'),'-t',str(T),'-r','30','-c:v','libx264','-crf','18','-preset','fast','-threads','3','-c:a','aac','-ar','48000','-b:a','192k',str(path)],label+'.log')

def broll(i,choices):
    # Actual footage only; montage boundaries do not imply a continuous campaign.
    parts=[];remaining=frames[i]
    for j,(stage,start) in enumerate(choices):
        n=remaining if j==len(choices)-1 else frames[i]//len(choices);remaining-=n
        path=W/f'broll-{i}-{j}.mp4';cut(stage,start,n/30,path,f'broll-{i}-{j}');parts.append(path)
    lst=W/f'broll-{i}.txt';lst.write_text(''.join("file '"+str(p).replace('\\','/')+"'\n" for p in parts),encoding='utf-8')
    out=W/f'scene-{i}.mp4'
    run(['-f','concat','-safe','0','-i',str(lst),'-c','copy',str(out)],f'broll-{i}-concat.log');return out

source_ranges=[]
rerender=next((int(x.split('=')[1]) for x in sys.argv[1:] if x.startswith('--rerender=')),None)
prior=json.loads((D/'制作清单.json').read_text(encoding='utf8')) if rerender is not None else None
for i in range(10):
    T=frames[i]/30
    if rerender is not None and i!=rerender:
        assert (W/f'chapter-{i}.mp4').exists() and prior['timeline'][i]==timeline[i]
        source_ranges.append(prior['source_ranges'][i]);continue
    if i in (0,9):
        choices=[(1,16),(7,4),(8,12)] if i==0 else [(1,13),(5,11),(8,14)]
        src=broll(i,choices)
        source_ranges.append(dict(index=i,edited_montage=True,scene_starts=choices))
    elif i==7:
        src=broll(i,[(7,3.5),(7,15)])
        source_ranges.append(dict(index=i,stage=i,edited_montage=True,scene_starts=[(7,3.5),(7,15)]))
    else:
        # The old scene switches at 10 s for 1,2,5,7; use only its second continuous shot.
        source_start=(20-T) if i==8 else (10 if i in (1,2,5) else 5)
        src=W/f'scene-{i}.mp4';cut(i,source_start,T,src,f'scene-{i}')
        source_ranges.append(dict(index=i,stage=i,old_scene_start=source_start,duration=T,within_stage_cuts=False))
    ass=str(W/f'captions-{i}.ass').replace('\\','/').replace(':','\\:')
    fadein='' if i==0 else 'fade=t=in:d=0.12,'
    fadeout=.35 if i==9 else .12
    filt=('[0:v]split[fg][bg];[bg]scale=480:450,crop=480:270,boxblur=14:2,scale=1920:1080,eq=brightness=-0.18:saturation=0.5[b];'
          f"[b][fg]overlay=448:56[g];[g][1:v]overlay=0:0,ass='{ass}',{fadein}fade=t=out:st={T-fadeout}:d={fadeout},format=yuv420p[v];"
          f'[2:a]adelay=180:all=1,apad,atrim=duration={T},asplit[voice][key];'
          f'[0:a]apad,atrim=duration={T},volume=0.25[game];'
          '[game][key]sidechaincompress=threshold=0.018:ratio=6:attack=12:release=280[duck];'
          f'[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.94,afade=t=in:d=0.08,afade=t=out:st={T-.12}:d=0.12[a]')
    run(['-i',str(src),'-loop','1','-i',str(W/f'overlay-{i}.png'),'-i',str(W/f'voice-{i}.wav'),'-filter_complex_threads','2','-filter_complex',filt,'-map','[v]','-map','[a]','-t',str(T),'-r','30','-c:v','libx264','-preset','fast','-crf','19','-threads','3','-c:a','aac','-ar','48000','-b:a','192k',str(W/f'chapter-{i}.mp4')],f'chapter-{i}.log')
    print(json.dumps({'chapter':i,'seconds':T,'voice':durations[i]}),flush=True)

lst=W/'final-concat.txt';lst.write_text(''.join("file '"+str(W/f'chapter-{i}.mp4').replace('\\','/')+"'\n" for i in range(10)),encoding='utf-8')
raw=W/'joined.mp4'
run(['-f','concat','-safe','0','-i',str(lst),'-c','copy',str(raw)],'concat.log')
meta=';FFMETADATA1\ntitle=把童年重新玩一次，这次和 AI 并肩\ncomment=90-second PC v036 real gameplay excerpts; synthetic female narration; not a continuous full clear.\n'
for row in timeline:
    meta+=f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(row["start"]*1000)}\nEND={round(row["end"]*1000)}\ntitle={row["name"]}\n'
metadata=W/'chapters.ffmetadata';metadata.write_text(meta,encoding='utf-8')
movie=D/'和AI并肩-八关90秒横版女声.mp4'
# One final audio pass removes AAC priming gaps between independently encoded sections.
run(['-i',str(raw),'-i',str(metadata),'-map','0:v:0','-map','0:a:0','-map_metadata','1','-map_chapters','1','-t','90','-c:v','copy','-af','aresample=async=1:first_pts=0,apad,atrim=duration=90','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',str(movie)],'final.log')
run(['-i',str(movie),'-vn','-c:a','libmp3lame','-b:a','192k',str(D/'90秒声音预览.mp3')],'sound.log')
run(['-ss','2','-i',str(movie),'-frames:v','1','-q:v','2',str(D/'横版封面.jpg')],'cover.log')
(D/'90秒字幕.srt').write_text('\n'.join(subtitles),encoding='utf-8')
shutil.copy2(V/'narration.json',D/'旁白文案.json')
(W/'timeline.json').write_text(json.dumps(timeline,ensure_ascii=False,indent=2),encoding='utf-8')
transcript=cfg['title']+'\n90 秒 · 横版 · 八关开发实测\n\n'
for row in timeline:transcript+=f'{row["start"]:.2f}—{row["end"]:.2f}  {row["name"]}\n{row["text"]}\n\n'
(D/'旁白与分镜.txt').write_text(transcript,encoding='utf-8')

# Content review covers narration, captions and all screen-copy literals.
screen_copy=''.join(NAMES+NOTES)+transcript+'PC 实录 · 分关节选 AI 合成女声'
for banned in ['搭背景','组图','保留原版','原版一点不动','换画面，保留玩法','贴图','原版状态','硬塞','不舒服','再聊一轮','不满意','拆问题','豆包','怎么做的']:
    assert banned not in screen_copy,banned

manifest=dict(file=str(movie),bytes=movie.stat().st_size,sha256=hashlib.sha256(movie.read_bytes()).hexdigest(),duration=90,resolution=[1920,1080],fps=30,video_frames=2700,timeline=timeline,source_ranges=source_ranges,source_build='v036',source='Existing real PC input replay footage; editorial revision only',full_eight_stage_clear=False,continuous_campaign=False,phone_capture=False,voice_engine=voice['engine'],voice_is_synthetic=True,real_person_voice_used=False,published=False,original_long_video_preserved=True,content_review_passed=True)
(D/'制作清单.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'completed':str(movie),'duration':90},ensure_ascii=True),flush=True)
