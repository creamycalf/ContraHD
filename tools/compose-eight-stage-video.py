"""Landscape development film using eight actual v036 input replay recordings."""
from pathlib import Path
import json, subprocess, sys, time, re, wave, hashlib, shutil, math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
V=R/'video/eight-stage-dev';S=V/'source';W=V/'landscape';D=R/'dist/video-eight-stage-dev-v036'
W.mkdir(parents=True,exist_ok=True);D.mkdir(parents=True,exist_ok=True)
CFG=json.loads((V/'narration.json').read_text(encoding='utf-8'))
NAMES=['开发手记','丛林','基地一','瀑布','基地二','雪地','能源区','机库','异形巢穴','一起继续']
NOTES=['把童年的想法\n一点点做出来','画清楚，也要接得顺','让机关融进场景','问题要在运动里找','换画面，保留玩法','先保留每关的特色','试玩、讨论、再修改','动作跟着原版状态','八关放在一起检查','还没做完\n我们继续一起打磨']
LENS=[18]+[20]*8+[18]
def run(args,name):
    with (W/name).open('w',encoding='utf-8') as log:
        subprocess.run([FF,'-y','-hide_banner','-threads','3']+args,stdout=log,stderr=log,check=True)
def wait_stage(stage):
    deadline=time.monotonic()+1800
    while time.monotonic()<deadline:
        if (S/'error.txt').exists():raise RuntimeError((S/'error.txt').read_text())
        try:
            r=json.loads((S/'recording.json').read_text())
            if any(s['stage']==stage for s in r['stages']):return r
        except (FileNotFoundError,json.JSONDecodeError):pass
        time.sleep(3)
    raise TimeoutError('Source '+str(stage))
def scene(stage):
    p=W/f'scene-{stage}.mp4'
    if p.exists():return p
    r=wait_stage(stage);row=next(s for s in r['stages'] if s['stage']==stage)
    if len(row['ranges'])==2:
        filters=('[0:v]split[a][b];[a]trim=end=10,setpts=PTS-STARTPTS[a0];[b]trim=start=12:end=22,setpts=PTS-STARTPTS[b0];'
                 '[a0][b0]concat=n=2:v=1:a=0[v];[1:a]apad,atrim=duration=24,asplit[c][d];'
                 '[c]atrim=end=10,asetpts=PTS-STARTPTS,afade=t=out:st=9.92:d=0.08[c0];'
                 '[d]atrim=start=12:end=22,asetpts=PTS-STARTPTS,afade=t=in:d=0.08[d0];[c0][d0]concat=n=2:v=0:a=1[a]')
    else:
        filters='[0:v]trim=end=20,setpts=PTS-STARTPTS[v];[1:a]apad,atrim=duration=20,asetpts=PTS-STARTPTS[a]'
    run(['-i',str(S/f'stage-{stage}-hd.mp4'),'-f','f32le','-ar','48000','-ac','2','-i',str(S/f'stage-{stage}-stereo.f32'),'-filter_complex',filters,'-map','[v]','-map','[a]','-t','20','-c:v','libx264','-crf','18','-preset','fast','-threads','3','-c:a','aac','-b:a','192k',str(p)],f'scene-{stage}.log')
    return p
def overlay(i):
    p=W/f'overlay-{i}.png';im=Image.new('RGBA',(1920,1080),(0,0,0,0));d=ImageDraw.Draw(im)
    def t(x,y,s,size=28,color='#dce5e5',bold=False):
        d.text((x,y),s,font=ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc' if bold else 'C:/Windows/Fonts/msyh.ttc',size),fill=color,spacing=16)
    d.rectangle((0,0,448,1080),fill=(5,12,17,210));d.rectangle((1472,0,1920,1080),fill=(5,12,17,210))
    d.rectangle((0,0,1920,52),fill=(5,12,17,190));d.rectangle((0,1016,1920,1080),fill=(5,12,17,245))
    d.rounded_rectangle((443,51,1477,1021),radius=4,outline=(151,174,170,140),width=2)
    d.rounded_rectangle((54,128,381,172),radius=22,fill='#a46343');t(74,134,'AI 爱好者的开发手记',24,'#fff4e3',True)
    t(57,225,'和 AI 一起\n重做童年',57,'#f7f0e2',True)
    d.rectangle((61,428,132,432),fill='#d6aa78');t(61,472,'魂斗罗高清重制',32,'#e7c49c',True)
    t(61,533,'试玩 · 讨论 · 再打磨',25,'#afc0c1')
    t(61,847,'当前进度',23,'#91a6aa');t(61,888,'八关资源接入后\n整体联调与画面修整',25,'#c4d2d0')
    t(1528,242,'DEV LOG  /  08 STAGES',21,'#91a6aa')
    t(1527,305,f'{i:02d} / 08' if 1<=i<=8 else ('八关实测' if i==0 else '未完待续'),42,'#d6aa78',True)
    t(1524,402,NAMES[i],58,'#f7f0e2',True);t(1528,522,NOTES[i],27,'#c4d2d0')
    t(1528,798,'PC 开发版 v0.36\n原版存档 / 输入回放\n分关节选 · 非连续通关\nAI 合成女声 · 非官方项目',22,'#a9bcbe')
    for n in range(8):
        x=1530+n*40;d.rounded_rectangle((x,733,x+27,739),radius=3,fill='#dfb17a' if 0<n+1<=i<=8 else '#3b4b4e')
    im.save(p);return p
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
Style: Note,Microsoft YaHei,24,&H00DCB07D,&H000000FF,&H00100B08,&H80000000,0,0,0,0,100,100,0,0,1,2,0,5,40,40,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''
deadline=time.monotonic()+600
while True:
    try:
        voice=json.loads((V/'voice/report.json').read_text(encoding='utf-8'))
        if voice['status']=='completed':break
        if any(r['status']=='failed' for r in voice['segments']):raise RuntimeError('Voice generation failed')
    except (FileNotFoundError,json.JSONDecodeError):pass
    if time.monotonic()>deadline:raise TimeoutError('Voice')
    time.sleep(3)
rows=voice['segments'];subs=[];timeline=[];offset=0
for i,row in enumerate(rows):
    # Slow slightly for the requested gentle conversational delivery; no pitch change.
    voicefile=W/f'voice-{i}.wav'
    if not voicefile.exists():run(['-i',str(V/'voice'/f'{i:02}.wav'),'-af','atempo=0.93,loudnorm=I=-17:TP=-2:LRA=9','-ar','48000','-c:a','pcm_s16le',str(voicefile)],f'voice-{i}.log')
    with wave.open(str(voicefile)) as w:vd=w.getnframes()/w.getframerate()
    start=.9 if i in (0,9) else 1.5
    assert vd+start<LENS[i]-.7,(i,vd)
    clauses=[]
    for c in re.split(r'(?<=[，。？！：])',row['text']):
        if not c:continue
        if clauses and len(clauses[-1])+len(c)<=25:clauses[-1]+=c
        else:clauses.append(c)
    count=sum(map(len,clauses));pos=0;lines=[]
    for c in clauses:
        a=start+vd*pos/count;pos+=len(c);b=start+vd*pos/count
        lines.append(f'Dialogue: 1,{stamp(a)},{stamp(b)},Voice,,0,0,0,,{{\\pos(960,1047)}}{c}')
        subs.append(f'{len(subs)+1}\n{srtstamp(offset+a)} --> {srtstamp(offset+b)}\n{c}\n')
    if i in [1,2,5,7]:lines.append('Dialogue: 0,0:00:09.70,0:00:11.30,Note,,0,0,0,,{\\pos(960,83)}同关片段切换')
    ass=W/f'captions-{i}.ass';ass.write_text(HEADER+'\n'.join(lines),encoding='utf-8')
    timeline.append(dict(index=i,stage=row['stage'],name=NAMES[i],start=offset,end=offset+LENS[i],voice_start=offset+start,voice_duration=vd,text=row['text']))
    offset+=LENS[i]
    overlay(i)
(D/'八关实测-字幕.srt').write_text('\n'.join(subs),encoding='utf-8')
(W/'timeline.json').write_text(json.dumps(timeline,ensure_ascii=False,indent=2),encoding='utf-8')
def chapter(i,src):
    out=W/f'chapter-{i}.mp4'
    if out.exists():return
    T=LENS[i];start=.9 if i in (0,9) else 1.5;ass=str(W/f'captions-{i}.ass').replace('\\','/').replace(':','\\:')
    filt=('[0:v]split[fg][bg];[bg]scale=480:450,crop=480:270,boxblur=14:2,scale=1920:1080,eq=brightness=-0.15:saturation=0.55[b];'
          f"[b][fg]overlay=448:56[g];[g][1:v]overlay=0:0,ass='{ass}',fade=t=in:d=0.3,fade=t=out:st={T-.3}:d=0.3,format=yuv420p[v];"
          f'[2:a]adelay={round(start*1000)}:all=1,apad,atrim=duration={T},asplit[voice][key];'
          f'[0:a]apad,atrim=duration={T},volume=0.28[game];'
          '[game][key]sidechaincompress=threshold=0.018:ratio=6:attack=12:release=350[duck];'
          f'[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.94,afade=t=in:d=0.2,afade=t=out:st={T-.3}:d=0.3[a]')
    run(['-i',str(src),'-loop','1','-i',str(W/f'overlay-{i}.png'),'-i',str(W/f'voice-{i}.wav'),'-filter_complex_threads','2','-filter_complex',filt,'-map','[v]','-map','[a]','-t',str(T),'-r','30','-c:v','libx264','-preset','fast','-crf','20','-threads','3','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',str(out)],f'chapter-{i}.log')
    print(json.dumps({'chapter':i,'rendered':True}),flush=True)
for stage in range(1,9):chapter(stage,scene(stage))
# The intro/outro are explicitly edited b-roll from these same actual recordings.
for name,choices in [('intro',[(1,0,4.5),(3,1,4.5),(7,0,4.5),(8,0,4.5)]),('outro',[(1,12,6),(2,12,6),(5,12,6)])]:
    parts=[]
    for j,(stage,start,duration) in enumerate(choices):
        part=W/f'{name}-{j}.mp4';parts.append(part)
        if not part.exists():run(['-ss',str(start),'-i',str(scene(stage)),'-t',str(duration),'-c:v','libx264','-crf','18','-preset','fast','-threads','3','-c:a','aac','-ar','48000','-b:a','192k',str(part)],f'{name}-{j}.log')
    lst=W/f'{name}-concat.txt';lst.write_text(''.join("file '"+str(p).replace('\\','/')+"'\n" for p in parts),encoding='utf-8')
    dest=W/f'{name}-broll.mp4'
    run(['-f','concat','-safe','0','-i',str(lst),'-c','copy',str(dest)],f'{name}-concat.log')
    chapter(0 if name=='intro' else 9,dest)
lst=W/'final-concat.txt';lst.write_text(''.join("file '"+str(W/f'chapter-{i}.mp4').replace('\\','/')+"'\n" for i in range(10)),encoding='utf-8')
final=D/'和AI一起重做童年-八关开发实测-横版女声.mp4'
run(['-f','concat','-safe','0','-i',str(lst),'-c','copy','-movflags','+faststart',str(final)],'final-concat.log')
run(['-i',str(final),'-vn','-c:a','libmp3lame','-b:a','192k',str(D/'完整声音预览.mp3')],'sound-preview.log')
run(['-ss','25','-i',str(final),'-frames:v','1','-q:v','2',str(D/'横版封面.jpg')],'cover.log')
delivery={'file':str(final),'sha256':hashlib.sha256(final.read_bytes()).hexdigest(),'bytes':final.stat().st_size,'duration':offset,'resolution':[1920,1080],'fps':30,'gameplay_rect':[448,56,1024,960],'timeline':timeline,'source_build':'v036','full_eight_stage_clear':False,'continuous_campaign':False,'source':'PC native input replay / practice checkpoint recording; edited excerpts; not mobile capture','voice_engine':voice['engine'],'voice_is_synthetic':True,'real_person_voice_used':False,'published':False}
(D/'制作清单.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf-8')
shutil.copy2(V/'narration.json',D/'旁白文案.json')
print(json.dumps({'completed':str(final),'seconds':offset},ensure_ascii=True),flush=True)
