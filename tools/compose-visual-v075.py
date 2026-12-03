from pathlib import Path
import sys,json,subprocess,time,hashlib
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
ff=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/eight-speedrun-v075';S=V/'source';W=V/'edit';OLD=R/'video/eight-speedrun-v074';D=R/'dist/video-eight-speedrun-v075';W.mkdir(parents=True,exist_ok=True);D.mkdir(exist_ok=True)
def run(args,name):
 with (W/(name+'.log')).open('w') as f:subprocess.run([ff,'-y','-hide_banner','-threads','2',*map(str,args)],stdout=f,stderr=f,check=True)
for stage in [6,7]:
 while not (S/f'stage{stage}-recording.json').exists():
  p=S/f'stage{stage}-error.txt'
  if p.exists():raise RuntimeError(p.read_text('utf8'))
  time.sleep(3)
 r=json.loads((S/f'stage{stage}-recording.json').read_text('utf8'));old=json.loads((OLD/f'source/stage{stage}-recording.json').read_text('utf8'))
 assert r['nativeCpuMatched'] and r['completed'] and r['encodedPackets']==r['outputFrames']==old['outputFrames'] and r['fps']==60 and r['routeSHA256']==old['routeSHA256']
 with (S/f'stage{stage}-native.f32').open('rb') as f:a=hashlib.file_digest(f,'sha256').hexdigest()
 with (OLD/f'source/stage{stage}-native.f32').open('rb') as f:b=hashlib.file_digest(f,'sha256').hexdigest()
 assert a==b
 run(['-i',S/f'stage{stage}-v075.mp4','-i',OLD/f'edit/audio-{stage}.wav','-map','0:v:0','-map','1:a:0','-t',r['outputFrames']/60,'-c:v','copy','-c:a','aac','-b:a','192k','-ar',48000,W/f'scene-{stage}.mp4'],f'scene-{stage}');print('SCENE',stage,flush=True)
clips=[(W if s in [6,7] else OLD/'edit')/f'scene-{s}.mp4' for s in range(1,9)]
(W/'concat.txt').write_text('\n'.join("file '"+p.as_posix()+"'" for p in clips),encoding='utf8')
movie=D/'ContraHD-8-stage-speedrun-60fps.mp4'
run(['-f','concat','-safe','0','-i',W/'concat.txt','-f','concat','-safe','0','-i',OLD/'edit/audio-concat.txt','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar',48000,'-map_metadata','-1','-metadata','comment=Controller-script assisted native route, normal game speed. Stage 6 steel material and stage 7 native spike-wall destruction presentation corrected. Native game rules unchanged. Game video and sound only. Reference input planning: Mars608 & aiqiyou TASVideos 4623.','-movflags','+faststart',movie],'final')
assert 'Non-monotonic DTS' not in (W/'final.log').read_text('utf8')
run(['-v','error','-i',movie,'-f','null','-'],'decode');assert not (W/'decode.log').read_text('utf8').strip()
it=imageio_ffmpeg.read_frames(str(movie));meta=next(it);it.close();assert meta['fps']==60 and meta['size']==(1920,1080) and abs(meta['duration']-580.8)<.1
with movie.open('rb') as f:sha=hashlib.file_digest(f,'sha256').hexdigest()
j={'file':str(movie),'duration':meta['duration'],'fps':60,'size':meta['size'],'bytes':movie.stat().st_size,'sha256':sha,'decodePassed':True,'controllerAssisted':True,'normalGameSpeed':True,'continuousNativeRoute':str(OLD/'source/campaign-verified.json'),'reRecordedStages':[6,7],'reusedUnchangedStages':[1,2,3,4,5,8],'nativeAudioIdentical':True,'voiceover':False,'addedOverlays':False,'published':False}
(V/'delivery.json').write_text(json.dumps(j,indent=2),encoding='utf8');print(json.dumps(j),flush=True)
