"""90s revision with synchronized native/HD comparisons, and eight-stage footage."""
from pathlib import Path
import sys,json,subprocess,hashlib,re,wave,math,time
R=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(R/'build-cache/video-python'),str(R/'build-cache/music-v052/python')]
import numpy as np,imageio_ffmpeg
from PIL import Image,ImageDraw,ImageFont
FF=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/visual-review-v060';S=V/'source';W=V/'edit';D=R/'dist/video-visual-review-v060'
for p in [W,D]:p.mkdir(parents=True,exist_ok=True)
SR=48000;NAMES=['','丛林','基地一','瀑布','基地二','雪原','能源区','机库','异形巢穴']
manifest=json.loads((R/'art/v060-music/manifest.json').read_text('utf8'))
def run(args,name):
 with (W/(name+'.log')).open('w',encoding='utf8') as log:subprocess.run([FF,'-y','-hide_banner','-threads','2',*map(str,args)],stdout=log,stderr=log,check=True)
def wait_file(p):
 deadline=time.monotonic()+3600
 while not p.exists():
  if (S/'error.txt').exists():raise RuntimeError((S/'error.txt').read_text('utf8'))
  if time.monotonic()>deadline:raise TimeoutError(str(p))
  time.sleep(3)
 return p
def decode(p):return np.frombuffer(subprocess.check_output([FF,'-v','error','-i',str(p),'-f','f32le','-ar',str(SR),'-ac','2','-']),'<f4').reshape(-1,2).copy()
def wav(p,x):
 with wave.open(str(p),'wb') as f:f.setparams((2,2,SR,0,'NONE','NONE'));f.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
def font(n,b=False):return ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc' if b else 'C:/Windows/Fonts/msyh.ttc',n)
reports={};durations={};raws={};audios={}
def prepare_audio(stage,r,T):
 if stage<=2:return R/f'video/enhanced-v060/edit/stage{stage}-audio.wav'
 out=W/f'audio-{stage}.wav'
 if out.exists():return out
 raw=np.fromfile(S/f'stage{stage}-native.f32',dtype='<f4').reshape(-1,2);ratio=len(raw)/SR/T;N=round(T*SR)
 run(['-f','f32le','-ar',SR,'-ac','2','-i',S/f'stage{stage}-native.f32','-af',f'atempo={ratio:.9f},apad,atrim=duration={T}','-ar',SR,W/f'native-sync-{stage}.wav'],f'sync-{stage}')
 native=decode(W/f'native-sync-{stage}.wav')[:N];native=np.pad(native,((0,max(0,N-len(native))),(0,0)))
 arranged=np.zeros((N,2),np.float32);events=r['music'];finite_until=0
 for j,e in enumerate(events):
  key=e['key'];start=round(e['f']/60*SR)
  if key is None:continue
  tr=manifest['tracks'][key] if isinstance(key,int) else manifest['cues'][key]
  x=decode(R/'art/v060-music'/tr['file']);cursor=e.get('cursor',0);stop=round(events[j+1]['f']/60*SR) if j+1<len(events) else N
  if tr.get('loop',True) is False:stop=min(N,start+max(0,len(x)-round(cursor*SR)));finite_until=stop
  elif start<finite_until:continue
  stop=min(stop,N)
  if stop<=start:continue
  pos=np.arange(stop-start)/SR+cursor;end=tr.get('loopEnd',len(x)/SR);at=tr.get('loopStart',0)
  if tr.get('loop',True):pos=np.where(pos>=end,at+np.mod(pos-at,end-at),pos)
  arranged[start:stop]=x[np.clip(np.rint(pos*SR).astype(int),0,len(x)-1)]*.70
 x=native*.46+arranged;x*=.9/max(.9,float(np.abs(x).max()));wav(out,x);return out
def panel(stage,kind='raw',left='',right=''):
 p=W/f'panel-{stage}-{kind}.png';im=Image.new('RGBA',(1920,1080),(0,0,0,0));d=ImageDraw.Draw(im)
 def t(x,y,s,n=25,c='#b9c6cb',b=False):d.multiline_text((x,y),s,font=font(n,b),fill=c,spacing=15)
 if kind=='raw':
  d.rectangle((0,0,383,1080),fill='#07121b');d.rectangle((1536,0,1920,1080),fill='#07121b')
  t(50,110,'实际运行记录',27,'#e5c99a',True);t(50,200,f'{stage:02d} / 08',48,'#f0eee6',True);t(50,285,NAMES[stage],43,'#f0eee6',True)
  t(50,820,'魔杰 × AI',28,'#e5c99a',True);t(50,900,'PC v060\n分关录制 · 游戏原声',23)
  t(1580,150,'画面检查',28,'#e5c99a',True);t(1580,230,'1 倍速\n无旁白',27)
  t(1580,875,'独立关卡起点\n非八关连续通关',22)
 elif kind.startswith('compare'):
  d.rectangle((0,0,1920,103),fill='#07121b');d.rectangle((0,978,1920,1080),fill='#07121b');d.rectangle((954,103,965,978),fill='#07121b')
  t(40,29,left,31,'#e5e8e9',True);t(1000,29,right,31,'#e5c99a',True)
  t(42,1008,'相同起点与输入 · 正常游戏速度',24);t(1260,1008,'魔杰 × AI  /  画面打磨记录',24)
 else:
  d.rectangle((0,0,383,1080),fill='#07121b');d.rectangle((1536,0,1920,1080),fill='#07121b')
  t(46,125,'和 AI 并肩',36,'#f0eee6',True);t(46,192,'把童年想法\n慢慢做出来',38,'#f0eee6',True)
  t(47,405,'画面加强\n开发记录',28,'#e5c99a');t(47,885,'魔杰 × AI',28,'#e5c99a',True)
  t(1580,180,f'{stage:02d} / 08',38,'#e5c99a',True);t(1580,257,NAMES[stage],38,'#f0eee6',True)
  t(1580,820,'PC v060 实录\n开发中\n合成女声',22)
  d.rectangle((384,1000,1535,1080),fill=(3,8,13,240))
 im.save(p);return p
def scene(stage):
 p=W/f'raw-stage-{stage}.mp4'
 if p.exists():return p
 overlay=panel(stage)
 run(['-i',raws[stage],'-loop','1','-i',overlay,'-i',audios[stage],'-filter_complex','[0:v]scale=1152:1080,pad=1920:1080:384:0:color=0x07121b[bg];[bg][1:v]overlay=0:0,format=yuv420p[v]','-map','[v]','-map','2:a','-t',durations[stage],'-af','volume=0.85,alimiter=limit=0.88:level=false','-c:v','libx264','-preset','veryfast','-crf','19','-threads','3','-c:a','aac','-b:a','192k','-ar',SR,p],f'raw-stage-{stage}')
 return p
parts=[]
for stage in range(1,9):
 if stage<=2:
  r=json.loads((R/f'video/enhanced-v060/source/stage{stage}-recording.json').read_text('utf8'))
  T=math.ceil(next(m['f']/60 for m in r['marks'] if int(m['key'].split('/')[2])==10)*30)/30;raws[stage]=R/f'video/enhanced-v060/source/stage{stage}-v060.mp4'
 else:
  r=json.loads(wait_file(S/f'stage{stage}-recording.json').read_text('utf8'));T=r['outputFrames']/30;raws[stage]=S/f'stage{stage}-hd.mp4'
 reports[stage]=r;durations[stage]=T;audios[stage]=prepare_audio(stage,r,T);parts.append(scene(stage));print('Prepared stage',stage,flush=True)
def concat(parts,out,name,extra=None):
 p=W/(name+'-concat.txt');p.write_text('\n'.join("file '"+str(x).replace('\\','/')+"'"for x in parts),encoding='utf8')
 run(['-f','concat','-safe','0','-i',p,*(extra or []),'-c','copy','-movflags','+faststart',out],name)
chapters=[];at=0
for s in range(1,9):chapters.append(dict(stage=s,title=NAMES[s],start=at,end=at+durations[s],cleared=s<=2,sourceFrames=reports[s]['outputFrames']));at+=durations[s]
meta=W/'chapters.ffmeta';meta.write_text(';FFMETADATA1\n'+''.join(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(c["start"]*1000)}\nEND={round(c["end"]*1000)}\ntitle={c["stage"]:02} {c["title"]}\n'for c in chapters),encoding='utf8')
rawcat=W/'eight-stage-picture.mp4';concat(parts,rawcat,'eight-stitch')
full=D/'八关逐关实录-游戏原声.mp4';run(['-i',rawcat,'-i',meta,'-map','0','-map_metadata','1','-c','copy','-movflags','+faststart',full],'eight-chapters')
(D/'八关观看时间点.txt').write_text('\n'.join(f'{int(c["start"]//60):02}:{int(c["start"]%60):02} 第{c["stage"]}关 {c["title"]}'for c in chapters)+'\n\n第一、二关为本次v060完整分关通关素材；第三至八关为当前v060三命起点输入回放，保留实际死亡，未完成各关。全部分关独立录制，非八关连续通关。无旁白、无旁白字幕。',encoding='utf8')
print('Eight-stage recording complete',flush=True)

# Comparison 1: independent original PPU + delivered HD renderer, synchronized.
# Comparison 2: previous v036 recording and current v060 use the same stage1
# seed and the same first 660 controller frames. No different camera montage.
wait_file(S/'stage1-recording.json')
oldreport=json.loads((R/'video/eight-stage-dev/source/recording.json').read_text('utf8'));old1=next(x for x in oldreport['stages'] if x['stage']==1)
new1=json.loads((S/'stage1-recording.json').read_text('utf8'));assert old1['routeSHA256']==new1['routeSHA256'];assert old1['seedSHA256']==hashlib.sha256((R/new1['seed']).read_bytes()).hexdigest()
def compare(index,left,right,start,T,labels,audiostart=0):
 p=W/f'short-{index:02}.mp4';overlay=panel(1,'compare'+str(index),*labels)
 if p.exists():return p
 filt='[0:v]scale=932:874:flags=neighbor[l];[1:v]scale=932:874[r];[l]pad=1920:1080:16:104:color=0x07121b[b];[b][r]overlay=972:104[c];[c][2:v]overlay=0:0,format=yuv420p[v]'
 # Native pixel artwork remains sharp. Prior HD also uses normal interpolation.
 if index==1:filt=filt.replace('flags=neighbor','flags=bicubic')
 run(['-ss',start,'-i',left,'-ss',start,'-i',right,'-loop','1','-i',overlay,'-ss',audiostart,'-i',audios[1],'-filter_complex',filt,'-map','[v]','-map','3:a','-t',T,'-af','afade=t=in:d=0.04,afade=t=out:st='+str(T-.04)+':d=0.04','-c:v','libx264','-preset','veryfast','-crf','18','-threads','3','-c:a','aac','-b:a','192k',p],f'compare-{index}');return p
shortparts=[compare(0,S/'stage1-original.mp4',S/'stage1-hd.mp4',2,10,('原版画面','当前高清版 · v060'),2),compare(1,R/'video/eight-stage-dev/source/stage-1-hd.mp4',S/'stage1-hd.mp4',0,11,('上次八关分享 · v036','继续打磨后的画面 · v060'),0)]
boss2=next((m['f']/60 for m in reports[2]['marks'] if int(m['key'].split('/')[-1])&128),durations[2]*.65)
cuts=[(1,36,10),(1,max(0,durations[1]-20),11),(2,min(durations[2]-8,boss2+4),8),(3,0,7),(4,0,5),(5,0,5),(6,0,5),(7,0,6),(8,0,6),(8,6,6)]
for index,(stage,start,T)in enumerate(cuts,2):
 p=W/f'short-{index:02}.mp4';shortparts.append(p)
 if p.exists():continue
 overlay=panel(stage,'share');filt='[0:v]scale=1152:1080,pad=1920:1080:384:0:color=0x07121b[b];[b][1:v]overlay=0:0,format=yuv420p[v]'
 run(['-ss',start,'-i',raws[stage],'-loop','1','-i',overlay,'-ss',start,'-i',audios[stage],'-filter_complex',filt,'-map','[v]','-map','2:a','-t',T,'-af',f'afade=t=in:d=0.04,afade=t=out:st={T-.04}:d=0.04','-c:v','libx264','-preset','veryfast','-crf','19','-threads','3','-c:a','aac','-b:a','192k',p],f'short-{index}')
picture=W/'short-picture.mp4';concat(shortparts,picture,'short-stitch',extra=['-t','90'])
voice=json.loads((V/'voice/report.json').read_text('utf8'));assert voice['status']=='completed'
starts=[.4,11,22,32,50,60,71,81];stem=np.zeros((90*SR,2),np.float32);lines=[];subs=[];placements=[]
def stamp(t):return f'{int(t//3600)}:{int(t//60)%60:02}:{t%60:05.2f}'
def srtstamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
for row,start in zip(voice['segments'],starts):
 x=decode(V/'voice'/f'{row["index"]:02}.wav');lo=round(start*SR);assert lo+len(x)<len(stem);stem[lo:lo+len(x)]+=x;duration=len(x)/SR
 placements.append(dict(start=start,duration=duration,text=row['text']))
 clauses=[]
 for s in re.split(r'(?<=[，。？！：])',row['text']):
  if not s:continue
  if clauses and len(clauses[-1])+len(s)<=25:clauses[-1]+=s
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
(W/'share.ass').write_text(ass,encoding='utf8');(D/'90秒分享版.srt').write_text('\n'.join(subs),encoding='utf8');wav(W/'voice.wav',stem)
run(['-i',W/'voice.wav','-af','highpass=f=75,loudnorm=I=-17:TP=-2:LRA=8','-ar',SR,W/'voice-normal.wav'],'voice-normal')
escaped=str(W/'share.ass').replace('\\','/').replace(':','\\:');filt=f"[0:v]ass='{escaped}'[v];[1:a]asplit[voice][side];[0:a]volume=0.70[game];[game][side]sidechaincompress=threshold=0.025:ratio=5:attack=15:release=260[duck];[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.88:level=false[a]"
short=D/'和AI并肩-原版高清对比-90秒.mp4'
run(['-i',picture,'-i',W/'voice-normal.wav','-filter_complex',filt,'-map','[v]','-map','[a]','-t','90','-c:v','libx264','-preset','veryfast','-crf','19','-threads','3','-c:a','aac','-b:a','192k','-ar',SR,'-movflags','+faststart',short],'share-final')
(D/'旁白文案.txt').write_text('\n\n'.join(x['text']for x in placements),encoding='utf8')
delivery=dict(build='v060',shareSeconds=90,fullSeconds=sum(durations.values()),fullEightStageClear=False,continuousCampaign=False,stage1And2Cleared=True,stages3to8='fresh three-life native stage entries, controller replays until lives exhausted; entrances/early rooms, not full stages',chapters=chapters,voiceSynthetic=True,narration=placements,originalComparison='independent native PPU, same initial state and controller inputs, paired CPU/OAM/VRAM checks',previousComparison='v036/v060 stage1 first 660 frames, same seed and route SHA256',audio='native SFX capture and packaged arranged cues reconstructed from observed frame timestamps; no narration on eight-stage recording',outputs=[dict(file=str(p),bytes=p.stat().st_size,sha256=hashlib.sha256(p.read_bytes()).hexdigest())for p in [short,full]])
(D/'实录说明.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf8');(W/'delivery.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(delivery['outputs'],ensure_ascii=True),flush=True)
