from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import subprocess,json,hashlib,numpy as np,sys
import imageio_ffmpeg
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist/video-day01';V=ROOT/'video/day01';FF=imageio_ffmpeg.get_ffmpeg_exe()
def audit(path):
 reader=imageio_ffmpeg.read_frames(str(path));metadata=next(reader);reader.close()
 result=subprocess.run([FF,'-v','error','-i',str(path),'-map','0:v','-map','0:a','-f','null','-'],capture_output=True,timeout=120)
 assert result.returncode==0 and not result.stderr,(path,result.stderr)
 audio=subprocess.run([FF,'-v','error','-i',str(path),'-vn','-ac','1','-ar','24000','-f','f32le','pipe:1'],capture_output=True,timeout=60)
 audio.check_returncode();samples=np.frombuffer(audio.stdout,dtype='<f4');assert np.max(np.abs(samples))>.02
 return {'file':path.name,'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'metadata':metadata,'complete_decode_passed':True,'audio_samples':len(samples),'audio_peak':float(np.max(np.abs(samples))),'audio_rms':float(np.sqrt(np.mean(samples**2)))}
with ThreadPoolExecutor(2) as pool:reports=list(pool.map(audit,D.glob('*.mp4')))
source=json.loads((V/'source/recording.json').read_text(encoding='utf-8'));assert source['completed'] and not source['nativeStateWrites']
voice=json.loads((V/'voice-local/report.json').read_text(encoding='utf-8'))
assert all(s['start']+s['duration']<=92 for s in voice['segments'])
assert all(a['start']+a['duration']<b['start'] for a,b in zip(voice['segments'],voice['segments'][1:]))
result={'videos':reports,'source_completed_stage1':source['completed'],'source_input_frames':source['inputFrames'],'source_output_frames':source['outputFrames'],'native_state_writes':False,'voice_segments':len(voice['segments']),'voice_overlaps':False,'runtime_footage':'PC renderer with source controller replay; not Android footage','vertical_end_card':'freezes authentic post-boss frame after 85.1 seconds','narration':'local neural synthesis, not a named-person clone; no human listening acceptance claimed','passed':True}
(V/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(result,ensure_ascii=True,indent=2))
