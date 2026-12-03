from pathlib import Path
import json,hashlib,cv2,subprocess
from PIL import Image,ImageDraw
R=Path(__file__).resolve().parents[1];Q=R/'verification-v042';P=R/'dist/ContraHD-PC-v042';pc=P/'resources/app/game/pc-app'
names=['features','targets','direction','record','ui','package-ui','fallback']
reports={n:json.loads((Q/(n+'-report.json')).read_text(encoding='utf-8')) for n in names}
assert all(r['passed'] for r in reports.values())
stamp=(R/'pc-app/waterfall-v042.js').stat().st_mtime
assert all((Q/(n+'-report.json')).stat().st_mtime>=stamp for n in names),'Check stale reports'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for n in ['waterfall-v042.js','game-waterfall-v042.js','preview-v042.html']:assert sha(pc/n)==sha(R/'pc-app'/n)
assert sha(pc/'index.html')==sha(R/'pc-app/preview-v042.html')
for n in ['campaign-whole-v020.js','atmosphere-v041.js','scene-materials-v040.js','unified-preview-v038.js','combat-shapes-v039.js','world.js','native-actors.js','practice-ready-v031.js']:
    assert sha(pc/n)==sha(R/'pc-app'/n)==sha(R/'dist/ContraHD-PC-v041/resources/app/game/pc-app'/n)
assert sha(P/'resources/app/game/playtest/jp-core.js')==sha(R/'dist/ContraHD-PC-v041/resources/app/game/playtest/jp-core.js')
old=R/'dist/ContraHD-PC-v041/resources/app/game/art';count=0
for p in old.rglob('*'):
    if p.is_file():assert sha(p)==sha(P/'resources/app/game/art'/p.relative_to(old));count+=1
oldgame=(R/'pc-app/game-atmosphere-v041.js').read_text(encoding='utf-8').replace('new LivingCampaignRenderer()','new FlowingWaterRenderer()').replace('function tick(){nes.frame();frame++;','function tick(){nes.frame();frame++;clock=frame/60;').replace('clock+=elapsed/1000;','')
assert oldgame==(R/'pc-app/game-waterfall-v042.js').read_text(encoding='utf-8')
video=Q/'waterfall-flow-v042.mp4';cap=cv2.VideoCapture(str(video));fps=cap.get(cv2.CAP_PROP_FPS);frames=int(cap.get(cv2.CAP_PROP_FRAME_COUNT));w=int(cap.get(cv2.CAP_PROP_FRAME_WIDTH));h=int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT));assert (frames,w,h)==(360,1920,1080) and fps==30
sheet=Image.new('RGB',(1440,580),'#111820');draw=ImageDraw.Draw(sheet)
for i,t in enumerate([.5,2.5,4.5,6.5,8.5,10.5]):
    cap.set(cv2.CAP_PROP_POS_MSEC,t*1000);ok,bgr=cap.read();assert ok
    im=Image.fromarray(cv2.cvtColor(bgr,cv2.COLOR_BGR2RGB)).resize((480,270));sheet.paste(im,((i%3)*480,(i//3)*290));draw.text(((i%3)*480+8,(i//3)*290+273),f'{t:.1f}s',fill='white')
cap.release();sheet.save(Q/'video-samples.jpg',quality=91)
ff=Path(r'C:\Users\Administrator\AppData\Local\hermes\hermes-agent\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe')
with (Q/'video-decode.txt').open('w') as log:subprocess.run([str(ff),'-v','error','-i',str(video),'-f','null','-'],stdout=log,stderr=log,check=True)
metrics=dict(frames=frames,width=w,height=h,fps=fps,duration=frames/fps,bytes=video.stat().st_size,sha256=sha(video),decoded=True,frozenNativeStateSeconds=8,actualInputReplaySeconds=4)
d=dict(passed=True,version='v042',nativeFrames=sum(reports[n].get('nativeFrames',0) for n in ['features','targets','record']),directionPreparationFrames=reports['direction']['nativeFrames'],pairedCheckpoints=sum(reports[n].get('pairedCheckpoints',0) for n in ['targets','record']),nativeMismatch=sum(reports[n].get('nativeMismatch',0) for n in ['features','targets','record']),paintMutations=sum(reports[n].get('paintMutations',0) for n in names),glErrors=sum(reports[n].get('glErrors',0) for n in names),oldArtFilesUnchanged=count,sourceUVDisplacement=0,waterDirectionBestNativeShiftY=reports['direction']['best']['nativeShiftY'],packageUIStartPassed=reports['package-ui']['passed'],missingFarFallbackPassed=reports['fallback']['passed'],video=metrics,visualReviewPending=True,userArtAccepted=False,androidBuilt=False,physicalAndroidTested=False,fullCampaignClear=False)
(Q/'delivery.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
(Q/'review.html').write_text('''<!doctype html><meta charset="utf-8"><title>v042 瀑布流动对照</title><style>body{background:#10171d;color:#dce4e9;font:18px sans-serif;max-width:1400px;margin:32px auto;padding:16px}video,img{max-width:100%;height:auto}a{color:#a8d9ed}p{line-height:1.6}</style><h1>v042 · 瀑布向下流，地形固定</h1><p>左侧 v041，右侧 v042。前 8 秒冻结原生状态，仅演示环境动画；后 4 秒为实际第三关输入回放。电脑版开发预览，无配音，不是全关通关或手机实录。</p><video controls loop src="waterfall-flow-v042.mp4"></video><p>撤掉旧水／树图像采样位移，改为世界坐标中的水丝、碎水与边界泡沫；保留原画受光，树体、岩壁和平台固定。程序二维水体，并非流体模拟或真实视频贴片。</p><img src="capture-waterfall-120.png"><p><a href="HANDOFF.md">完整交接与不可变原则</a> · <a href="delivery.json">测试结果</a></p><p>第七、八关旧状态拼接与原版精灵容量分片仍待修；本次不宣称全关美术验收或荣耀 WIN 真机通过。</p>''',encoding='utf-8')
print(json.dumps(d,ensure_ascii=False))
