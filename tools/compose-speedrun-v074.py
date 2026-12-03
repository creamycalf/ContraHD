from pathlib import Path
import sys,json,subprocess,math,wave,hashlib,time
R=Path(__file__).resolve().parents[1];sys.path[:0]=[str(R/'build-cache/video-python'),str(R/'build-cache/music-v052/python')]
import numpy as np,imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/eight-speedrun-v074';S=V/'source';W=V/'edit';D=R/'dist/video-eight-speedrun-v074'
for p in [W,D]:p.mkdir(parents=True,exist_ok=True)
SR=48000;manifest=json.loads((R/'art/v060-music/manifest.json').read_text('utf8'))
def run(args,name):
 with (W/(name+'.log')).open('w',encoding='utf8') as log:subprocess.run([FF,'-y','-hide_banner','-threads','2',*map(str,args)],stdout=log,stderr=log,check=True)
def decode(p):return np.frombuffer(subprocess.check_output([FF,'-v','error','-i',str(p),'-f','f32le','-ar',str(SR),'-ac','2','-']),'<f4').reshape(-1,2).copy()
rows=[]
for stage in range(1,9):
 while not (S/f'stage{stage}-recording.json').exists() or not (S/f'audio-native-gain-{stage}.json').exists():time.sleep(3)
 r=json.loads((S/f'stage{stage}-recording.json').read_text('utf8'));g=json.loads((S/f'audio-native-gain-{stage}.json').read_text('utf8'))
 assert r['completed'] and g['completed'] and not g['deaths'] and g['samples']==r['audioSamples']
 whole=r['inputFrames']/60;N=round(whole*SR)
 # Only omit automatic entry/exit scenes. All controllable gameplay is retained.
 start=next((m['f'] for m in r['marks'] if int(m['key'].split('/')[2])==4),0)
 end=next((m['f']+120 for m in r['marks'] if int(m['key'].split('/')[2])==8),r['inputFrames']) if stage<8 else r['inputFrames']
 start=start/60;end=min(whole,end/60);T=end-start
 assert r["fps"]==60 and r["encodedPackets"]==r["outputFrames"] and r["nativeCpuMatched"] and abs(T-r["outputFrames"]/60)<.02
 out=W/f'scene-{stage}.mp4'
 if not out.exists():
  ratio=r['audioSamples']/r['sampleRate']/whole
  run(['-f','f32le','-ar',r['sampleRate'],'-ac','2','-i',S/f'stage{stage}-native.f32','-af',f'atempo={ratio:.9f},apad,atrim=duration={whole}','-ar',SR,W/f'native-{stage}.wav'],f'sync-{stage}')
  native=decode(W/f'native-{stage}.wav')[:N];native=np.pad(native,((0,max(0,N-len(native))),(0,0)));arranged=np.zeros((N,2),np.float32);events=r['music'];finite_until=0
  for i,e in enumerate(events):
   key=e['key'];at=round(e['f']/60*SR)
   if key is None or at>=N:continue
   tr=manifest['tracks'][key] if isinstance(key,int) else manifest['cues'][key];x=decode(R/'art/v060-music'/tr['file']);cursor=e.get('cursor',0);stop=min(N,round(events[i+1]['f']/60*SR) if i+1<len(events) else N)
   if tr.get('loop',True) is False:stop=min(N,at+max(0,len(x)-round(cursor*SR)));finite_until=stop
   elif at<finite_until:continue
   if stop<=at:continue
   pos=np.arange(stop-at)/SR+cursor;loop_end=tr.get('loopEnd',len(x)/SR);loop_start=tr.get('loopStart',0)
   if tr.get('loop',True):pos=np.where(pos>=loop_end,loop_start+np.mod(pos-loop_start,loop_end-loop_start),pos)
   arranged[at:stop]=x[np.clip(np.rint(pos*SR).astype(int),0,len(x)-1)]*.70
  changes={0:{}};gain=np.ones(N,np.float32)
  for e in events:
   at=round(e['f']/60*SR)
   if at<N:changes.setdefault(at,{})['key']=e['key']
  for e in g['gain']:
   at=round(e['f']/60*SR)
   if at<N:changes.setdefault(at,{})['sfx']=e['sfx']
  points=sorted(changes);key=None;sfx=False;value=1.
  for i,at in enumerate(points):
   e=changes[at];key=e.get('key',key);sfx=e.get('sfx',sfx);stop=points[i+1] if i+1<len(points) else N;target=1. if key is None else .72 if sfx else .24 if isinstance(key,int) else .10;tau=.035 if key is None else .02
   gain[at:stop]=target+(value-target)*np.exp(-np.arange(1,stop-at+1)/(SR*tau));value=float(gain[stop-1])
  audio=(native*gain[:,None]+arranged)[round(start*SR):round(end*SR)];peak=float(np.abs(audio).max());audio*=.9/max(.9,peak)
  with wave.open(str(W/f'audio-{stage}.wav'),'wb') as f:f.setparams((2,2,SR,0,'NONE','NONE'));f.writeframes((np.clip(audio,-1,1)*32767).astype('<i2').tobytes())
  del native,arranged,gain,audio
  run(['-i',S/f'stage{stage}-v074.mp4','-i',W/f'audio-{stage}.wav','-map','0:v:0','-map','1:a:0','-t',T,'-c:v','copy','-c:a','aac','-b:a','192k','-ar',SR,'-movflags','+faststart',out],f'scene-{stage}')
 rows.append({'stage':stage,'seconds':T,'sourceFrames':r['inputFrames'],'startSeconds':start,'endSeconds':end,'deaths':g['deaths'],'completed':True,'routeSHA256':g['routeSHA256']});print('SCENE',stage,T,flush=True)
while not (S/'campaign-verified.json').exists():time.sleep(3)
verified=json.loads((S/'campaign-verified.json').read_text('utf8'));assert verified['continuousCampaign']
concat=W/'concat.txt';concat.write_text('\n'.join("file '"+(W/f'scene-{s}.mp4').as_posix()+"'" for s in range(1,9)),encoding='utf8')
audio_concat=W/'audio-concat.txt';audio_concat.write_text('\n'.join("file '"+(W/f'audio-{s}.wav').as_posix()+"'" for s in range(1,9)),encoding='utf8')
movie=D/'ContraHD-8-stage-speedrun-60fps.mp4'
run(['-f','concat','-safe','0','-i',concat,'-f','concat','-safe','0','-i',audio_concat,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar',SR,'-map_metadata','-1','-metadata','title=Contra HD - Eight Stage Fast Clear','-metadata','comment=Controller-assisted native route, captured in stage segments at 60fps without dropping native frames. Earlier visible opening shot. Normal game speed; only automatic entry/exit scenes omitted. Reference input planning: Mars608 & aiqiyou, TASVideos 4623. Game video/audio only.','-movflags','+faststart',movie],'final')
assert 'Non-monotonic DTS' not in (W/'final.log').read_text('utf8')
run(['-v','error','-i',movie,'-f','null','-'],'decode-audit');assert not (W/'decode-audit.log').read_text('utf8').strip()
frames=imageio_ffmpeg.read_frames(str(movie));meta=next(frames);frames.close();assert meta['size']==(1920,1080) and meta['fps']==60 and abs(meta['duration']-sum(r['seconds'] for r in rows))<.5
j={'file':str(movie),'bytes':movie.stat().st_size,'sha256':hashlib.file_digest(movie.open('rb'),'sha256').hexdigest(),'duration':meta['duration'],'stages':rows,'continuousNativeRoute':True,'capturedInStageSegments':True,'gameSpeed':1,'fps':60,'everyNativeFrameCaptured':True,'controllerAssisted':True,'automaticScenesOmitted':True,'voiceover':False,'addedOverlays':False,'decodePassed':True,'published':False}
(V/'delivery.json').write_text(json.dumps(j,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(j),flush=True)
