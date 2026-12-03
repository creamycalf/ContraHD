"""Two honest versions: separately recorded complete stages, and 90s excerpts."""
from pathlib import Path
import sys,json,subprocess,hashlib,re,wave,math
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/video-python'));sys.path.insert(0,str(R/'build-cache/music-v052/python'))
import numpy as np,imageio_ffmpeg
from PIL import Image,ImageDraw,ImageFont
FF=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/enhanced-v060';S=V/'source';W=V/'edit';D=R/'dist/video-enhanced-v060'
for p in [W,D]:p.mkdir(parents=True,exist_ok=True)
SR=48000
def run(args,name):
 with (W/(name+'.log')).open('w',encoding='utf8') as log:subprocess.run([FF,'-y','-hide_banner','-threads','2',*map(str,args)],stdout=log,stderr=log,check=True)
def decode(p):
 return np.frombuffer(subprocess.check_output([FF,'-v','error','-i',str(p),'-f','f32le','-ar',str(SR),'-ac','2','-']),'<f4').reshape(-1,2).copy()
def wav(p,x):
 with wave.open(str(p),'wb') as f:f.setparams((2,2,SR,0,'NONE','NONE'));f.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
def font(size,bold=False):return ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc' if bold else 'C:/Windows/Fonts/msyh.ttc',size)
reports={i:json.loads((S/f'stage{i}-recording.json').read_text(encoding='utf8')) for i in [1,2] if (S/f'stage{i}-recording.json').exists()}
assert 1 in reports
assert all(r['completed'] and r['initialLives']==3 and not r['final']['gameOver'] for r in reports.values())
manifest=json.loads((R/'art/v060-music/manifest.json').read_text(encoding='utf8'))
raw_durations={i:r['outputFrames']/30 for i,r in reports.items()}
# The recorder advances every native frame for the controller-clear audit.
# Match the game's authorized transition skip in the edit: retain all combat,
# victory and exit movement, then omit only the old cinematic/loading tail.
durations={i:math.ceil(min(raw_durations[i],next((m['f']/60 for m in r['marks'] if int(m['key'].split('/')[2])==10),raw_durations[i]))*30)/30 for i,r in reports.items()}
def mix_game(stage):
 out=W/f'stage{stage}-audio.wav'
 if out.exists():return out
 r=reports[stage];T=durations[stage];N=round(T*SR)
 raw=np.fromfile(S/f'stage{stage}-native.f32',dtype='<f4').reshape(-1,2)
 ratio=len(raw)/r['sampleRate']/raw_durations[stage]
 run(['-f','f32le','-ar',r['sampleRate'],'-ac','2','-i',S/f'stage{stage}-native.f32','-af',f'atempo={ratio:.9f},apad,atrim=duration={T}','-ar',SR,'-c:a','pcm_s16le',W/f'stage{stage}-native-sync.wav'],f'stage{stage}-native-sync')
 native=decode(W/f'stage{stage}-native-sync.wav')[:N];native=np.pad(native,((0,max(0,N-len(native))),(0,0)))
 arranged=np.zeros((N,2),np.float32);events=r['music'];finite_until=0
 for j,e in enumerate(events):
  key=e['key'];start=round(e['f']/60*SR)
  if key is None:continue
  tr=manifest['tracks'][key] if isinstance(key,int) else manifest['cues'][key]
  x=decode(R/'art/v060-music'/tr['file']);cursor=e.get('cursor',0)
  stop=round(events[j+1]['f']/60*SR) if j+1<len(events) else N
  if tr.get('loop',True) is False:
   # Offline replay rendering can run slower than the hardware audio clock.
   # Reconstruct this packaged one-shot from its observed cue and native frame.
   stop=min(N,start+max(0,len(x)-round(cursor*SR)));finite_until=stop
  elif start<finite_until:continue
  stop=min(stop,N)
  if stop<=start:continue
  pos=np.arange(stop-start)/SR+cursor;end=tr.get('loopEnd',len(x)/SR);at=tr.get('loopStart',0)
  if tr.get('loop',True):pos=np.where(pos>=end,at+np.mod(pos-at,end-at),pos)
  ix=np.clip(np.rint(pos*SR).astype(int),0,len(x)-1)
  arranged[start:stop]=x[ix]*.70
 x=native*.46+arranged
 # Post mix only: retain native effects and the current game's music, no
 # additional unrelated soundtrack or invented in-game sound events.
 x*=.92/max(.92,float(np.abs(x).max()));wav(out,x);return out
def overlay(stage):
 im=Image.new('RGBA',(1920,1080),(0,0,0,0));d=ImageDraw.Draw(im)
 d.rectangle((0,0,430,1080),fill=(4,10,16,175));d.rectangle((1490,0,1920,1080),fill=(4,10,16,175))
 def text(x,y,s,n,c='#f1e8d7',b=False):d.multiline_text((x,y),s,font=font(n,b),fill=c,spacing=15)
 d.rounded_rectangle((55,152,363,198),radius=22,fill='#93492e');text(74,160,'与 AI 并肩 · 开发记录',23,b=True)
 text(55,242,'把童年\n做成现在',59,b=True);d.rectangle((57,442,122,447),fill='#d4ac72')
 text(58,485,'魂斗罗',42,'#e4bd82',True);text(60,548,'画面增强展示',27,'#c1caca')
 text(60,905,'魔杰 × AI',28,b=True);text(60,955,'从主菜单到第二关',22,'#acb8b9')
 text(1540,320,f'0{stage} / 08',33,'#e4bd82',True);text(1535,385,'丛林' if stage==1 else '基地一',58,b=True)
 text(1540,525,'一个童年想法\n一位 AI 伙伴\n一起往前走',27,'#c1caca')
 text(1535,905,'PC v060 · 分关实录\n控制器输入回放\n开发中 · 合成女声',20,'#acb8b9')
 d.rectangle((440,1006,1480,1080),fill=(3,8,13,230));im.save(W/f'overlay-{stage}.png')
 return W/f'overlay-{stage}.png'
def scene(stage):
 out=W/f'scene-{stage}.mp4'
 if out.exists():return out
 p=overlay(stage);audio=mix_game(stage)
 filt=('[0:v]split[front][bg];[bg]scale=384:360,crop=384:216,boxblur=10:2,scale=1920:1080,eq=brightness=-.19:saturation=.65[back];'
       '[front]scale=1040:975[fg];[back][fg]overlay=440:24[base];[base][1:v]overlay=0:0,format=yuv420p[v]')
 run(['-i',S/f'stage{stage}-v060.mp4','-loop','1','-i',p,'-i',audio,'-filter_complex',filt,'-map','[v]','-map','2:a','-t',durations[stage],'-c:v','libx264','-preset','veryfast','-crf','19','-threads','4','-c:a','aac','-b:a','192k','-ar',SR,out],f'scene-{stage}')
 return out
for i in reports:scene(i);print('Prepared scene',i,flush=True)
if '--prepare-first' in sys.argv:raise SystemExit
assert 2 in reports
# Actual UI capture: no generated menu or replaced gameplay screenshots.
menu=W/'menu.mp4'
if not menu.exists():
 tr=manifest['cues']['title'];x=decode(R/'art/v060-music'/tr['file']);a=np.zeros((8*SR,2),np.float32);a[:min(len(a),len(x))]=x[:len(a)]*.65;wav(W/'menu-audio.wav',a)
 run(['-i',S/'menu-v060.mp4','-i',W/'menu-audio.wav','-t','8','-c:v','copy','-c:a','aac','-b:a','192k',menu],'menu')
voice=json.loads((V/'voice/report.json').read_text(encoding='utf8'));assert voice['status']=='completed';rows=voice['segments']
boss2=next((m['f']/60 for m in reports[2]['marks'] if int(m['key'].split('/')[-1])&128),durations[2]*.65)
fullT=8+durations[1]+durations[2]
cuts=[dict(stage=0,start=0,duration=8),dict(stage=1,start=0,duration=durations[1]),dict(stage=2,start=0,duration=durations[2])]
# Ninety seconds, large gameplay image, normal game speed within each excerpt.
s1=[(0,12),(36,10),(max(0,durations[1]-16),16)]
s2=[(0,10),(max(10,boss2*.48),8),(boss2+2,12),(max(0,durations[2]-10),10)]
shortCuts=[dict(stage=0,start=0,duration=8)]+[dict(stage=1,start=a,duration=b)for a,b in s1]+[dict(stage=2,start=a,duration=b)for a,b in s2]
def stitch(which,edits,T):
 out=W/(which+'-picture.mp4')
 if out.exists():return out
 parts=[]
 if which=='full':
  parts=[menu,W/'scene-1.mp4',W/'scene-2.mp4']
 for i,c in enumerate(edits):
  if which=='full':break
  src=menu if not c['stage'] else W/f"scene-{c['stage']}.mp4";p=W/f'{which}-{i:02}.mp4';parts.append(p)
  if p.exists():continue
  tail=4 if i==len(edits)-1 else 0;length=c['duration']+tail
  filters=(f'tpad=stop_mode=clone:stop_duration={tail},' if tail else '')+'fade=t=in:st=0:d=0.09,fade=t=out:st='+str(max(0,length-.09))+':d=0.09'
  run(['-ss',c['start'],'-i',src,'-t',length,'-vf',filters,'-af',f"apad,afade=t=in:st=0:d=0.04,afade=t=out:st={max(0,length-.04)}:d=0.04",'-c:v','libx264','-preset','veryfast','-crf','19','-threads','3','-c:a','aac','-b:a','192k',p],f'{which}-part{i}')
 concat=W/(which+'-concat.txt');concat.write_text('\n'.join("file '"+str(p).replace('\\','/')+"'"for p in parts),encoding='utf8')
 run(['-f','concat','-safe','0','-i',concat,'-t',T,'-c','copy',out],which+'-stitch')
 return out
def stamp(t):return f'{int(t//3600)}:{int(t//60)%60:02}:{t%60:05.2f}'
def srtstamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
def narrate(which,T,starts,picture,name):
 stem=np.zeros((round(T*SR),2),np.float32);lines=[];subs=[];placements=[]
 for r,start in zip(rows,starts):
  x=decode(V/'voice'/f"{r['index']:02}.wav");lo=round(start*SR);assert lo+len(x)<=len(stem);stem[lo:lo+len(x)]+=x
  duration=len(x)/SR;placements.append(dict(index=r['index'],start=start,duration=duration,text=r['text']))
  clauses=[]
  for s in re.split(r'(?<=[，。？！：])',r['text']):
   if not s:continue
   if clauses and len(clauses[-1])+len(s)<=24:clauses[-1]+=s
   else:clauses.append(s)
  count=sum(map(len,clauses));at=0
  for s in clauses:
   a=start+duration*at/count;at+=len(s);b=start+duration*at/count
   lines.append(f'Dialogue: 0,{stamp(a)},{stamp(b)},Voice,,0,0,0,,{s}');subs.append(f'{len(subs)+1}\n{srtstamp(a)} --> {srtstamp(b)}\n{s}\n')
 ass='''[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Voice,Microsoft YaHei,31,&H00F3F0E8,&H00FFFFFF,&H00100A05,&H80000000,0,0,0,0,100,100,0,0,1,2,1,2,280,280,25,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''+ '\n'.join(lines)
 (W/(which+'.ass')).write_text(ass,encoding='utf8');(D/(name+'.srt')).write_text('\n'.join(subs),encoding='utf8');wav(W/(which+'-voice.wav'),stem)
 run(['-i',W/(which+'-voice.wav'),'-af','highpass=f=75,loudnorm=I=-17:TP=-2:LRA=8','-ar',SR,W/(which+'-voice-normal.wav')],which+'-voice')
 escaped=str(W/(which+'.ass')).replace('\\','/').replace(':','\\:')
 filters=f"[0:v]ass='{escaped}'[v];[1:a]asplit[voice][side];[0:a]volume=.75[game];[game][side]sidechaincompress=threshold=.025:ratio=5:attack=15:release=260[duck];[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=.88:level=false[a]"
 out=D/(name+'.mp4');run(['-i',picture,'-i',W/(which+'-voice-normal.wav'),'-filter_complex',filters,'-map','[v]','-map','[a]','-t',T,'-c:v','libx264','-preset','veryfast','-crf','19','-threads','4','-c:a','aac','-b:a','192k','-ar',SR,'-movflags','+faststart',out],which+'-final')
 return dict(file=str(out),seconds=T,bytes=out.stat().st_size,sha256=hashlib.sha256(out.read_bytes()).hexdigest(),narration=placements)
results=[]
short=stitch('short',shortCuts,90)
results.append(narrate('short',90,[.3,8.8,19,35.5,48,65,81],short,'和AI并肩-画面增强版-90秒'))
print('90-second edition complete',flush=True)
full=stitch('full',cuts,fullT);starts=[.3,8.8,26,84,8+durations[1]+3,8+durations[1]+boss2+7,fullT-rows[-1]['duration']-.7]
assert starts[-2]+rows[-2]['duration']<starts[-1]
results.append(narrate('full',fullT,starts,full,'从主菜单到第二关-完整分关实录'))
run(['-ss','24','-i',D/'和AI并肩-画面增强版-90秒.mp4','-frames:v','1','-q:v','2',D/'封面.jpg'],'cover')
(D/'旁白文案.txt').write_text('\n\n'.join(r['text']for r in rows),encoding='utf8')
delivery=dict(build='v060',resolution=[1920,1080],fps=30,entriesRecordedSeparately=True,continuousCampaign=False,gameplaySpeed=1,stage1Cleared=reports[1]['completed'],stage2Cleared=reports[2]['completed'],sourceInitialLives=[reports[i]['initialLives']for i in [1,2]],voiceSynthetic=True,voiceEngine=voice['engine'],shortCuts=shortCuts,fullCuts=cuts,results=results,audio='Native APU capture plus packaged arranged cues reconstructed at recorded frame times; synthetic narration mixed in post')
(W/'delivery.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf8');(D/'实录说明.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(results,ensure_ascii=True),flush=True)
