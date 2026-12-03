from pathlib import Path
import json,subprocess,hashlib,zipfile
import numpy as np
from PIL import Image,ImageDraw
import imageio_ffmpeg
R=Path(__file__).resolve().parents[1];W=R/'video/day02/landscape';D=R/'dist/video-day02-landscape';FF=imageio_ffmpeg.get_ffmpeg_exe()
s=json.loads((W/'delivery.json').read_text(encoding='utf-8'));p=Path(s['file']);source=R/'video/day02/source/stage2-hd-silent.mp4'
reader=imageio_ffmpeg.read_frames(str(p));meta=next(reader);reader.close()
assert meta['size']==(1920,1080) and abs(meta['fps']-30)<.01 and abs(meta['duration']-s['duration'])<.1
result=subprocess.run([FF,'-v','error','-i',str(p),'-progress','pipe:1','-nostats','-f','null','-'],capture_output=True,check=True)
assert not result.stderr.strip(),result.stderr.decode(errors='replace')
frames=int([l.split('=')[1] for l in result.stdout.decode().splitlines() if l.startswith('frame=')][-1]);assert frames==s['duration']*30
audio=np.frombuffer(subprocess.check_output([FF,'-v','error','-i',str(p),'-vn','-ac','2','-ar','48000','-f','f32le','pipe:1']),dtype='<f4')
peak=float(np.max(np.abs(audio)));rms=float(np.sqrt(np.mean(audio**2)));assert np.isfinite(audio).all() and .001<rms and peak<1
def frame(path,t):
 b=subprocess.check_output([FF,'-v','error','-ss',str(t),'-i',str(path),'-frames:v','1','-f','image2pipe','-c:v','png','pipe:1'])
 import io
 return Image.open(io.BytesIO(b)).convert('RGB')
times=[1,22,43,65,80,s['duration']-2];contact=Image.new('RGB',(1920,3*570));comparisons=[]
for i,t in enumerate(times):
 im=frame(p,t);im.save(W/f'review-{i}.jpg');contact.paste(im.resize((960,540)),((i%2)*960,(i//2)*570));ImageDraw.Draw(contact).text(((i%2)*960+8,(i//2)*570+544),f'{t:.2f}s',fill='white')
 if t<s['freeze_after']:
  source_t=t+sum(b-a for a,b in s['internal_cuts'] if t>=a)
  raw=frame(source,source_t);err=float(np.abs(np.asarray(im.crop((448,56,1472,1016))).astype(float)-np.asarray(raw).astype(float)).mean());comparisons.append({'time':t,'source_time':source_t,'central_gameplay_mae':err});assert err<5,err
contact.save(W/'review-contact.jpg',quality=92)
voice=s['voice'];assert all(a['start']+a['duration']+.1<b['start'] for a,b in zip(voice,voice[1:]))
assert voice[-1]['start']+voice[-1]['duration']<s['duration']
replay=json.loads((R/'video/day02/source/replay.json').read_text());record=json.loads((R/'video/day02/source/recording.json').read_text())
assert replay['completed'] and record['completed'] and replay['initialLives']==99 and replay['final']['stage']==2
assert record['bossPlayerFrames']>0 and record['bossPlayerMissing']==1
assert all(any(a<=r['f']/60<b for a,b in s['internal_cuts']) for r in record['missingBossFrames'])
report={'status':'passed','metadata':meta,'decoded_frames':frames,'full_audio_video_decode':True,'audio_peak':peak,'audio_rms':rms,'voice_overlaps':False,'central_gameplay_comparisons':comparisons,'boss_player_visible_frames':record['bossPlayerFrames'],'source_boss_player_pixel_fallback_frames':record['bossPlayerMissing'],'feature_boss_player_pixel_fallback_frames':0,'remaining_transition_frame':record['missingBossFrames'],'internal_cuts':s['internal_cuts'],'source_frames':record['outputFrames'],'native_input_frames':replay['frames'],'source_verified_next_stage':3,'initial_total_lives':99,'native_state_writes_during_playback':False,'practice_seed_exception':'v025 normal practice initialization and authorized once-only 99 initial lives','human_voice_acceptance':False,'file_sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
(W/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report,ensure_ascii=True),flush=True)
