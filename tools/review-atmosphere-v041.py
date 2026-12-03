from pathlib import Path
import json,hashlib,subprocess,html
from PIL import Image,ImageDraw,ImageFont
import cv2
R=Path(__file__).resolve().parents[1];Q=R/'verification-v041';P=R/'dist/ContraHD-PC-v041';G=P/'resources/app/game';B=R/'dist/ContraHD-PC-v040/resources/app/game'
reports={n:json.loads((Q/f'{n}-report.json').read_text(encoding='utf-8')) for n in ['features','targets','focused','record','ui','package-ui','fallback']}
assert all(d['passed'] for d in reports.values())
latest=(R/'pc-app/atmosphere-v041.js').stat().st_mtime
for n in reports:assert (Q/f'{n}-report.json').stat().st_mtime>=latest,n+' report stale'
assert reports['targets']['nativeFrames']==21985 and reports['record']['videoFrames']==720 and reports['record']['nativeFrames']==1440
art_count=0
for a in (B/'art').rglob('*'):
    if a.is_file():assert a.read_bytes()==(G/a.relative_to(B)).read_bytes(),a;art_count+=1
for name in ['jp-core.js','vendor/jsnes.js']:assert (B/'playtest'/name).read_bytes()==(G/'playtest'/name).read_bytes(),name
for name in ['world.js','scene-materials-v040.js','unified-preview-v038.js','combat-shapes-v039.js','combat-soft-v038.js','native-actors.js','practice-ready-v031.js']:
    assert (B/'pc-app'/name).read_bytes()==(G/'pc-app'/name).read_bytes(),name
for name in ['campaign-whole-v020.js','atmosphere-v041.js','game-atmosphere-v041.js','preview-v041.html']:assert (R/'pc-app'/name).read_bytes()==(G/'pc-app'/name).read_bytes(),name
assert (G/'pc-app/index.html').read_bytes()==(R/'pc-app/preview-v041.html').read_bytes()
game=(G/'pc-app/game-atmosphere-v041.js').read_text(encoding='utf-8').replace('new LivingCampaignRenderer()','new CampaignReliefRenderer()')
assert game==(B/'pc-app/game-scene-v040.js').read_text(encoding='utf-8')
hook='  // Optional presentation-only textures. No effect on earlier renderers.\n  if(this.bindWholeExtras)this.bindWholeExtras(ppu,s,boss,origin,art,time,effects,surface);\n'
assert (G/'pc-app/campaign-whole-v020.js').read_text(encoding='utf-8').replace(hook,'')==(B/'pc-app/campaign-whole-v020.js').read_text(encoding='utf-8')
originals=json.loads((R/'art/v041-atmosphere/originals.json').read_text(encoding='utf-8'))
for row in originals:
    a=R/row['saved'];assert list(Image.open(a).size)==row['dimensions']==[1774,887]
    assert hashlib.sha256(a.read_bytes()).hexdigest()==row['sha256']
    assert a.read_bytes()==Path(row['source']).read_bytes()==(G/row['saved']).read_bytes()
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',26);small=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',20)
sections=[];cards=[]
for stage,name in [(1,'丛林'),(5,'雪原')]:
    c=Image.new('RGB',(1024,550),'#10171b');d=ImageDraw.Draw(c)
    for x,suffix in [(0,'off'),(512,'on')]:c.paste(Image.open(Q/f'capture-features-{stage}-{suffix}.png').convert('RGB').resize((512,480)),(x,0))
    d.text((12,490),f'第 {stage} 关 {name} · v040',font=font,fill='#bcc7ce');d.text((524,490),'v041 动态与远景',font=font,fill='#e4bb86')
    fn=f'comparison-stage-{stage}.jpg';c.save(Q/fn,quality=94);cards.append(c)
    sections.append(f'<section><h2>第 {stage} 关 · {name}</h2><img src="{fn}"><p><a href="capture-features-{stage}-off.png">v040 原尺寸</a> / <a href="capture-features-{stage}-on.png">v041 原尺寸</a></p></section>')
contact=Image.new('RGB',(1024,1100),'#10171b')
for i,c in enumerate(cards):contact.paste(c,(0,i*550))
contact.save(Q/'jungle-snow-comparison.jpg',quality=94)
video=Q/'environment-comparison-v041.mp4';assert video.is_file()
cap=cv2.VideoCapture(str(video));video_meta=dict(width=int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),height=int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),frames=int(cap.get(cv2.CAP_PROP_FRAME_COUNT)),fps=cap.get(cv2.CAP_PROP_FPS))
assert video_meta['width']==1920 and video_meta['height']==1080 and video_meta['frames']==720 and abs(video_meta['fps']-30)<.001
film=Image.new('RGB',(1440,810),'#10171b')
for i,t in enumerate([1,5,9,13,19,23]):
    cap.set(cv2.CAP_PROP_POS_MSEC,t*1000);ok,frame=cap.read();assert ok
    frame=Image.fromarray(cv2.cvtColor(frame,cv2.COLOR_BGR2RGB));frame.save(Q/f'video-sample-{t:02}.jpg',quality=94)
    film.paste(frame.resize((480,270)),(i%3*480,i//3*270))
cap.release();film=film.crop((0,0,1440,540));film.save(Q/'video-filmstrip.jpg',quality=93)
ffmpeg=Path('C:/Users/Administrator/AppData/Local/hermes/hermes-agent/venv/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe')
decode=subprocess.run([str(ffmpeg),'-v','error','-i',str(video),'-f','null','-'],capture_output=True,text=True)
(Q/'video-decode.txt').write_text(decode.stderr,encoding='utf-8');assert decode.returncode==0
video_meta.update(duration=video_meta['frames']/video_meta['fps'],bytes=video.stat().st_size,sha256=hashlib.sha256(video.read_bytes()).hexdigest(),decoded=True)
(Q/'video.json').write_text(json.dumps(video_meta,indent=2),encoding='utf-8')
(Q/'review.html').write_text('<!doctype html><meta charset="utf-8"><title>水流树冠与远景 v041</title><style>body{background:#11191f;color:#ddd;font:17px sans-serif;max-width:1150px;margin:30px auto}img,video{width:100%}a{color:#e9be85}section{margin:35px 0}</style><h1>水流、树冠与第一／五关远景</h1><p>左侧 v040，右侧 v041。实际游戏输入回放节选，共 24 秒，无配音；原版布局、动作和机关时序保持不变。环境动态和远景可分别关闭。</p><video src="environment-comparison-v041.mp4" controls preload="metadata"></video><p><a href="HANDOFF.md">交接、完整原则与生图提示词位置</a></p>'+''.join(sections)+'<section><h2>瀑布动态</h2><img src="capture-features-3.png"><p>动态效果请看视频第三关片段。第七／八关已有状态贴图拼接和密集人群分片仍未修复；远景遮挡依赖颜色分析，其他未覆盖地段仍需试玩复核。</p></section>',encoding='utf-8')
candidates=[reports[n] for n in ['features','targets','focused','record']]
d=dict(passed=True,version='v041',nativeFrames=sum(x['nativeFrames'] for x in candidates),pairedCheckpoints=sum(x.get('pairedCheckpoints',0) for x in candidates),featureEveryFrameComparisons=reports['features']['nativeFrames'],nativeMismatch=sum(x['nativeMismatch'] for x in candidates),paintMutations=sum(x['paintMutations'] for x in candidates),glErrors=sum(x['glErrors'] for x in candidates),oldArtFilesUnchanged=art_count,newOriginals=originals,video=video_meta,sourceUIStartPassed=reports['ui']['passed'],packageUIStartPassed=reports['package-ui']['passed'],missingFarFallbackPassed=reports['fallback']['passed'],controlsMouseTested=True,userArtAccepted=False,fullCampaignClear=False,androidBuilt=False,physicalAndroidTested=False,visualReviewPending=True,knownVisualIssues=['Existing stage-7 and stage-8 state-texture joins are not repaired.','Native sprite capacity still slices dense crowds.','Far-scenery color-derived matting may need refinement in untested areas.'])
assert d['nativeFrames']==24513 and art_count==241
(Q/'delivery.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:d[k] for k in ['passed','nativeFrames','pairedCheckpoints','nativeMismatch','paintMutations','glErrors','oldArtFilesUnchanged']}))
