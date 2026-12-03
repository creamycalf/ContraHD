"""Horizontal Day 02, real-time continuous PC gameplay + synthetic female voice."""
from pathlib import Path
import json,subprocess,hashlib,re,wave,shutil,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import imageio_ffmpeg
R=Path(__file__).resolve().parents[1];V=R/'video/day02';W=V/'landscape';D=R/'dist/video-day02-landscape'
W.mkdir(exist_ok=True);D.mkdir(exist_ok=True);FF=imageio_ffmpeg.get_ffmpeg_exe()
record=json.loads((V/'source/recording.json').read_text());replay=json.loads((V/'source/replay.json').read_text())
assert record['completed'] and replay['completed']
cut_start,cut_end=51.8,52.2
assert record.get('bossPlayerFrames',0)>0
assert all(cut_start<=r['f']/60<cut_end for r in record['missingBossFrames'])
raw_duration=record['outputFrames']/30
source_end=min(raw_duration,next(r['f']/60 for r in replay['marks'] if r['key'].split('/')[1]=='9')+2)
game_end=source_end-(cut_end-cut_start)
T=math.ceil(game_end)+5
boss_start=max(cut_start,next(r['f']/60 for r in replay['marks'] if r['boss'])-(cut_end-cut_start))
voice=json.loads((V/'voice/report.json').read_text(encoding='utf-8'));assert voice['status']=='completed'
rows=voice['segments'];sr=24000
# Leave natural game-only gaps and place the boss paragraph at the boss entrance.
starts=[.5,9,19,29,40,max(51,boss_start+3),max(63,boss_start+16),T-7]
for i,row in enumerate(rows):
 row['start']=starts[i]
 if i:row['start']=max(row['start'],rows[i-1]['start']+rows[i-1]['duration']+1)
T=max(T,math.ceil(rows[-1]['start']+rows[-1]['duration']+1))
stem=np.zeros(T*sr,dtype=np.float32)
for row in rows:
 p=V/'voice'/f"{row['index']:02}.wav"
 a=np.frombuffer(subprocess.check_output([FF,'-v','error','-i',str(p),'-f','f32le','-ac','1','-ar',str(sr),'pipe:1']),dtype='<f4')
 assert np.isfinite(a).all();start=int(row['start']*sr);stem[start:start+len(a)]=a
with wave.open(str(W/'voice-stem.wav'),'wb') as f:
 f.setparams((1,2,sr,0,'NONE','not compressed'));f.writeframes((np.clip(stem,-1,1)*32767).astype('<i2').tobytes())
def run(args,name):
 with (W/name).open('w',encoding='utf-8') as log:subprocess.run([FF,'-y']+args,stdout=log,stderr=log,check=True)
run(['-i',str(W/'voice-stem.wav'),'-af','loudnorm=I=-17:TP=-2:LRA=11','-c:a','pcm_s16le',str(W/'voice-normalized.wav')],'normalize.log')
run(['-i',str(W/'voice-normalized.wav'),'-c:a','libmp3lame','-b:a','192k',str(D/'day02-温柔女声旁白.mp3')],'voice-mp3.log')
run(['-f','f32le','-ar','48000','-ac','2','-i',str(V/'source/stage2-native-stereo.f32'),'-c:a','pcm_s16le',str(V/'source/stage2-native.wav')],'native-audio.log')
im=Image.new('RGBA',(1920,1080),(0,0,0,0));draw=ImageDraw.Draw(im)
def text(x,y,value,size,color='#eee8dc',strong=False):draw.text((x,y),value,font=ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc' if strong else 'C:/Windows/Fonts/msyh.ttc',size),fill=color,spacing=18)
draw.rectangle((0,0,440,1080),fill=(3,10,16,75));draw.rectangle((1480,0,1920,1080),fill=(3,10,16,75))
draw.rectangle((0,0,1920,52),fill=(3,10,16,140));draw.rectangle((0,1016,1920,1080),fill=(3,10,16,230))
draw.rounded_rectangle((442,50,1478,1022),radius=5,outline=(144,172,172,140),width=2)
draw.rounded_rectangle((56,166,385,208),radius=21,fill='#ab5934');text(73,172,'AI 爱好者的重制记录',25,strong=True)
text(58,245,'用 AI 重画\n童年游戏',54,strong=True);draw.rectangle((60,440,120,445),fill='#d9a66c')
text(60,480,'魂斗罗',46,'#e7c49a',True);text(62,550,'一天一关',30,'#bec7c6');text(62,920,'画面与适配仍在测试',23,'#9aacaf')
text(1534,522,'DAY 02 / 08',30,'#d9a66c',True);text(1530,582,'第二关\n基地一',60,strong=True)
text(1534,785,'PC 开发版实录节选\n99 命测试 · AI 女声\n非官方爱好者项目',24,'#b6c4c6');im.save(W/'overlay.png')
header=(R/'video/day01/landscape/captions.ass').read_text(encoding='utf-8').split('Dialogue:')[0]
def stamp(t):return f'{int(t//3600)}:{int(t//60)%60:02}:{t%60:05.2f}'
def srtstamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
lines=[];subs=[]
for row in rows:
 clauses=[]
 for p in re.split(r'(?<=[，。？！：])',row['text']):
  if not p:continue
  if clauses and len(clauses[-1])+len(p)<=22:clauses[-1]+=p
  else:clauses.append(p)
 total=sum(map(len,clauses));offset=0
 for clause in clauses:
  start=row['start']+row['duration']*offset/total;offset+=len(clause);end=row['start']+row['duration']*offset/total
  lines.append(f'Dialogue: 1,{stamp(start)},{stamp(end)},Voice,,0,0,0,,{{\\pos(960,1047)}}{clause}')
  subs.append(f'{len(subs)+1}\n{srtstamp(start)} --> {srtstamp(end)}\n{clause}\n')
lines.append(f'Dialogue: 2,{stamp(T-6)},{stamp(T)},End,,0,0,0,,{{\\pos(1700,955)}}下一站 · 瀑布')
(W/'captions.ass').write_text(header+'\n'.join(lines),encoding='utf-8');(D/'day02-横版字幕.srt').write_text('\n'.join(subs),encoding='utf-8')
ass=str(W/'captions.ass').replace('\\','/').replace(':','\\:')
filters=(f'[0:v]split=2[s0][s1];[s0]trim=end={cut_start},setpts=PTS-STARTPTS[c0];[s1]trim=start={cut_end}:end={source_end},setpts=PTS-STARTPTS[c1];'
 f'[c0][c1]concat=n=2:v=1:a=0,tpad=stop_mode=clone:stop_duration={T-game_end+1},split=2[sharp][back];'
 '[back]scale=480:450,crop=480:270,boxblur=14:2,scale=1920:1080,eq=brightness=-0.20:saturation=0.55[bg];'
 '[bg][sharp]overlay=448:56[game];'
 f"[game][1:v]overlay=0:0,ass='{ass}',format=yuv420p[v];"
 f'[3:a]asplit=2[n0][n1];[n0]atrim=end={cut_start},asetpts=PTS-STARTPTS,afade=t=out:st={cut_start-.005}:d=0.005[a0];'
 f'[n1]atrim=start={cut_end}:end={source_end},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.005[a1];'
 f'[a0][a1]concat=n=2:v=0:a=1,apad,atrim=duration={T},volume=0.24[gameaudio];[2:a]asplit=2[voice][side];'
 '[gameaudio][side]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=250[duck];'
 '[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]')
inputs=['-i',str(V/'source/stage2-hd-silent.mp4'),'-loop','1','-i',str(W/'overlay.png'),'-i',str(W/'voice-normalized.wav'),'-i',str(V/'source/stage2-native.wav')]
summary={'duration':T,'raw_duration':raw_duration,'boss_start':boss_start,'resolution':[1920,1080],'fps':30,'gameplay_rect':[448,56,1024,960],'internal_cuts':[[cut_start,cut_end]],'source_end':source_end,'real_time':True,'freeze_after':game_end,'tail_cinematic_trimmed':True,'99_initial_lives':True,'voice':rows,'voice_engine':voice['engine'],'source':'PC v025 actual renderer and native controller-only playback; authorized practice-entry 99-life grant only; 0.4s entrance loading transition trimmed','full_stage_clear':True,'not_android_footage':True}
(W/'composition.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'composing_seconds':T,'boss_start':boss_start}),flush=True)
if '--preview-only' in __import__('sys').argv:
 run(inputs+['-filter_complex',filters,'-map','[v]','-map','[a]','-ss',str(min(boss_start+12,raw_duration-5)),'-frames:v','1','-an',str(W/'layout-preview.jpg')],'preview.log');raise SystemExit
output=D/'day02-AI重制魂斗罗-横版女声.mp4'
run(inputs+['-filter_complex',filters,'-map','[v]','-map','[a]','-t',str(T),'-r','30','-c:v','libx264','-preset','fast','-crf','20','-threads','3','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',str(output)],'compose.log')
run(['-i',str(V/'source/stage2-hd-silent.mp4'),'-i',str(V/'source/stage2-native.wav'),'-af','apad=pad_dur=0.5','-t',str(raw_duration),'-c:v','copy','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',str(D/'day02-第二关完整实录.mp4')],'full-recording.log')
run(['-ss',str(min(boss_start+25,game_end-6)),'-i',str(output),'-frames:v','1','-q:v','2',str(D/'day02-横版封面.jpg')],'cover.log')
summary.update(file=str(output),sha256=hashlib.sha256(output.read_bytes()).hexdigest(),bytes=output.stat().st_size)
(W/'delivery.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps({'done':str(output),'seconds':T},ensure_ascii=True),flush=True)
