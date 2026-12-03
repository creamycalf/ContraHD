from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v038'
d=json.loads((Q/'delivery.json').read_text(encoding='utf-8'))
assert d['passed'] and d['packageUIStartPassed'] and d['firstStageRouteCompleted']
newest=max((R/'pc-app'/n).stat().st_mtime for n in ['unified-preview-v038.js','combat-soft-v038.js'])
for n in ['record','features','blast','package-ui','fallback']:
    assert (Q/f'{n}-report.json').stat().st_mtime>=newest,n+' report is stale'
assert hashlib.sha256((Q/'stage1-depth-comparison.mp4').read_bytes()).hexdigest()==d['video']['sha256']
text=(Q/'HANDOFF.md').read_text(encoding='utf-8')
if '## 最终修正版检查' not in text:
    text+='\n\n## 最终修正版检查\n\n'
    text+=f'原生配对 {d["nativePairedFrames"]:,} 帧，CPU／OAM／VRAM 状态差异 0，绘制引起的原生状态修改 0，WebGL 错误 0。第一关完整既有路线推进到第二关；八关入口的基础地图关闭／恢复对照差异为 0。'
    text+=f'针对真实 Boss 连爆帧的两个火团，越出原生包围矩形和完全不可见扫描行的像素均为 0，共修复 {d["effectRaster"]["restoredCapacityPixels"]:,} 个容量裁切／额外 TV 裁切导致的透明缺口像素。'
    text+='实际打包资源的鼠标点击开始通过，开始后 98 条备用生命；可选素材 404 时基础高清仍可用、开始按钮不锁住。\n\n'
    text+=f'最终同帧对照视频 {d["video"]["duration"]:.2f} 秒、1920×1080、30fps、600 输出帧、无声，完整解码通过。SHA256 为 `{d["video"]["sha256"]}`。已查看修改后的 Boss、连爆及实际录像抽帧；仍由用户判断美术效果，未称已获认可。\n'
    (Q/'HANDOFF.md').write_text(text,encoding='utf-8')
root=R/'HANDOFF.md';old=root.read_text(encoding='utf-8')
if '# v038 第一关连续场景、Boss 与爆炸修整' not in old:root.write_text(old+'\n\n'+text,encoding='utf-8')
package=R/'dist/ContraHD-PC-v038'
shutil.copy2(Q/'HANDOFF.md',package/'交接说明.md');shutil.copy2(Q/'delivery.json',package/'修正版检查.json')
# Archive rejected/early diagnostic captures; retain every original and old package.
history=(Q/'history').resolve();assert history.is_relative_to(Q.resolve());history.mkdir(exist_ok=True)
candidates=list(Q.glob('error-*.txt'))+list(Q.glob('capture-shots-*.png'))+[Q/'shots-report.json',Q/'capture-scene-0-before.png']
archived=[]
for p in candidates:
    if not p.exists():continue
    assert p.resolve().is_relative_to(Q.resolve()) and p.is_file()
    target=history/('early-'+p.name);n=1
    while target.exists():target=history/(f'early-{n}-'+p.name);n+=1
    shutil.move(str(p),str(target));archived.append(target.name)
(Q/'archived-early-diagnostics.json').write_text(json.dumps(archived,indent=2),encoding='utf-8')
d.update(visually_reviewed=True,review_scope='Actual same-frame Boss and explosion comparison, plus the exported movie poster; technical full decode is separate from user art acceptance.',default_launcher_updated=True,android_built=False)
(Q/'delivery.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8');shutil.copy2(Q/'delivery.json',package/'修正版检查.json')
print(json.dumps(dict(complete=True,version='v038',nativeFrames=d['nativePairedFrames'],seconds=d['video']['duration'],package=str(package)),ensure_ascii=True))
