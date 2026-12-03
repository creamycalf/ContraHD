from pathlib import Path
from PIL import Image
import json,hashlib,shutil,zipfile,cv2

R=Path(__file__).resolve().parents[1];V=R/'verification-v029'
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
checks=json.loads((V/'preview-check.json').read_text(encoding='utf-8'))
assert len(checks)==10 and all(c['unsafe']==0 and c['unchanged'] and c['reversible'] and c['webglError']==0 for c in checks)
for fault in ['normal','stage-one-missing','depth-fail']:
    report=json.loads((V/f'pc-{fault}/report.json').read_text(encoding='utf-8'));assert report['passed'],report
scroll=json.loads((V/'scroll-report.json').read_text(encoding='utf-8'))
assert scroll['presentationStateUnchanged'] and scroll['protectedPixelChanges']==0 and scroll['missingBackground']==0 and scroll['frames']==360 and scroll['webglError']==0
assert scroll['firstStageRouteCompleted'] and scroll['transitionPresentationUnchanged'] and scroll['inputFrames']==6035
assert len(scroll['segments'])==4 and all(s['samples']==90 for s in scroll['segments'])
assert scroll['segments'][0]['lastOrigin']>scroll['segments'][0]['firstOrigin']
video=R/'dist/v029-previews/stage-1-playtest.mp4'
cap=cv2.VideoCapture(str(video));media={'width':int(cap.get(3)),'height':int(cap.get(4)),'fps':cap.get(5),'frames':int(cap.get(7))};cap.release()
assert media=={'width':1280,'height':720,'fps':15.0,'frames':360},media
asset=R/'art/v028-stage-identity/stage-1-background.png'
entry=json.loads((asset.parent/'production-manifest.json').read_text(encoding='utf-8'))['stages'][0]
assert asset.read_bytes()==Path(entry['source']).read_bytes() and digest(asset)==entry['sha256']
with Image.open(asset) as im:assert im.size==(1536,1024)
package=R/'dist/ContraHD-PC-v029';game=package/'resources/app/game';old=R/'dist/ContraHD-PC-v027/resources/app/game'
for p in (R/'pc-app').iterdir():
    if p.is_file():assert p.read_bytes()==(game/'pc-app'/p.name).read_bytes(),p.name
cores={}
for name in ['playtest/jp-core.js','playtest/vendor/jsnes.js']:
    assert (R/name).read_bytes()==(game/name).read_bytes()==(old/name).read_bytes();cores[name]=digest(R/name)
assert asset.read_bytes()==(game/'art/v028-stage-identity/stage-1-background.png').read_bytes()
assert (package/'resources/app/private/local-game.nes').read_bytes()==(R/'dist/ContraHD-PC-v027/resources/app/private/local-game.nes').read_bytes()

D=R/'art/v029-first-stage';D.mkdir(exist_ok=True)
manifest={'stage':1,'asset':'../v028-stage-identity/stage-1-background.png','original':entry['source'],'sha256':digest(asset),'dimensions':[1536,1024],'originalBytesPreserved':True,'generatedThisTurn':False,'runtimeIntegrated':True,'viewportCrop':[0,0,1536,int(1024*.66)],'verticalCoverageNativePixels':232,'cropPurpose':'Exclude painted near shore and river; native foreground and water remain independently rendered.','parallaxRate':0.18,'fallback':'Existing HD materials and v026 background if first-level image is missing; start remains available.','checks':'verification-v029/delivery.json','fullStageArtAcceptance':False,'otherStagesNewArtIntegrated':False}
(D/'production-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
principles=(R/'AGENTS.md').read_text(encoding='utf-8').split('不可变原则：')[-1].split('\n\n')[0].strip()
summary='''
v029 交付核验：第一关新背景已接入独立电脑版，原件 1536×1024 逐字节保留，运行时仅取上部 66%。真实鼠标点击“开始战役”、99 总生命开局、推进、存读档与背景开关通过；第一关背景图片缺失、背景准备异常均可进入并继续高清游玩。十组同状态技术对照包含八关入口、第一关 BOSS 和雪松区域；完整原版状态不变，关闭后逐像素恢复，水面、来源明确的地形材料、活动机关实体与保留精灵保护区无改动。模拟核心文件与旧版逐字节一致。

24 秒横版无声预览含入口、桥梁、棕榈岩壁、关底四段，每段来自同一旧存档及原版输入回放，各 360 原生帧，合计捕获 360 帧 / 15fps；不是连续完整通关录像。录制启用环境动态，每个捕获帧检查完整原版状态且抽查全部原生像素位置的保护区域，差异为零。旧存档保留原生命数，试玩包新开局一次给予99总生命，不因录制另改生命。运行片段和关键静帧已目视检查。新方向仅第一关接入，其他关卡保持 v027。用户尚未认可画面，未做安卓真机或八关完整流程验收。PC包、视频与校验清单见 dist 和 verification-v029/delivery.json。

最终导出使用232原生像素纵向覆盖和66%取景，已修掉深坑中背景底行延伸的竖条。另将完整6035帧原始输入重放至第二关，过关后抽样渲染不改变原版状态；完整输入路由完成不等于逐帧美术验收。多Electron进程并行测试时曾有一例GPU进程退出（exit_code=34）导致HD准备失败，该失败记录保留在diagnostics-concurrent-gpu，最终异常场景在录制结束后单独重测。
'''
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name;t=p.read_text(encoding='utf-8')
    if 'v029 交付核验：' not in t:p.write_text(t+'\n'+summary,encoding='utf-8')
    shutil.copy2(p,game/name)
(D/'HANDOFF.md').write_text('# v029 第一关试玩交接\n\n'+summary+'\n不可变原则：'+principles+'\n',encoding='utf-8')
shutil.copytree(D,game/'art/v029-first-stage',dirs_exist_ok=True)
archive=R/'dist/ContraHD-PC-v029.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
    for p in package.rglob('*'):
        if p.is_file():z.write(p,p.relative_to(package.parent))
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
p=R/'launch-playtest.cmd';p.write_text(p.read_text().replace('ContraHD-PC-v027','ContraHD-PC-v029'))
artifacts=[{'path':str(p),'bytes':p.stat().st_size,'sha256':digest(p)} for p in [archive,video]]
result={'passed':True,'firstStageNewBackgroundIntegrated':True,'otherStagesNewBackgroundIntegrated':False,'physicalAndroidTested':False,'fullPlaythrough':False,'sameStateChecks':checks,'startupTests':['pc-normal','pc-stage-one-missing','pc-depth-fail'],'scroll':scroll,'video':media,'coreHashes':cores,'artifacts':artifacts}
(V/'delivery.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'passed':True,'video':media,'artifacts':artifacts},ensure_ascii=False,indent=2))
