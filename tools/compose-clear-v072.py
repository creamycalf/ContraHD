from pathlib import Path
import sys,json,subprocess,math,wave,hashlib,time
R=Path(__file__).resolve().parents[1];sys.path[:0]=[str(R/'build-cache/video-python'),str(R/'build-cache/music-v052/python')]
import numpy as np,imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/eight-clear-v072';S=V/'source';W=V/'edit';D=R/'dist/video-eight-clear-v072'
for p in [W,D]:p.mkdir(parents=True,exist_ok=True)
SR=48000;manifest=json.loads((R/'art/v060-music/manifest.json').read_text('utf8'))
def run(args,name):
 with (W/(name+'.log')).open('w',encoding='utf8')as log:subprocess.run([FF,'-y','-hide_banner','-threads','2',*map(str,args)],stdout=log,stderr=log,check=True)
def decode(p):return np.frombuffer(subprocess.check_output([FF,'-v','error','-i',str(p),'-f','f32le','-ar',str(SR),'-ac','2','-']),'<f4').reshape(-1,2).copy()
def wav(p,x):
 with wave.open(str(p),'wb')as f:f.setparams((2,2,SR,0,'NONE','NONE'));f.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
rows=[]
for stage in range(1,9):
 p=S/f'stage{stage}-recording.json'
 while not p.exists():
  if (S/f'stage{stage}-error.txt').exists():raise RuntimeError((S/f'stage{stage}-error.txt').read_text('utf8'))
  time.sleep(3)
 r=json.loads(p.read_text('utf8'));assert r['completed']
 whole=r['outputFrames']/30
 # Keep fighting, the actual victory and exit. Omit only the native routine-10
 # transition/loading tail, matching the game's user-approved skipped scenes.
 end=next((m['f']/60 for m in r['marks']if int(m['key'].split('/')[2])==10),whole) if stage<8 else whole
 T=math.ceil(min(end,whole)*30)/30;out=W/f'scene-{stage}.mp4'
 if not out.exists():
  N=round(T*SR);ratio=r['audioSamples']/r['sampleRate']/whole
  run(['-f','f32le','-ar',r['sampleRate'],'-ac','2','-i',S/f'stage{stage}-native.f32','-af',f'atempo={ratio:.9f},apad,atrim=duration={T}','-ar',SR,W/f'native-{stage}.wav'],f'sync-{stage}')
  native=decode(W/f'native-{stage}.wav')[:N];native=np.pad(native,((0,max(0,N-len(native))),(0,0)));arranged=np.zeros((N,2),np.float32);events=r['music'];finite_until=0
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
  audio=native*.46+arranged;audio*=.9/max(.9,float(np.abs(audio).max()));wav(W/f'audio-{stage}.wav',audio)
  run(['-i',S/f'stage{stage}-v072.mp4','-i',W/f'audio-{stage}.wav','-vf','scale=-2:1080,pad=1920:1080:(ow-iw)/2:0:black','-map','0:v','-map','1:a','-t',T,'-r',30,'-c:v','libx264','-preset','fast','-crf',18,'-threads',2,'-c:a','aac','-b:a','192k','-ar',SR,out],f'scene-{stage}')
 rows.append({'stage':stage,'seconds':T,'sourceFrames':r['inputFrames'],'initialLives':r['initialLives'],'completed':True,'routeSHA256':r['routeSHA256']});print('SCENE',stage,T,flush=True)
concat=W/'concat.txt';concat.write_text('\n'.join("file '"+(W/f'scene-{s}.mp4').as_posix()+"'"for s in range(1,9)),encoding='utf8')
movie=D/'魂斗罗HD-v072-八关通关实录-分关按键回放.mp4'
run(['-f','concat','-safe',0,'-i',concat,'-c','copy','-map_metadata','-1','-metadata','title=Contra HD v072 - Eight Stage Clear - Controller Replay','-metadata','comment=Separate stage recordings; actual game video and game audio only. Movement planning reference: Mars608 & aiqiyou, TASVideos movie 4623. No narration or added overlays.','-movflags','+faststart',movie],'final')
info=imageio_ffmpeg.read_frames(str(movie));meta=next(info);info.close()
run(['-v','error','-i',movie,'-f','null','-'],'decode-audit')
assert not (W/'decode-audit.log').read_text('utf8').strip()
j={'file':str(movie),'bytes':movie.stat().st_size,'sha256':hashlib.file_digest(movie.open('rb'),'sha256').hexdigest(),'fps':meta['fps'],'resolution':meta['size'],'duration':meta['duration'],'expectedSeconds':sum(r['seconds']for r in rows),'stages':rows,'fullEightStageClear':True,'continuousCampaign':False,'controllerReplay':True,'voiceover':False,'addedOverlay':False,'addedIntroOutro':False,'published':False,'decodePassed':True}
(V/'delivery.json').write_text(json.dumps(j,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(j,ensure_ascii=True),flush=True)
