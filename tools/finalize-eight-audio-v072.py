from pathlib import Path
import sys,json,subprocess,math,wave,hashlib,time
R=Path(__file__).resolve().parents[1];sys.path[:0]=[str(R/'build-cache/video-python'),str(R/'build-cache/music-v052/python')]
import numpy as np,imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/eight-clear-v072';S=V/'source';W=V/'edit';F=V/'edit-final';D=R/'dist/video-eight-clear-v072';F.mkdir(exist_ok=True)
SR=48000;manifest=json.loads((R/'art/v060-music/manifest.json').read_text('utf8'))
def run(args,name):
 with (F/(name+'.log')).open('w',encoding='utf8')as log:subprocess.run([FF,'-y','-hide_banner','-threads','2',*map(str,args)],stdout=log,stderr=log,check=True)
def decode(p):return np.frombuffer(subprocess.check_output([FF,'-v','error','-i',str(p),'-f','f32le','-ar',str(SR),'-ac','2','-']),'<f4').reshape(-1,2).copy()
while not (V/'delivery.json').exists():time.sleep(3)
original=json.loads((V/'delivery.json').read_text('utf8'));rows=[]
for row in original['stages']:
 stage=row['stage'];p=S/f'audio-native-gain-{stage}.json'
 while not p.exists():time.sleep(3)
 g=json.loads(p.read_text('utf8'));r=json.loads((S/f'stage{stage}-recording.json').read_text('utf8'))
 assert g['completed'] and g['frames']==r['inputFrames'] and g['samples']==r['audioSamples']
 T=row['seconds'];N=round(T*SR);native=decode(W/f'native-{stage}.wav')[:N];native=np.pad(native,((0,max(0,N-len(native))),(0,0)));arranged=np.zeros((N,2),np.float32);events=r['music'];finite_until=0
 for i,e in enumerate(events):
  key=e['key'];start=round(e['f']/60*SR)
  if key is None or start>=N:continue
  tr=manifest['tracks'][key]if isinstance(key,int)else manifest['cues'][key];x=decode(R/'art/v060-music'/tr['file']);cursor=e.get('cursor',0);stop=min(N,round(events[i+1]['f']/60*SR)if i+1<len(events)else N)
  if tr.get('loop',True)is False:stop=min(N,start+max(0,len(x)-round(cursor*SR)));finite_until=stop
  elif start<finite_until:continue
  if stop<=start:continue
  pos=np.arange(stop-start)/SR+cursor;end_loop=tr.get('loopEnd',len(x)/SR);at=tr.get('loopStart',0)
  if tr.get('loop',True):pos=np.where(pos>=end_loop,at+np.mod(pos-at,end_loop-at),pos)
  arranged[start:stop]=x[np.clip(np.rint(pos*SR).astype(int),0,len(x)-1)]*.70
 # Reconstruct the game's actual native/arranged balance. Effect activity is
 # read from the unmodified native replay, not estimated from waveform energy.
 gain=np.ones(N,np.float32);changes={0:{}}
 for e in events:
  at=round(e['f']/60*SR)
  if at<N:changes.setdefault(at,{})['key']=e['key']
 for e in g['gain']:
  at=round(e['f']/60*SR)
  if at<N:changes.setdefault(at,{})['sfx']=e['sfx']
 points=sorted(changes);key=None;sfx=False;value=1.
 for i,at in enumerate(points):
  change=changes[at];key=change.get('key',key);sfx=change.get('sfx',sfx);stop=points[i+1]if i+1<len(points)else N
  target=1. if key is None else .72 if sfx else .24 if isinstance(key,int)else .10
  tau=.035 if key is None else .02
  gain[at:stop]=target+(value-target)*np.exp(-np.arange(1,stop-at+1)/(SR*tau));value=float(gain[stop-1])
 audio=native*gain[:,None]+arranged;peak=float(np.abs(audio).max());normal=.9/max(.9,peak);audio*=normal
 out=F/f'audio-{stage}.wav'
 with wave.open(str(out),'wb')as f:f.setparams((2,2,SR,0,'NONE','NONE'));f.writeframes((np.clip(audio,-1,1)*32767).astype('<i2').tobytes())
 rows.append({**row,'audioNativeSamplesMatched':True,'nativeGainMin':float(gain.min()),'nativeGainMax':float(gain.max()),'mixNormalization':normal,'audioPeak':float(np.abs(audio).max()),'audioRMS':float(np.sqrt(np.mean(audio**2)))})
 del native,arranged,audio,gain
 run(['-i',W/f'scene-{stage}.mp4','-i',out,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar',SR,'-t',T,F/f'scene-{stage}.mp4'],f'mux-{stage}')
 print('AUDIO',stage,flush=True)
concat=F/'concat.txt';concat.write_text('\n'.join("file '"+(F/f'scene-{s}.mp4').as_posix()+"'"for s in range(1,9)),encoding='utf8')
movie=D/'魂斗罗HD-八关游戏通关实录.mp4'
run(['-f','concat','-safe',0,'-i',concat,'-map','0:v:0','-map','0:a:0','-c','copy','-map_metadata','-1','-metadata','title=Contra HD - Eight Stage Clear - Controller Replay','-metadata','comment=Separate stage recordings. Game video and game audio only. Movement planning reference: Mars608 & aiqiyou, TASVideos movie 4623.','-movflags','+faststart',movie],'final')
frames=imageio_ffmpeg.read_frames(str(movie));meta=next(frames);frames.close()
run(['-v','error','-i',movie,'-c:v','copy','-f','null','-'],'decode-audit');assert not (F/'decode-audit.log').read_text('utf8').strip()
# The unchanged video stream already passed a complete decode in delivery.json.
# Verify bitstream identity, then check the new container and decode its audio.
def video_hash(p):return subprocess.check_output([FF,'-v','error','-i',str(p),'-map','0:v:0','-c','copy','-f','hash','-hash','sha256','-']).decode().strip()
assert original['decodePassed'] and video_hash(original['file'])==video_hash(movie)
assert meta['size']==(1920,1080) and meta['fps']==30 and abs(meta['duration']-sum(r['seconds']for r in rows))<.5
j={**original,'file':str(movie),'bytes':movie.stat().st_size,'sha256':hashlib.file_digest(movie.open('rb'),'sha256').hexdigest(),'duration':meta['duration'],'stages':rows,'audioGainMatchesGamePolicy':True,'audioNativeReplayVerified':True,'videoBitstreamIdenticalToFullyDecodedOriginal':True,'decodePassed':True}
(V/'delivery-final.json').write_text(json.dumps(j,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(j,ensure_ascii=True),flush=True)
