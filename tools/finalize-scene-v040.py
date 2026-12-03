from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v040';P=R/'dist/ContraHD-PC-v040'
d=json.loads((Q/'delivery.json').read_text(encoding='utf-8'))
assert d['passed'] and d['packageUIStartPassed'] and d['sourceUIStartPassed']
assert d['nativeMismatch']==d['paintMutations']==d['glErrors']==0
assert d['nativeFrames']==55943 and d['artFilesUnchanged']==241
assert (Q/'eight-stage-materials.jpg').is_file()
assert d['visualReviewPending'] is False,'Mark reviewed captures only after viewing them'
routes=json.loads((Q/'routes-report.json').read_text(encoding='utf-8'))
d['nativeExplosionLightSamples']=sum(bool(x.get('depth',{}).get('relief',{}).get('flashCount')) for x in routes['cases'])
assert d['nativeExplosionLightSamples']>0
d['defaultLauncherUpdated']=True
(Q/'delivery.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
handoff=Q/'HANDOFF.md';text=handoff.read_text(encoding='utf-8')
if '## 最终结果' not in text:
    text+='\n\n## 最终结果\n\n'
    text+=f'八关入口 768 帧逐帧 RAM／OAM／VRAM 对照、八关既有输入路线 54,855 帧与十组真实状态 320 帧检查完成，合计 {d["nativeFrames"]:,} 帧。路线与重点状态对照检查点共 {d["pairedCheckpoints"]:,} 个，另有入口逐帧比较；原生差异、绘制修改和 WebGL 错误为 0。'
    text+=f'八关关闭新增光照均与 v039 实际渲染器逐像素一致，开／关后能完全恢复，保护像素变化为 0。既有 {d["artFilesUnchanged"]} 个美术文件与 v039 包字节相同；原生核心、动作与机关代码不变。'
    text+=f'真实路线抽帧中 {d["nativeExplosionLightSamples"]} 个画面存在原生爆炸反光。源页面与独立包都通过鼠标事件启动，开局 98 条备用生命。\n\n'
    text+='已查看八关入口、八关同帧画面对照、第一关 Boss 完整／破损／爆炸画面和第七关活动叉子截图。材质增强仍基于已有画稿；不是新生图、额外背景或新几何，不能宣称所有地图已经完成次世代美术验收。电脑包和默认启动入口更新至 v040，旧包、APK、视频和存档保留。无新版手机包，无荣耀 WIN 真机测试。\n'
    handoff.write_text(text,encoding='utf-8')
root=R/'HANDOFF.md';old=root.read_text(encoding='utf-8')
if '# v040 八关场景材质与立体受光' not in old:root.write_text(old+'\n\n'+text,encoding='utf-8')
shutil.copy2(handoff,P/'交接说明.md');shutil.copy2(Q/'delivery.json',P/'修正版检查.json')
launcher=R/'launch-playtest.cmd';s=launcher.read_text(encoding='utf-8')
if 'ContraHD-PC-v040' not in s:
    marker='if exist "dist\\ContraHD-PC-v039\\ContraHD.exe" ('
    assert marker in s
    s=s.replace(marker,'if exist "dist\\ContraHD-PC-v040\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v040\\ContraHD.exe"\n) else '+marker,1)
    launcher.write_text(s,encoding='utf-8')
print(json.dumps({'complete':True,'version':'v040','nativeFrames':d['nativeFrames'],'pairedCheckpoints':d['pairedCheckpoints'],'package':str(P)}))
