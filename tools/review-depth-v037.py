from pathlib import Path
import json,hashlib,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];O=R/'verification-v037';A=R/'art/v037-depth'
cases=[180,540,1100,2600,2800,3000,4000,4500,5100]
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',32)
for frame in [180,2800]:
    im=Image.new('RGB',(2048,1040),'#0a1318');d=ImageDraw.Draw(im)
    im.paste(Image.open(O/f'capture-scene-{frame}-before.png'),(0,80));im.paste(Image.open(O/f'capture-scene-{frame}-after.png'),(1024,80))
    d.text((28,22),'当前 v036',font=font,fill='#d4dedb');d.text((1052,22),'第一关 2.5D 材质与纵深预览',font=font,fill='#e1b47d')
    im.save(O/f'comparison-{frame}.jpg',quality=94)
if '--images-only' in sys.argv:
    print('Same-state comparison images exported');raise SystemExit
shots=json.loads((O/'shots-report.json').read_text());record=json.loads((O/'record-report.json').read_text());features=json.loads((O/'features-report.json').read_text());ui=json.loads((O/'ui-report.json').read_text());fallback=json.loads((O/'fallback-report.json').read_text())
assert all(x['passed'] for x in [shots,record,features,ui,fallback])
sys.path.insert(0,str(R/'build-cache/video-python'));import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe();movie=O/'stage1-depth-comparison.mp4';reader=imageio_ffmpeg.read_frames(str(movie),pix_fmt='rgb24');meta=next(reader);reader.close();assert meta['size']==(1920,1080) and meta['fps']==30 and abs(meta['duration']-20)<.1
decode=subprocess.run([FF,'-v','error','-i',str(movie),'-f','null','-'],capture_output=True);assert decode.returncode==0 and not decode.stderr.strip()
rows=[]
for f in [A/'stage-1-materials.png',A/'stage-1-rear-planes.png',R/'pc-app/depth-preview-v037.js',R/'pc-app/game-depth-v037.js',R/'pc-app/preview-v037.html',movie]:rows.append({'path':str(f),'bytes':f.stat().st_size,'sha256':hashlib.file_digest(f.open('rb'),'sha256').hexdigest()})
report={'passed':True,'scope':'first-stage optional PC preview only','sourceBuild':'v036','artGenerator':'built-in imagegen, two images, 1254x1254 each','stagesUnchanged':list(range(2,9)),'nativePairedFrames':features['nativePairedFrames'],'firstStageRouteCompleted':features['firstStageRouteCompleted'],'nativeMismatch':features['nativeMismatch'],'paintMutations':features['paintMutations']+shots['nativeMutations']+record['nativeMutations'],'protectedPixelChanges':shots['protectedPixelChanges']+record['protectedPixelChanges'],'glErrors':features['glErrors']+shots['glErrors']+record['glErrors'],'baselinePixelChanges':features['baselinePixelChanges'],'uiStartPassed':ui['passed'],'optionalAssetFallbackPassed':fallback['passed'],'video':{'resolution':[1920,1080],'fps':30,'duration':meta['duration'],'silent':True,'editRangesNativeFrames':[[0,600],[2600,3200]],'fullPlaythroughVideo':False},'physicalAndroidTested':False,'fullCampaignClear':False,'userArtAccepted':False,'files':rows}
(O/'delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
html='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>第一关 2.5D 观感预览</title><style>
*{box-sizing:border-box}body{margin:0;background:#0b1318;color:#dce5df;font:17px/1.7 "Microsoft YaHei",sans-serif}main{max-width:1400px;margin:auto;padding:28px}h1{font-size:32px;color:#e6bf8f;margin-bottom:8px}p{color:#aabebc}a{color:#e6bf8f}button{background:#243c40;color:#e5e6df;border:1px solid #4b6669;border-radius:8px;padding:8px 18px;font:inherit;cursor:pointer}nav{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0}.selected{background:#815738}video{display:block;width:100%;background:#000;margin:18px 0 36px}.compare{position:relative;width:min(100%,1024px);aspect-ratio:1024/960;overflow:hidden;border:1px solid #55716c}.compare>img,.new{position:absolute;inset:0;width:100%;height:100%}.new{clip-path:inset(0 0 0 50%)}.new img{width:100%;height:100%;display:block}.line{position:absolute;left:50%;top:0;bottom:0;border-left:2px solid #edc58e;pointer-events:none}.labels{display:flex;justify-content:space-between;width:min(100%,1024px)}input{display:block;width:min(100%,1024px);margin:14px 0}details{background:#132329;padding:15px;margin-top:26px;border-radius:8px}small{color:#92a8a9}</style><main>
<h1>第一关 · 2.5D 材质与纵深预览</h1><p>岩壁与植被重新表现体积，远山和丛林使用同色调、同光向的独立后景。后景以原相机 22% 的速度卷动，人物和可落脚区域保持原版坐标。</p>
<p><a href="../launch-depth-preview-v037.cmd">启动独立电脑预览</a>　·　<a href="stage1-depth-comparison.mp4">下载左右同步视频</a></p>
<video controls muted preload="metadata" src="stage1-depth-comparison.mp4"></video>
<h2>同一帧对照</h2><p>拖动滑杆，比较同一原版输入和同一帧；左边为当前 v036，右边为新预览。</p><nav id="nav"></nav>
<div class="labels"><b>当前 v036</b><b>2.5D 观感预览</b></div><div class="compare"><img id="before"><div class="new" id="new"><img id="after"></div><div class="line" id="line"></div></div><input id="slide" type="range" min="0" max="100" value="50">
<details><summary>范围、制作记录与检查</summary><p>本轮仅第一关，其他七关维持 v036。新画稿及远景使用 imagegen 生成，各 1254×1254，并非 4K 或全 3D 关卡。前景没有局部 UV 拉扯；原版落脚边界、人物、机关与危险点的保护区域保持原画面。新资源失败时使用原高清地图，保留开始入口。</p><p>20 秒无声视频是两段 PC 实录回放的剪辑，不是手机录屏或完整通关视频。已完成第一关原输入路线与原生核心配对检查，不能推定全关美术验收或安卓真机通过。</p>
<p><a href="delivery.json">交付检查</a> · <a href="HANDOFF.md">交接与不可变原则</a> · <a href="../art/v037-depth/production.json">材质原件与提示词记录</a> · <a href="../art/v037-depth/background-production.json">后景原件与提示词记录</a></p></details>
<script>const scenes=[[180,'河岸与岩壁'],[540,'平台与水面'],[1100,'断桥区域'],[2600,'进入丛林'],[2800,'丛林高低平台'],[3000,'林间纵深'],[4000,'后段树林'],[4500,'固定炮台与关底'],[5100,'关底状态']];const nav=document.getElementById('nav');function pick(f,button){document.getElementById('before').src='capture-scene-'+f+'-before.png';document.getElementById('after').src='capture-scene-'+f+'-after.png';nav.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b===button));}scenes.forEach(([f,label])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>pick(f,b);nav.append(b)});pick(180,nav.firstChild);document.getElementById('slide').oninput=e=>{document.getElementById('new').style.clipPath='inset(0 0 0 '+e.target.value+'%)';document.getElementById('line').style.left=e.target.value+'%'};</script></main></html>'''
(O/'review.html').write_text(html,encoding='utf-8');print(json.dumps({k:v for k,v in report.items() if k!='files'},ensure_ascii=True))
