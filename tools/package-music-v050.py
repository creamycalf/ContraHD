from pathlib import Path
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v050';P=R/'dist/ContraHD-PC-v050';old=R/'dist/ContraHD-PC-v049'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for name in ['source','fallback']:assert json.loads((Q/f'{name}-report.json').read_text(encoding='utf8'))['passed'],name
assert json.loads((Q/'audio-measurements.json').read_text(encoding='utf8'))['passed']
manifest=json.loads((R/'art/v050-music/manifest.json').read_text(encoding='utf8'));before=json.loads((R/'art/v049-music/manifest.json').read_text(encoding='utf8'))
assert len(manifest['tracks'])==8
for t,b in zip(manifest['tracks'],before['tracks']):
 assert sha(R/'art/v050-music'/t['file'])==t['sha256']
 assert set(t['stemsRMS'])=={'lead','harmony','bass','rhythm','drums'}
 for key in ['musicCodes','sourceEntryNativeFrame','sourceSHA256','loopStart','loopEnd','cycleFrames']:assert t[key]==b[key],(t['stage'],key)
assert (R/'pc-app/game-modern-v050.js').read_text(encoding='utf8').replace("version:'0.50.0'","version:'0.49.0'")==(R/'pc-app/game-modern-v049.js').read_text(encoding='utf8')
assert (R/'pc-app/flow-v050.js').read_text(encoding='utf8').replace('热血摇滚','交响摇滚')==(R/'pc-app/flow-v049.js').read_text(encoding='utf8')
assert not P.exists(),'Preserve an existing package'
shutil.copytree(old,P);pc=P/'resources/app/game/pc-app';names=['preview-v050.html','game-modern-v050.js','flow-v050.js','music-v050.js']
for name in names:shutil.copy2(R/'pc-app'/name,pc/name)
shutil.copy2(pc/'preview-v050.html',pc/'index.html');shutil.copytree(R/'art/v050-music',P/'resources/app/game/art/v050-music')
app=P/'resources/app';meta=json.loads((app/'package.json').read_text());meta['version']='0.50.0';(app/'package.json').write_text(json.dumps(meta,indent=2),encoding='utf8')
for name in ['交接说明.md','先读我.txt','修正版检查.json']:
 p=P/name
 if p.exists():p.rename(P/('上版v049'+name))
preserved=0
for f in (old/'resources/app').rglob('*'):
 if f.is_file() and f.relative_to(old/'resources/app').as_posix() not in ['package.json','game/pc-app/index.html']:
  assert sha(f)==sha(P/f.relative_to(old)),str(f);preserved+=1
data=dict(version='0.50.0',preservedAppFiles=preserved,coreROMPreloadMainUnchanged=True,gameOnlyVersionChanged=True,flowOnlyMenuLabelChanged=True,musicOnlyAssetRootChanged=True,sourceHashes={name:sha(pc/name) for name in names+['index.html']},music={t['file']:t['sha256'] for t in manifest['tracks']},fullCampaignClear=False,physicalAndroidTested=False)
(Q/'package.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
principles=(R/'verification-v049/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
handoff='''# v050 热血吉他摇滚重做

2026-11-28。用户明确否定v049交响摇滚的听感，要求摇滚热血版。v049只是技术通过，已经被用户否定，不能再标记为听感认可。本轮八关移除弦乐、铜管和合成铺底；改用采样过载主音吉他、低音量第二吉他、左右闷音节奏吉他、拨片贝斯和Power鼓组。贝斯根音驱动低八度五度/八度和弦，不猜写新的大小调主题。原曲主旋律与门控时序、实际APU音高（逐帧pitch bend）、音量包络、曲目代码、入关音乐偏移与循环长度保留。微小颤音不再逐次重新触发拨弦，避免原实现的断续感。菜单显示热血摇滚改编，也可选原版。Boss/死亡/清关/结尾仍保留原生音乐。

工具tools/render-music-v050.py使用tinysoundfont 0.3.7与GeneralUser GS 2.0.3采样乐器，来源https://github.com/mrbumpy409/GeneralUser-GS；作者S. Christian Collins。音源许可证原文在art/v050-music/GeneralUser-GS-LICENSE.txt，音源原件和Python依赖仅在build-cache/music-v050及music-python，未加入运行包或修改其他项目。只把预先渲染的Ogg及MP3试听、许可证和清单接入游戏；无需用户安装合成器。这不是新录的真人乐队，也不是在线音乐模型生成。原曲事件源仍为verification-v048/state-music-1..8.json。

八关音频峰值/有限数/解码、循环参数、暂停恢复、原版切换、曲目切换与音乐操作不写原生状态检查；资源404仍可开始且回到原生声音。音乐仍懒加载、两关缓存，不增加开局资源等待条件。源与包的UI实际点击、音频运行和独立EXE测试分别记录在source-report.json、package-report.json及executable-release。音频指标在audio-measurements.json。生成与技术检查不等于用户听感验收；本版等待用户试听。

保留v049及旧独立包、原音轨、素材、视频和存档。范围只限ports/contra-hd-jp电脑版，没有新安卓/真机验证，也没有新的八关完整通关。玩法、人物动作和地图本轮未修改。第三关完整落石击碎/完整Boss战与特定跳跃误死仍待进一步复现；第八关局部接缝和窄雪台等已知画面限制沿用v048，未声称本轮修好。

## 高清重制不可变原则（每份交接继续保留）'''+principles
(Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
(P/'先读我.txt').write_text('魂斗罗HD v050 · 热血吉他摇滚\n双击ContraHD.exe。八关主旋律改为吉他、贝斯、鼓为主的摇滚配器。菜单可选原版。保留99总生命、直接入关、高清结尾及此前性能优化。原存档生命不补满。\n旧版保留，本版听感待试听；未新增安卓/真机验证。\n',encoding='utf8')
(P/'修正版检查.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(package=str(P),preservedAppFiles=preserved),ensure_ascii=False),flush=True)
