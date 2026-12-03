from pathlib import Path
import json,sys,subprocess
R=Path(__file__).resolve().parents[1];sys.path[:0]=[str(R/'build-cache/video-python')]
import imageio_ffmpeg
from PIL import Image
V=R/'video/eight-speedrun-v073';W=V/'edit';S=V/'source';movie=R/'dist/video-eight-speedrun-v073/ContraHD-8-stage-speedrun.mp4'
canvas=Image.new('RGB',(960,810))
for i,t in enumerate([420,505,532,552,562,572]):
 p=W/f'qa-final-{t}.png'
 subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-ss',str(t),'-i',str(movie),'-frames:v','1',str(p)],check=True)
 canvas.paste(Image.open(p).resize((480,270)),((i%2)*480,(i//2)*270))
canvas.save(W/'qa-final.png')
rows=[]
for stage in range(1,9):
 r=json.loads((S/f'stage{stage}-recording.json').read_text('utf8'));g=json.loads((S/f'audio-native-gain-{stage}.json').read_text('utf8'))
 assert r['completed'] and not g['deaths'] and r['routeSHA256']==g['routeSHA256'] and r['audioSamples']==g['samples'] and not r['nativeRuntimeWrites']
 start=next((m['f'] for m in r['marks'] if int(m['key'].split('/')[2])==4),0)
 end=next((m['f']+120 for m in r['marks'] if int(m['key'].split('/')[2])==8),r['inputFrames']) if stage<8 else r['inputFrames']
 rows.append({'stage':stage,'deaths':g['deaths'],'routeHashMatched':True,'nativeSamplesMatched':True,'capturedNativePoseFallbackFrames':[x for x in r['missing'] if start<=x['f']<end]})
(V/'capture-quality.json').write_text(json.dumps({'stages':rows,'finalFrameSamplesSeconds':[420,505,532,552,562,572],'notes':'Native game renderer retained. Existing source-pose fallbacks near clipped/upward player poses were not edited out or repaired in this recording task.'},ensure_ascii=False,indent=2),encoding='utf8')
print('Final frames extracted; all eight capture/input/audio checks passed.')
