from pathlib import Path
import hashlib,json,zipfile,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v050';P=R/'dist/ContraHD-PC-v050'
reports={name:json.loads((Q/f'{name}-report.json').read_text(encoding='utf8')) for name in ['source','package','fallback']}
assert all(r['passed'] for r in reports.values())
exe=json.loads((Q/'executable-release/pc-verification.json').read_text(encoding='utf8'));assert exe['passed'] and exe['version']=='0.50.0'
audio=json.loads((Q/'audio-measurements.json').read_text(encoding='utf8'));assert audio['passed']
rows=[x for x in audio['rows'] if x['version']=='050'];assert len(rows)==8 and all(x['loopBoundaryJump']<.02 for x in rows)
package=json.loads((Q/'package.json').read_text(encoding='utf8'))
for name,digest in package['sourceHashes'].items():assert hashlib.sha256((P/'resources/app/game/pc-app'/name).read_bytes()).hexdigest()==digest,name
for name,digest in package['music'].items():assert hashlib.sha256((P/'resources/app/game/art/v050-music'/name).read_bytes()).hexdigest()==digest,name
(P/'修正版检查.json').write_text(json.dumps(dict(version='0.50.0',passed=True,music=reports,executable=exe,audio=audio,package=package),ensure_ascii=False,indent=2),encoding='utf8')
handoff=(Q/'HANDOFF.md').read_text(encoding='utf8')
result='\n最终检查通过：八关音频解码/只读/切换与暂停恢复、资源404回退、源及打包页面的实际鼠标开始，以及独立EXE八关入口与隔离存读档。解码峰值均低于1，无削波/非有限样本，循环边界跳变均低于0.02。母带统一响度后再处理8毫秒循环边缘；未把音量变大等同于听感合格。游戏脚本仅版本号变化，flow仅音乐菜单文字变化，core/ROM/preload/main与旧资源逐字节保留。用户听感验收仍待反馈。\n'
handoff=handoff.replace('## 高清重制不可变原则（每份交接继续保留）',result+'\n## 高清重制不可变原则（每份交接继续保留）')
(Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
root=R/'HANDOFF.md';previous=root.read_text(encoding='utf8')
if '# v050 热血吉他摇滚重做' not in previous:root.write_text(previous+'\n\n---\n\n'+handoff,encoding='utf8')
agents=R/'AGENTS.md';previous=agents.read_text(encoding='utf8')
note='2026-11-28 v050：用户否定v049听感，要求热血摇滚；v049不可当作用户认可。八关去掉弦乐/铜管/铺底，用GeneralUser GS采样过载主音吉他、闷音节奏双吉他、拨片贝斯和Power鼓组，颤音不重复触发拨弦，保留原曲实际音高/时序/曲目代码/循环与入关偏移。许可证/来源在art/v050-music，音源与合成器不进运行包。技术检查、404回退、UI与最终PC EXE隔离存读档通过，听感待用户反馈。完整不可变原则与99命唯一例外在verification-v050/HANDOFF.md。仅PC v050，无新安卓/真机/八关全通；旧包、素材、音轨、视频和存档保留。\n\n'
if '2026-11-28 v050：' not in previous:agents.write_text(note+previous,encoding='utf8')
launcher=R/'launch-playtest.cmd';text=launcher.read_text(encoding='utf8')
if 'ContraHD-PC-v050' not in text:text=text.replace('if exist "dist\\ContraHD-PC-v049','if exist "dist\\ContraHD-PC-v050\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v050\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v049',1)
launcher.write_text(text,encoding='utf8');(R/'launch-modern-v050.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v050\\ContraHD.exe"\n',encoding='utf8')
dest=R/'dist/ContraHD-PC-v050-99Lives-Test.zip';assert not dest.exists(),'Keep old releases'
files=sorted(p for p in P.rglob('*') if p.is_file());last=time.monotonic()
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for i,p in enumerate(files):
  z.write(p,p.relative_to(P.parent).as_posix())
  if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)} files',flush=True);last=time.monotonic()
with zipfile.ZipFile(dest) as z:
 assert z.testzip() is None
 assert set(z.namelist())=={p.relative_to(P.parent).as_posix() for p in files}
release=dict(path=str(dest),bytes=dest.stat().st_size,sha256=hashlib.file_digest(dest.open('rb'),'sha256').hexdigest(),files=len(files),crcPassed=True,fileListMatches=True)
(Q/'release.json').write_text(json.dumps(release,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(release,ensure_ascii=False),flush=True)
