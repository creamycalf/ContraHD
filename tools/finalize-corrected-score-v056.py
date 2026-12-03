from pathlib import Path
import hashlib,json,time,zipfile
R=Path(__file__).resolve().parents[1];Q=R/'verification-v056';P=R/'dist/ContraHD-PC-v056'
pitch=json.loads((Q/'audio-pitch-check.json').read_text());runtime=json.loads((Q/'package-report.json').read_text());assert pitch['passed'] and runtime['passed']
pack=json.loads((Q/'package.json').read_text());pc=P/'resources/app/game/pc-app'
for name,digest in pack['sourceHashes'].items():assert hashlib.sha256((pc/name).read_bytes()).hexdigest()==digest
assert (pc/'game-modern-v056.js').read_text(encoding='utf8').replace("version:'0.56.0'","version:'0.55.0'")==(R/'pc-app/game-modern-v055.js').read_text(encoding='utf8')
manifest=json.loads((R/'art/v056-music/manifest.json').read_text(encoding='utf8'))
for tr in manifest['tracks']:assert hashlib.sha256((P/'resources/app/game/art/v056-music'/tr['file']).read_bytes()).hexdigest()==tr['sha256']
principles=(R/'verification-v050/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
handoff='''# v056 第二至八关旋律/伴奏修订

2026-11-28。用户明确反馈v055“除了第一关外，剩下都跑调了”。第一关音轨逐字节保留，不能将其余七关视作听感已通过。本轮重做第二至八关，并导出实际原版APU/修订版同段对照，等待用户听感判断，不以技术检查代替验收。

根因核对：v055固定把第二个原生方波声部设为低音量和声，比第一声部低约10.6dB，而原曲事件的声部音量能量比例约为第二声部高0.3～2.4dB；此外半小节最常见贝斯音被猜作和弦根音，再加入五度，与某些原生旋律存在冲突风险。以前仅验证门控覆盖，不能证明音高、声部角色和配和弦正确。本轮按原生两个方波声部能量比例安排双主音，取消永久弱化第二声部；节奏吉他改为实际原生贝斯的同音/八度加厚，不猜和弦或新增五度。保留v054录音吉他/音箱/贝斯/架子鼓音色方向。第二至八关撤掉固定148毫秒主音回声、缩短音符释放以改善快速乐句辨识。

54份吉他录音按各自基音校准，最大校正约17.75音分，不改原曲NTSC周期对应的音高。验证真实干声/音箱处理后音频的持续音基频，中位误差约3～5音分；测量有窗口与采样误差，不声称每个瞬态都精确无误。保留原生旋律门控、曲目代码、入关偏移、速度和循环长度；主音音符、低音与原版原始事件相连，不靠主观移调整段修补。

原版对照来自同一日本版ROM的原生APU离线音乐夹具，未使用YouTube参考录音。最初从已落地缓存开始的冻结夹具会残留出生音效，干扰一个声部；对照改为从新建原生核心按原转录的输入和帧数启动，再隔离背景音乐。核对第60～179采集帧的有效原生音高与原转录逐项一致，七关全部通过；这是离线生成夹具，不修改游戏启动、RAM或缓存。对照曲每关先原版8秒再修订版8秒，按2→8关排列，仅试听拷贝加淡出并匹配能量，实际游戏Ogg不使用试听收尾淡出。

证据：verification-v056/pitch-audit.json、sample-tuning.json、audio-pitch-check.json、original-reference/report.json与stage-*/dry/声部WAV；同段对照在art/v056-listening/listening.json。七关音频解码、主音门控、原生声部比例、持续音实际基音、无削波/非有限值和循环边缘检查通过，第一关哈希不变。新包实际鼠标开始、八关音频加载、切原版/新版、暂停恢复、特殊曲目退出、只读核心和缓存上限检查见package-report.json。壳层、设置IPC/preload及ROM与v055逐字节相同，持久选择及404回退沿用v055既有验证，本轮未重做新EXE完整诊断或手机测试。

电脑版v056保留菜单原版/新版切换与选择保存；Boss/死亡/清关/结尾仍用原曲。保留所有旧包、试听、音乐、素材、视频与存档，不覆盖v055。游戏脚本只改版本号，地图/动作/玩法本轮未动；没有新增安卓真机验证、八关完整连续通关或七关用户听感验收。音源/模型/IR来源及限制沿用v055交接，许可证随音乐资源保留。默认启动转向v056；已知第三关完整Boss/落石与特定跳跃、第八关接缝等既有问题不因本轮音乐修订而宣称修复。

## 高清重制不可变原则（每份交接继续保留）'''+principles
(Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
(P/'先读我.txt').write_text('魂斗罗HD v056\n第一关音乐保留，第二至八关恢复原版双旋律声部比例、撤掉猜配和弦并校准吉他音高。菜单→背景音乐可切原版/新版摇滚并保存选择。Boss/清关/结尾仍原曲。新音轨听感待测试，旧包/存档保留。\n',encoding='utf8')
(P/'修正版检查.json').write_text(json.dumps(dict(version='0.56.0',passed=True,pitch=pitch,runtime=runtime,package=pack),ensure_ascii=False,indent=2),encoding='utf8')
agents=R/'AGENTS.md';before=agents.read_text(encoding='utf8')
note='2026-11-28 v056：用户否定v055第2至8关听感，第一关音轨逐字节保留。恢复原生双声部比例（旧版把第二声部固定压低约10.6dB）、撤掉猜配和弦/五度，改为原生贝斯同音/八度节奏；54份吉他录音校准、原版APU同段对照、持续音基频与门控检查通过，新包八关音频/切换/暂停/只读检查通过，用户听感仍待判断。菜单原版/新版与持久选择沿用v055；Boss/清关/结尾仍原曲。完整原则、99命唯一例外及真实验证边界见verification-v056/HANDOFF.md。旧包/音轨/视频/存档保留，无新安卓/全通。\n\n'
if '2026-11-28 v056：' not in before:agents.write_text(note+before,encoding='utf8')
root=R/'HANDOFF.md';before=root.read_text(encoding='utf8')
if '# v056 第二至八关旋律/伴奏修订' not in before:root.write_text(before+'\n\n---\n\n'+handoff,encoding='utf8')
launcher=R/'launch-playtest.cmd';text=launcher.read_text(encoding='utf8')
if 'ContraHD-PC-v056' not in text:text=text.replace('if exist "dist\\ContraHD-PC-v055','if exist "dist\\ContraHD-PC-v056\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v056\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v055',1)
launcher.write_text(text,encoding='utf8');(R/'launch-modern-v056.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v056\\ContraHD.exe"\n',encoding='utf8')
dest=R/'dist/ContraHD-PC-v056-99Lives-Test.zip';assert not dest.exists();files=sorted(p for p in P.rglob('*') if p.is_file());last=time.monotonic()
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for i,p in enumerate(files):
  z.write(p,p.relative_to(P.parent).as_posix())
  if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)}',flush=True);last=time.monotonic()
with zipfile.ZipFile(dest) as z:assert z.testzip() is None;assert set(z.namelist())=={p.relative_to(P.parent).as_posix() for p in files}
with dest.open('rb') as stream:digest=hashlib.file_digest(stream,'sha256').hexdigest()
release=dict(path=str(dest),bytes=dest.stat().st_size,sha256=digest,files=len(files),crcPassed=True,fileListMatches=True)
(Q/'release.json').write_text(json.dumps(release,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(release,ensure_ascii=False),flush=True)
