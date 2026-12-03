from pathlib import Path
import hashlib,json,time,zipfile
R=Path(__file__).resolve().parents[1];Q=R/'verification-v055';P=R/'dist/ContraHD-PC-v055'
reports={name:json.loads((Q/f'{name}-report.json').read_text(encoding='utf8')) for name in ['source','fallback','package','settings-write','settings-read']}
assert all(x['passed'] for x in reports.values())
audio=json.loads((Q/'audio-measurements.json').read_text());assert audio['passed']
exe=json.loads((Q/'executable-release/pc-verification.json').read_text(encoding='utf8'));assert exe['passed'] and exe['version']=='0.55.0'
pack=json.loads((Q/'package.json').read_text());pc=P/'resources/app/game/pc-app';shell=P/'resources/app'
for name,digest in pack['sourceHashes'].items():assert hashlib.sha256((pc/name).read_bytes()).hexdigest()==digest
for name,digest in pack['shellHashes'].items():assert hashlib.sha256((shell/name).read_bytes()).hexdigest()==digest
manifest=json.loads((R/'art/v055-music/manifest.json').read_text(encoding='utf8'))
for t in manifest['tracks']:assert hashlib.sha256((P/'resources/app/game/art/v055-music'/t['file']).read_bytes()).hexdigest()==t['sha256']
pack['draft']=False;pack['music']={t['file']:t['sha256'] for t in manifest['tracks']};(Q/'package.json').write_text(json.dumps(pack,indent=2),encoding='utf8')
principles=(R/'verification-v050/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
handoff='''# v055 八关摇滚音乐与可保存的原版切换

2026-11-28。用户认可v054风格并明确授权按此改编，要求游戏可配置老版/新版音乐。八关背景音乐采用v054方向：Emilyguitar直接拾音录音采样、Chameleon Red高增益LSTM音箱、4x12 IR、GeneralUser GS拨片贝斯、Big Rusty Drums录音架子鼓。主音低音量和声、左右节奏吉他、切分底鼓、短双踩、军鼓与通鼓过门、少量并行鼓压缩及底鼓触发的轻微吉他让位。原曲两个主音与贝斯由各关ROM事件生成，音高路径和门控不重写；每关采用原生速度、曲目代码、入关偏移、循环长度/时点。延音折回循环头，8毫秒循环边缘去点击，非试听结尾淡出。完整音轨听感仍待用户游玩判断，不能把第一关短试听的风格认可扩展为八关成品全部验收。

菜单“背景音乐”可选“新版摇滚（架子鼓）”或“原版音乐”，战役中打开菜单也可切换。默认新版；电脑版将枚举选择原子写入稳定userData/music-settings.json，避开每次启动随机HTTP端口的localStorage隔离；浏览器预览使用localStorage回退。设置缺失/无效/读取失败使用默认；写入失败不阻塞游戏。新增IPC仅接受rock/original，不接受任意文件路径。存档文件及其格式不变，设置独立保存。Boss、死亡、清关及高清结尾仍使用原生曲目，发生原生曲目变化时关卡摇滚退出；本次不是这些特殊曲目的新改编。

音乐保持懒加载、两关解码缓存，未新增开局资源门槛。文件缺失/解码失败仍回原版声音，原版模式恢复原生APU音量；音量滑块沿用。运行包只加入预渲染Ogg/试听、许可证与来源清单；Python、录音库原件、音箱模型和渲染依赖不进游戏。来源见art/v055-music的许可证、amp-provenance.json，各关使用样本和事件证据在verification-v055/stage-*。音箱IR的public domain声明来自0xFX维护者对原贡献者的转述，原始页面本次未独立核实；不冒称额外录制真人乐队。两条YouTube参考仍未获得音轨，未截取或加入录音，未声称逐段听辨匹配。

验证覆盖：八关Ogg哈希、解码峰值/非有限值/响度/循环边缘、原曲主音门控；源与包的实际鼠标开始和八关练习入口、原版/新版切换、暂停/恢复、原生Boss/结尾等曲目代码变化退出、音乐操作不写原生状态、缓存上限；音乐资源404回退；使用实际包preload/IPC设置模块的两次独立进程启动（不同端口）恢复原版设置，再切新版并重载恢复，非法枚举拒绝；独立EXE八关入口和隔离存读档诊断。报告为audio-measurements.json、source/package/fallback-report.json、settings-write/read-report.json与executable-release/pc-verification.json。技术检查不是完整八关连续通关、用户全曲听感验收或安卓真机验证。

仅电脑版v055。游戏脚本相对v050仅版本号改变，原生核心/ROM、人物动作、地图、旧资源与存档保留；新flow仅音乐配置，main/preload仅增加受限音乐设置通道。保留v050及旧独立包、试听、素材和视频。新默认启动指向v055，不覆盖旧包。此前第三关完整落石击碎/完整Boss战、特定跳跃误死、第八关接缝与窄雪台等已知限制不因音乐更新而声称修复。

## 高清重制不可变原则（每份交接继续保留）'''+principles
(Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
(P/'先读我.txt').write_text('魂斗罗HD v055\n双击ContraHD.exe。菜单→背景音乐：新版摇滚（架子鼓）/原版音乐，可随时切换并自动记住选择。八关背景曲已改编；Boss、清关与结尾保留原曲。高清画面、直接入关、结尾署名与99总生命沿用，旧存档不补命。\n本包为电脑版；旧包/视频/存档保留，无新增安卓真机验证。\n',encoding='utf8')
(P/'修正版检查.json').write_text(json.dumps(dict(version='0.55.0',passed=True,reports=reports,audio=audio,executable=exe,package=pack),ensure_ascii=False,indent=2),encoding='utf8')
root=R/'HANDOFF.md';before=root.read_text(encoding='utf8')
if '# v055 八关摇滚音乐与可保存的原版切换' not in before:root.write_text(before+'\n\n---\n\n'+handoff,encoding='utf8')
agents=R/'AGENTS.md';before=agents.read_text(encoding='utf8')
note='2026-11-28 v055：用户认可v054风格，授权八关改编并配置原版/新版切换。八关采用录音吉他/音箱LSTM/4x12 IR/贝斯/前景架子鼓，保留原曲音高门控、速度、曲目代码、入关偏移和循环；Boss/死亡/清关/结尾仍原曲。菜单选择存稳定userData音乐设置文件，浏览器localStorage回退。八关音频/源与包实际入口/切换暂停/只读/404回退/两次进程持久选择/最终EXE隔离存读档检查通过。仅电脑版v055，无新安卓/真机/全关通关，完整音轨听感待用户判断，旧包/素材/音轨/视频/存档保留。完整不可变原则、99命唯一例外与来源限制在verification-v055/HANDOFF.md。\n\n'
if '2026-11-28 v055：' not in before:agents.write_text(note+before,encoding='utf8')
launcher=R/'launch-playtest.cmd';text=launcher.read_text(encoding='utf8')
if 'ContraHD-PC-v055' not in text:text=text.replace('if exist "dist\\ContraHD-PC-v050','if exist "dist\\ContraHD-PC-v055\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v055\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v050',1)
launcher.write_text(text,encoding='utf8');(R/'launch-modern-v055.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v055\\ContraHD.exe"\n',encoding='utf8')
dest=R/'dist/ContraHD-PC-v055-99Lives-Test.zip';assert not dest.exists(),'Keep existing releases'
files=sorted(p for p in P.rglob('*') if p.is_file());last=time.monotonic()
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for i,p in enumerate(files):
  z.write(p,p.relative_to(P.parent).as_posix())
  if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)}',flush=True);last=time.monotonic()
with zipfile.ZipFile(dest) as z:assert z.testzip() is None;assert set(z.namelist())=={p.relative_to(P.parent).as_posix() for p in files}
with dest.open('rb') as stream:digest=hashlib.file_digest(stream,'sha256').hexdigest()
release=dict(path=str(dest),bytes=dest.stat().st_size,sha256=digest,files=len(files),crcPassed=True,fileListMatches=True)
(Q/'release.json').write_text(json.dumps(release,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(release,ensure_ascii=False),flush=True)
