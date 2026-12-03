from pathlib import Path
import json,hashlib,subprocess,sys,html,shutil
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];Q=R/'verification-v038'
sys.path.insert(0,str(R/'build-cache/video-python'));import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
reports={n:json.loads((Q/f'{n}-report.json').read_text(encoding='utf-8')) for n in ['features','record','blast','ui','package-ui','fallback']}
assert all(v['passed'] for v in reports.values())
movie=Q/'stage1-depth-comparison.mp4';reader=imageio_ffmpeg.read_frames(str(movie));meta=next(reader);reader.close()
assert meta['size']==(1920,1080) and meta['fps']==30 and abs(meta['duration']-20)<.06,meta
decoded=subprocess.run([FF,'-v','error','-i',str(movie),'-f','null','-'],capture_output=True,text=True,encoding='utf-8',errors='replace');assert decoded.returncode==0 and not decoded.stderr.strip(),decoded.stderr
rows=[];font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',28)
for f,title in [(180,'河岸与平台'),(1100,'桥梁与滚动'),(2800,'丛林连续场景'),(4500,'Boss 与场景材质'),(4884,'Boss 中弹与连爆'),(4980,'爆炸方孔与裁切修整')]:
    before=Q/f'capture-record-{f}-before.png';after=Q/f'capture-record-{f}-after.png'
    assert before.is_file() and after.is_file(),f
    im=Image.new('RGB',(2048,1024),'#0b1317');draw=ImageDraw.Draw(im)
    im.paste(Image.open(before).convert('RGB'),(0,64));im.paste(Image.open(after).convert('RGB'),(1024,64))
    draw.text((22,14),'修改前 v037 · '+title,font=font,fill='#d2d8d0');draw.text((1046,14),'修改后 v038 · 同一原版帧',font=font,fill='#e7bf84')
    p=Q/f'comparison-{f}.jpg';im.save(p,quality=93);rows.append(dict(f=f,title=title,file=p.name,before=before.name,after=after.name))
poster=Q/'video-poster.jpg';subprocess.run([FF,'-y','-v','error','-ss','15','-i',str(movie),'-frames:v','1','-q:v','2',str(poster)],check=True)
root=R/'dist/ContraHD-PC-v038/resources/app/game'
for name in ['unified-preview-v038.js','combat-soft-v038.js','game-unified-v038.js','campaign-whole-v020.js']:
    assert (root/'pc-app'/name).read_bytes()==(R/'pc-app'/name).read_bytes(),name
assert (root/'pc-app/index.html').read_bytes()==(R/'pc-app/preview-v038.html').read_bytes()
for row in json.loads((R/'art/v038-unified/originals.json').read_text(encoding='utf-8')):
    assert hashlib.sha256(Path(row['original']).read_bytes()).hexdigest()==row['sha256']==hashlib.sha256(Path(row['copy']).read_bytes()).hexdigest()
for p in ['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/world.js','pc-app/game.js','pc-app/campaign-actors-v011.js']:
    assert (root/p).read_bytes()==(R/p).read_bytes(),p
cards=''
for row in rows:
    cards+=f'''<section><h2>{html.escape(row['title'])}</h2><div class="pair"><img src="{row['before']}" alt="修改前"><div class="front"><img src="{row['after']}" alt="修改后"></div><label>修改前 <input type="range" min="0" max="100" value="50" oninput="this.closest('.pair').querySelector('.front').style.clipPath='inset(0 '+(100-this.value)+'% 0 0)'"> 修改后</label></div><a href="{row['file']}">展开同帧并排对照</a></section>'''
page=f'''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>第一关场景与爆炸修整 v038</title><style>body{{background:#0b1317;color:#dce4dc;max-width:1180px;margin:32px auto;padding:0 24px;font:17px/1.7 system-ui}}h1{{color:#e7bf84}}h2{{font-size:24px}}a{{color:#dabb8c}}video{{width:100%;background:#000}}section{{margin:44px 0}}.pair{{position:relative;width:min(100%,760px);aspect-ratio:1024/960;background:#000;overflow:hidden}}.pair>img,.front,.front img{{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}}.front{{clip-path:inset(0 50% 0 0)}}label{{position:absolute;bottom:8px;left:12px;right:12px;background:#071116d9;padding:8px;display:flex;gap:16px;align-items:center}}input{{flex:1}}</style><h1>第一关 · 连续场景、Boss 与爆炸修整</h1><p>取消叠图式后景，场景与 Boss 改用配套画稿；修整爆炸的方孔和场景内部的直线裁切。下方均是同一真实存档、同一输入、同一帧的 PC 运行对照。</p><p><a href="../launch-playtest.cmd">启动当前 v038 电脑版</a> · <a href="HANDOFF.md">交接与全部游戏原则</a> · <a href="../art/v038-unified/production.json">画稿制作记录</a></p><video controls preload="metadata" poster="video-poster.jpg" src="stage1-depth-comparison.mp4"></video><p>20 秒无声剪辑节选，左 v037 / 右 v038，包含平台、Boss 战斗和连爆；不是手机录屏或八关完整通关。拖动下方滑杆查看具体差别。</p>{cards}<p>第一关完整既有输入路线已推进至第二关；6,803 帧原生配对检查无状态差异。实际电脑版资源启动、99 命入口及素材缺失回退另有检查。本轮效果仍需用户试看；未做新版安卓或荣耀 WIN 真机验证，不代表全关美术验收。</p>'''
(Q/'review.html').write_text(page,encoding='utf-8')
result=dict(passed=True,build='v038',video=dict(file=str(movie),duration=meta['duration'],resolution=list(meta['size']),fps=meta['fps'],frames=reports['record']['outputFrames'],silent=True,decode_errors=decoded.stderr,sha256=hashlib.sha256(movie.read_bytes()).hexdigest()),nativePairedFrames=reports['features']['nativePairedFrames'],nativeMismatch=reports['features']['nativeMismatch'],paintMutations=reports['record']['nativeMutations'],glErrors=reports['record']['glErrors'],baselinePixelChanges=reports['features']['baselinePixelChanges'],firstStageRouteCompleted=reports['record']['firstStageRouteCompleted'],effectRaster=reports['blast']['effectRaster'],uiStartPassed=reports['ui']['passed'],packageUIStartPassed=reports['package-ui']['passed'],optionalAssetFallback=reports['fallback']['fallback'],package=str(R/'dist/ContraHD-PC-v038'),launcher=str(R/'launch-playtest.cmd'),cases=rows,fullCampaignClear=False,physicalAndroidTested=False,userArtAccepted=False)
(Q/'delivery.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in result.items() if k not in ['cases','video','optionalAssetFallback']},ensure_ascii=True),flush=True)
