from pathlib import Path
import json,hashlib,cv2,subprocess
from PIL import Image,ImageDraw
R=Path(__file__).resolve().parents[1];Q=R/'verification-v043';P=R/'dist/ContraHD-PC-v043';pc=P/'resources/app/game/pc-app'
names=['features','targets','direction','record','ui','package-ui','fallback'];reports={n:json.loads((Q/(n+'-report.json')).read_text(encoding='utf-8')) for n in names}
assert all(r['passed'] for r in reports.values())
stamp=(R/'pc-app/campaign-atmosphere-v043.js').stat().st_mtime
assert all((Q/(n+'-report.json')).stat().st_mtime>=stamp for n in ['features','direction','record']),'Stale final-material validation'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for n in ['campaign-atmosphere-v043.js','game-atmosphere-v043.js','preview-v043.html']:assert sha(pc/n)==sha(R/'pc-app'/n)
assert sha(pc/'index.html')==sha(R/'pc-app/preview-v043.html')
oldpc=R/'dist/ContraHD-PC-v042/resources/app/game/pc-app'
oldPrograms=0
for p in oldpc.rglob('*'):
    if p.is_file() and p.name!='index.html':assert sha(p)==sha(pc/p.relative_to(oldpc));oldPrograms+=1
for n in ['waterfall-v042.js','campaign-whole-v020.js','atmosphere-v041.js','scene-materials-v040.js','unified-preview-v038.js','combat-shapes-v039.js','world.js','native-actors.js','practice-ready-v031.js']:
    assert sha(pc/n)==sha(R/'pc-app'/n)==sha(oldpc/n)
assert sha(P/'resources/app/game/playtest/jp-core.js')==sha(R/'dist/ContraHD-PC-v042/resources/app/game/playtest/jp-core.js')
old=R/'dist/ContraHD-PC-v042/resources/app/game/art';count=0
for p in old.rglob('*'):
    if p.is_file():assert sha(p)==sha(P/'resources/app/game/art'/p.relative_to(old));count+=1
expected=(R/'pc-app/game-waterfall-v042.js').read_text(encoding='utf-8').replace('new FlowingWaterRenderer()','new CinematicCampaignRenderer()').replace('new GentleEnvironmentParticles()','new CampaignWeatherParticles()')
assert expected==(R/'pc-app/game-atmosphere-v043.js').read_text(encoding='utf-8')
video=Q/'eight-stage-environments-v043.mp4';cap=cv2.VideoCapture(str(video));fps=cap.get(cv2.CAP_PROP_FPS);frames=int(cap.get(cv2.CAP_PROP_FRAME_COUNT));w=int(cap.get(cv2.CAP_PROP_FRAME_WIDTH));h=int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT));assert (frames,w,h)==(960,1920,1080) and fps==30
sheet=Image.new('RGB',(1920,580),'#111820');draw=ImageDraw.Draw(sheet)
for i,t in enumerate([2,6,10,14,18,22,26,30]):
    cap.set(cv2.CAP_PROP_POS_MSEC,t*1000);ok,bgr=cap.read();assert ok
    im=Image.fromarray(cv2.cvtColor(bgr,cv2.COLOR_BGR2RGB)).resize((480,270));sheet.paste(im,((i%4)*480,(i//4)*290));draw.text(((i%4)*480+8,(i//4)*290+273),f'Stage {i+1} / {t:.1f}s',fill='white')
cap.release();sheet.save(Q/'video-samples.jpg',quality=93)
comparison=Image.new('RGB',(2048,1920),'#10171d')
for i in range(8):
    for j,state in enumerate(['off','on']):
        im=Image.open(Q/f'capture-features-{i+1}-{state}.png').convert('RGB').resize((512,480));comparison.paste(im,((i%2)*1024+j*512,(i//2)*480))
comparison.save(Q/'eight-stage-comparisons.jpg',quality=93)
ff=Path(r'C:\Users\Administrator\AppData\Local\hermes\hermes-agent\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe')
with (Q/'video-decode.txt').open('w') as log:subprocess.run([str(ff),'-v','error','-i',str(video),'-f','null','-'],stdout=log,stderr=log,check=True)
metrics=dict(frames=frames,width=w,height=h,fps=fps,duration=frames/fps,bytes=video.stat().st_size,sha256=sha(video),decoded=True,kind='Eight 4-second actual-input gameplay excerpts, paired native states; no narration')
d=dict(passed=True,version='v043',nativeFrames=sum(reports[n].get('nativeFrames',0) for n in ['features','targets','record']),eventPreparationFrames=reports['direction']['nativeFrames'],pairedCheckpoints=sum(reports[n].get('pairedCheckpoints',0) for n in ['targets','record']),nativeMismatch=sum(reports[n].get('nativeMismatch',0) for n in names),paintMutations=sum(reports[n].get('paintMutations',0) for n in names),glErrors=sum(reports[n].get('glErrors',0) for n in names),oldArtFilesUnchanged=count,oldProgramFilesUnchanged=oldPrograms,sourceUVDisplacement=0,events=reports['direction']['events'],nativeFireFirstFrame=reports['direction']['fireFirstFrame'],packageUIStartPassed=reports['package-ui']['passed'],missingFarFallbackPassed=reports['fallback']['passed'],video=metrics,visualReviewPending=True,userArtAccepted=False,androidBuilt=False,physicalAndroidTested=False,fullCampaignClear=False)
d['validationScope']={'finalMaterialFix':'Bound ledge highlights to source albedo, exclude foliage from added contact lighting, and soften the alpha-only contact-shadow falloff. No core/control/timing, RGB water/particle masks, particle trajectories or native-pose change.','afterFinalMaterialFix':['eight-stage feature / shader compile / pixel restoration / native-state audit','theme event scan and final-material event screenshots','eight-stage actual-input recording / native-state checkpoints / render read-only audit','source-package byte comparison and full video decode'],'retainedEarlierSameRuntimeChecks':['long eight-stage input replay','source/package UI clicks, pause and missing-far fallback'],'reportTimes':{n:(Q/(n+'-report.json')).stat().st_mtime for n in names}}
(Q/'delivery.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
gallery=''.join(f'<h2>第 {i} 关</h2><img loading="lazy" src="capture-features-{i}-on.png">' for i in range(1,9))
(Q/'review.html').write_text('''<!doctype html><meta charset="utf-8"><title>v043 八关环境与立体场景</title><style>body{background:#10171d;color:#dce4e9;font:18px sans-serif;max-width:1500px;margin:32px auto;padding:16px}video,img{max-width:100%;height:auto}a{color:#a8d9ed}p{line-height:1.6}</style><h1>v043 · 八关分场景动态与地图纵深</h1><p>左 v042，右 v043。八关各 4 秒实际输入回放，电脑开发预览，无旁白，分关节选；非八关连续通关或手机实录。</p><video controls loop src="eight-stage-environments-v043.mp4"></video><p>丛林落叶与河流、瀑布喷雾、雪原分层雪花与流星、基地与机库背景电弧、原生火焰反光和火星、异形孢子与冷色放电。流星与闪电轨迹连续，非点列。</p><p>地图增加平台接触阴影、台沿受光、岩壁／金属侧面冷暖层次与暗部空气透视；没有移动源图坐标或原版地形，没有重新生成八关画稿，也不是完整三维重建。具体 2.5D 观感仍待用户判断。</p><img src="eight-stage-comparisons.jpg"><p><a href="HANDOFF.md">完整交接与不可变原则</a> · <a href="delivery.json">测试结果</a></p><p>第七／八关旧状态拼接和原版精灵容量分片仍待修，无新安卓／手机真机验证。</p>'''+gallery,encoding='utf-8')
print(json.dumps(dict(passed=True,version=d['version'],nativeFrames=d['nativeFrames'],pairedCheckpoints=d['pairedCheckpoints'],oldArtFilesUnchanged=count,video=metrics,visualReviewPending=True)))
