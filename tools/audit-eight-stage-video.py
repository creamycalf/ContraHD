"""Check final encoding, eight chapter boundaries, decode, audio and review frames."""
from pathlib import Path
import json, subprocess, sys, re, wave, hashlib
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/eight-stage-dev';W=V/'landscape';D=R/'dist/video-eight-stage-dev-v036';Q=V/'audit';Q.mkdir(exist_ok=True)
manifest=json.loads((D/'制作清单.json').read_text(encoding='utf-8'));src=json.loads((V/'source/recording.json').read_text());movie=Path(manifest['file'])
assert src['completed'] and len(src['stages'])==8
assert [s['stage'] for s in src['stages']]==list(range(1,9))
assert all(s['outputFrames']==720 and s['paintMutations']==s['glErrors']==0 for s in src['stages'])
assert manifest['full_eight_stage_clear'] is False and manifest['published'] is False
assert len(manifest['timeline'])==10
info=imageio_ffmpeg.read_frames(str(movie),pix_fmt='rgb24');meta=next(info);info.close()
assert meta['size']==(1920,1080) and meta['fps']==30
assert abs(meta['duration']-196)<.2,meta
decode=subprocess.run([FF,'-v','error','-i',str(movie),'-f','null','-'],capture_output=True,text=True,encoding='utf-8',errors='replace')
assert decode.returncode==0 and not decode.stderr.strip(),decode.stderr
audio=subprocess.check_output([FF,'-v','error','-i',str(movie),'-vn','-f','f32le','-ac','2','-ar','48000','pipe:1'])
a=np.frombuffer(audio,dtype='<f4');assert np.isfinite(a).all();assert np.max(np.abs(a))<1
assert np.sqrt(np.mean(a*a))>.015
review=Image.new('RGB',(1920,1080),'#0b1217');draw=ImageDraw.Draw(review);font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',19)
frames=[]
for i,row in enumerate(manifest['timeline']):
    t=row['start']+7;p=Q/f'chapter-{i}.jpg'
    subprocess.run([FF,'-y','-v','error','-ss',str(t),'-i',str(movie),'-frames:v','1','-q:v','2',str(p)],check=True)
    im=Image.open(p);im.thumbnail((640,360));x=(i%3)*640;y=(i//3)*270
    # 3x4 contact sheet, each image 480x270 plus a readable chapter label.
    im=Image.open(p).resize((480,270));x=(i%4)*480;y=(i//4)*350;review.paste(im,(x,y));draw.text((x+12,y+280),f'{i:02d}  {row["name"]}  {row["start"]:03d}s',font=font,fill='#e6c18c')
    frames.append(str(p))
review.save(Q/'chapters-contact.jpg',quality=90)
boundaries=[]
for row in manifest['timeline'][1:]:
    for delta in [-.5,0,.5]:
        t=row['start']+delta;p=Q/f'boundary-{row["index"]}-{delta}.jpg'
        subprocess.run([FF,'-y','-v','error','-ss',str(t),'-i',str(movie),'-frames:v','1','-q:v','3',str(p)],check=True)
        boundaries.append(str(p))
aud=subprocess.run([FF,'-hide_banner','-i',str(movie),'-af','loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,encoding='utf-8',errors='replace')
match=re.findall(r'\{\s*"input_i".*?\}',aud.stderr,re.S);loud=json.loads(match[-1]) if match else {}
report={'passed':True,'resolution':list(meta['size']),'fps':meta['fps'],'duration':meta['duration'],'expected_duration':196,'decode_errors':decode.stderr,'audio_peak':float(np.max(np.abs(a))),'audio_rms':float(np.sqrt(np.mean(a*a))),'audio_loudness':loud,'eight_actual_source_recordings':True,'paint_mutations':sum(s['paintMutations'] for s in src['stages']),'webgl_errors':sum(s['glErrors'] for s in src['stages']),'full_eight_stage_clear':False,'phone_capture':False,'chapters':frames,'boundaries':boundaries,'contact':str(Q/'chapters-contact.jpg'),'human_voice_listening_accepted':False,'sha256':hashlib.sha256(movie.read_bytes()).hexdigest()}
(Q/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps({k:v for k,v in report.items() if k not in ['chapters','boundaries','audio_loudness']},ensure_ascii=True))
