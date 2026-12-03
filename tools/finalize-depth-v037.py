from pathlib import Path
import json,subprocess,sys,re,html
R=Path(__file__).resolve().parents[1];O=R/'verification-v037'
d=json.loads((O/'delivery.json').read_text(encoding='utf-8'));assert d['passed']
sys.path.insert(0,str(R/'build-cache/video-python'));import imageio_ffmpeg
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-v','error','-ss','5','-i',str(O/'stage1-depth-comparison.mp4'),'-frames:v','1','-q:v','2',str(O/'video-poster.jpg')],check=True)
p=O/'review.html';s=p.read_text(encoding='utf-8').replace('<video controls muted preload=','<video controls muted poster="video-poster.jpg" preload=');p.write_text(s,encoding='utf-8')
for raw in re.findall(r'(?:href|src)="([^"]+)"',s):
    if raw.startswith(('http:','https:','#')):continue
    target=(O/html.unescape(raw)).resolve();assert target.exists(),str(target)
for f in [180,540,1100,2600,2800,3000,4000,4500,5100]:
    for side in ['before','after']:assert (O/f'capture-scene-{f}-{side}.png').exists()
note=(O/'HANDOFF.md').read_text(encoding='utf-8');p=R/'HANDOFF.md';old=p.read_text(encoding='utf-8')
if note.splitlines()[0] not in old:p.write_text(old+'\n\n'+note,encoding='utf-8')
print(json.dumps({'review':str((O/'review.html').resolve()),'video':str((O/'stage1-depth-comparison.mp4').resolve()),'launcher':str((R/'launch-depth-preview-v037.cmd').resolve()),'links_verified':True,'native_frames':d['nativePairedFrames'],'passed':True}))
