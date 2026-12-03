"""Validate the actual 90-second export and generate review frames / delivery notes."""
from pathlib import Path
import json, subprocess, sys, re, hashlib, shutil, wave
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
V=R/'video/eight-stage-short-v2';Q=V/'audit';D=R/'dist/video-eight-stage-90s-v2';Q.mkdir(parents=True,exist_ok=True)
m=json.loads((D/'制作清单.json').read_text(encoding='utf-8'));movie=Path(m['file'])
assert m['full_eight_stage_clear'] is False and m['phone_capture'] is False and m['published'] is False
assert [r['stage'] for r in m['timeline'][1:9]]==list(range(1,9))
assert sum(r['frames'] for r in m['timeline'])==2700
reader=imageio_ffmpeg.read_frames(str(movie),pix_fmt='rgb24');meta=next(reader);reader.close()
assert meta['size']==(1920,1080) and meta['fps']==30 and abs(meta['duration']-90)<.06,meta
decode=subprocess.run([FF,'-v','error','-nostats','-progress','pipe:1','-i',str(movie),'-f','null','-'],capture_output=True,text=True,encoding='utf-8',errors='replace')
(Q/'decode.log').write_text(decode.stdout+'\n'+decode.stderr,encoding='utf-8')
assert decode.returncode==0 and not decode.stderr.strip(),decode.stderr
decoded=[int(s) for s in re.findall(r'^frame=(\d+)$',decode.stdout,re.M)]
assert decoded and decoded[-1]==2700,decoded
raw=subprocess.check_output([FF,'-v','error','-i',str(movie),'-vn','-f','f32le','-ac','2','-ar','48000','pipe:1'])
a=np.frombuffer(raw,dtype='<f4').reshape(-1,2)
assert np.isfinite(a).all() and np.max(np.abs(a))<1
assert np.sqrt(np.mean(a*a))>.015
per_section=[]
for row in m['timeline']:
    start=round((row['voice_start']+.1)*48000);end=round((row['voice_start']+row['voice_duration']-.1)*48000)
    rms=float(np.sqrt(np.mean(a[start:end]**2)))
    assert rms>.015,(row['index'],rms)
    assert row['voice_start']+row['voice_duration']<row['end']-.25,row
    per_section.append(dict(index=row['index'],rms=rms,voice_end=row['voice_start']+row['voice_duration'],section_end=row['end']))
aud=subprocess.run([FF,'-hide_banner','-i',str(movie),'-af','loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,encoding='utf-8',errors='replace')
match=re.findall(r'\{\s*"input_i".*?\}',aud.stderr,re.S);loud=json.loads(match[-1])
assert -21<float(loud['input_i'])<-14 and float(loud['input_tp'])<0,loud

contact=Image.new('RGB',(1920,1080),'#0b1217');draw=ImageDraw.Draw(contact)
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',20)
shots=[]
for i,row in enumerate(m['timeline']):
    t=row['start']+2.2;p=Q/f'chapter-{i}.jpg'
    subprocess.run([FF,'-y','-v','error','-ss',str(t),'-i',str(movie),'-frames:v','1','-q:v','2',str(p)],check=True)
    im=Image.open(p).convert('RGB').resize((480,270));x=(i%4)*480;y=(i//4)*350
    contact.paste(im,(x,y));draw.text((x+10,y+280),f'{row["start"]:05.2f}s  {row["name"]}',font=font,fill='#e4c393');shots.append(str(p))
contact.save(Q/'chapters-contact.jpg',quality=93)
# The export must start with a visible hook rather than an empty fade.
first=Q/'first-frame.jpg'
subprocess.run([FF,'-y','-v','error','-i',str(movie),'-frames:v','1','-q:v','2',str(first)],check=True)
assert np.mean(np.asarray(Image.open(first))[120:800,:440])>10
boundaries=[]
for row in m['timeline'][1:]:
    for delta in (-.25,0,.25):
        p=Q/f'boundary-{row["index"]}-{delta:+.2f}.jpg'
        subprocess.run([FF,'-y','-v','error','-ss',str(row['start']+delta),'-i',str(movie),'-frames:v','1','-q:v','3',str(p)],check=True);boundaries.append(str(p))

original=R/'dist/video-eight-stage-dev-v036/和AI一起重做童年-八关开发实测-横版女声.mp4'
original_sha=hashlib.sha256(original.read_bytes()).hexdigest()
assert original_sha=='613cfce6ecff7c607eeacc6b4eb0bbf8d50f29acb4477a075b4748c5ce4037df'
scene_hashes={str(R/'video/eight-stage-dev/landscape'/f'scene-{i}.mp4'):hashlib.sha256((R/'video/eight-stage-dev/landscape'/f'scene-{i}.mp4').read_bytes()).hexdigest() for i in range(1,9)}
report=dict(passed=True,duration=meta['duration'],resolution=list(meta['size']),fps=meta['fps'],decoded_frames=decoded[-1],decode_errors=decode.stderr,audio_peak=float(np.max(np.abs(a))),audio_rms=float(np.sqrt(np.mean(a*a))),audio_loudness=loud,sections=per_section,original_long_video_preserved=True,original_sha256=original_sha,previous_90_second_video_preserved=hashlib.sha256(Path(json.loads((V/'preservation.json').read_text(encoding='utf8'))['original']).read_bytes()).hexdigest()==json.loads((V/'preservation.json').read_text(encoding='utf8'))['sha256'],source_scene_hashes=scene_hashes,contact=str(Q/'chapters-contact.jpg'),review_frames=shots,boundary_frames=boundaries,voice_is_synthetic=True,human_voice_listening_accepted=False,user_art_accepted=False,full_eight_stage_clear=False,phone_capture=False,sha256=hashlib.sha256(movie.read_bytes()).hexdigest())
(Q/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
shutil.copy2(V/'HANDOFF.md',D/'交接说明.md')
shutil.copy2(Q/'report.json',D/'检查报告.json')
share='''分享标题：把童年重新玩一次，这次和 AI 并肩

如果有个 AI 伙伴，你最想一起完成什么童年心愿？
我选了魂斗罗。这几天，我们并肩协作，让一个想法慢慢有了样子。
90 秒，看看八关里，哪一幕能唤起你的记忆。

#AI协作 #童年游戏 #魂斗罗 #游戏开发记录

素材说明：PC 开发版真实运行片段，八关分关节选，非连续完整通关；沿用 v036 录像，非当前 v045 画面展示；AI 合成女声；非官方爱好者项目。仅制作本地文件，未发布。
'''
(D/'分享文案.txt').write_text(share,encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k in ['passed','duration','resolution','fps','decoded_frames','audio_peak','audio_loudness','original_long_video_preserved','sha256']},ensure_ascii=True),flush=True)
