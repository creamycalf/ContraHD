from pathlib import Path
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v049';P=R/'dist/ContraHD-PC-v049';old=R/'dist/ContraHD-PC-v048'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for name in ['source','fallback']:
 assert json.loads((Q/f'{name}-report.json').read_text(encoding='utf8'))['passed'],name
assert json.loads((Q/'audio-measurements.json').read_text(encoding='utf8'))['passed']
manifest=json.loads((R/'art/v049-music/manifest.json').read_text(encoding='utf8'))
before=json.loads((R/'art/v048-music/manifest.json').read_text(encoding='utf8'))
for t,b in zip(manifest['tracks'],before['tracks']):
 assert sha(R/'art/v049-music'/t['file'])==t['sha256']
 for key in ['musicCodes','sourceEntryNativeFrame','sourceSHA256','loopStart','loopEnd','cycleFrames']:
  assert t[key]==b[key],(t['stage'],key)
assert (R/'pc-app/game-modern-v049.js').read_text(encoding='utf8').replace("version:'0.49.0'","version:'0.48.0'")== (R/'pc-app/game-modern-v048.js').read_text(encoding='utf8')
assert (R/'pc-app/flow-v049.js').read_text(encoding='utf8').replace('交响摇滚','电子摇滚')==(R/'pc-app/flow-v048.js').read_text(encoding='utf8')
assert not P.exists(),'Preserve an existing package'
shutil.copytree(old,P);pc=P/'resources/app/game/pc-app'
names=['preview-v049.html','game-modern-v049.js','flow-v049.js','music-v049.js']
for name in names:shutil.copy2(R/'pc-app'/name,pc/name)
shutil.copy2(pc/'preview-v049.html',pc/'index.html')
shutil.copytree(R/'art/v049-music',P/'resources/app/game/art/v049-music')
app=P/'resources/app';meta=json.loads((app/'package.json').read_text(encoding='utf8'));meta['version']='0.49.0'
(app/'package.json').write_text(json.dumps(meta,indent=2),encoding='utf8')
for name in ['交接说明.md','先读我.txt','修正版检查.json']:
 p=P/name
 if p.exists():p.rename(P/('上版v048'+name))
preserved=0
for f in (old/'resources/app').rglob('*'):
 if f.is_file() and f.relative_to(old/'resources/app').as_posix() not in ['package.json','game/pc-app/index.html']:
  assert sha(f)==sha(P/f.relative_to(old)),str(f);preserved+=1
data=dict(version='0.49.0',preservedAppFiles=preserved,coreROMPreloadMainUnchanged=True,gameOnlyVersionChanged=True,flowOnlyMenuLabelChanged=True,musicOnlyAssetRootChanged=True,sourceHashes={name:sha(pc/name) for name in names+['index.html']},music={t['file']:t['sha256'] for t in manifest['tracks']},fullCampaignClear=False,physicalAndroidTested=False)
(Q/'package.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
principles=(R/'verification-v048/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
handoff='''# v049 原曲交响摇滚加强

2026-11-28。用户要求音乐再热血、大气一点。本轮只改八关可选音乐配器，保留原曲主旋律、音符与门控时序、低音事件、循环长度、曲目代码和入关偏移。强化双轨节奏吉他与低音、底鼓/军鼓、通鼓过门和镲片，加入八度/五度弦乐铺底与原旋律铜管重音；未猜写新的大小调和弦或另造主题。均为程序合成音色，不是真实乐团录音。试听在 art/v049-music/第一关-热血交响摇滚试听.mp3。

原始事件沿用 verification-v048/state-music-1..8.json；生成脚本 tools/render-music-v049.py，随机种子固定49000+关卡。完整输出哈希、事件源哈希、循环点、原生曲目代码和各声部能量见 art/v049-music/manifest.json。母带滤波/限幅后再处理循环边缘，避免前置渐变被滤波器延迟移走。八关仍懒加载、AudioBuffer缓存最多两关，音乐不阻塞开始；原版音效混合与整体音量控制沿用 v048。菜单可切原版，Boss/死亡/清关/结尾继续原生曲目。

测试：八关浏览器解码、立体声、峰值/有限数、循环参数、播放、暂停/恢复、原版切换、曲目代码切换与音乐操作不写原生状态；实际鼠标点击开始、99总生命与设置检查通过。音频资源404时自动回原声，仍可开局。audio-measurements.json记录独立解码指标；这不是主观听感验收。package-report.json检查打包页面及八关声音。原生 core、ROM、preload、main和旧资源逐字节保留；游戏脚本只有版本号变化，flow只有音乐菜单文字变化。保存位置沿用原版包，不清存档。

不新增安卓版或手机真机测试，没有重新宣称八关完整通关。用户尚未验收听感。已知游戏画面和路线边界沿用 v048：第三关完整落石击碎/完整Boss战与特定跳跃误死仍待进一步复现，第八关局部接缝和窄雪台问题仍可能存在。本轮没有声称修复这些问题。旧独立包、音轨、视频、素材和存档保留。

## 高清重制不可变原则（每份交接继续保留）'''+principles
(Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
(P/'先读我.txt').write_text('魂斗罗HD v049 · 热血交响摇滚版\n双击 ContraHD.exe。八关原曲加强鼓、贝斯、双轨吉他、弦乐与铜管，菜单背景音乐可切回原版。保留99总生命、直接入关、高清结尾和既有性能优化。旧存档保留原生命。音乐仅懒加载，不拦开始。\n本包为电脑版；未做新安卓版/真机测试。听感请以实际试听为准。\n',encoding='utf8')
(P/'修正版检查.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(package=str(P),preservedAppFiles=preserved),ensure_ascii=False),flush=True)
