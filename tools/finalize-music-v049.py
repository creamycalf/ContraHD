from pathlib import Path
import hashlib,json,shutil,zipfile,time
R=Path(__file__).resolve().parents[1];Q=R/'verification-v049';P=R/'dist/ContraHD-PC-v049'
reports={name:json.loads((Q/f'{name}-report.json').read_text(encoding='utf8')) for name in ['source','package','fallback']}
assert all(r['passed'] for r in reports.values())
exe=json.loads((Q/'executable-release/pc-verification.json').read_text(encoding='utf8'))
assert exe['passed'] and exe['version']=='0.49.0'
audio=json.loads((Q/'audio-measurements.json').read_text(encoding='utf8'))
assert audio['passed'] and all(x['loopBoundaryJump']<.02 for x in audio['rows'] if x['version']=='049')
package=json.loads((Q/'package.json').read_text(encoding='utf8'))
for name,digest in package['sourceHashes'].items():assert hashlib.sha256((P/'resources/app/game/pc-app'/name).read_bytes()).hexdigest()==digest,name
for name,digest in package['music'].items():assert hashlib.sha256((P/'resources/app/game/art/v049-music'/name).read_bytes()).hexdigest()==digest,name
checks=dict(version='0.49.0',passed=True,music=reports,executable=exe,audio=audio,package=package)
(P/'修正版检查.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2),encoding='utf8')
handoff=(Q/'HANDOFF.md').read_text(encoding='utf8')
handoff=handoff.replace('package-report.json检查打包页面及八关声音。','package-report.json检查打包页面及八关声音；最终实际EXE的八关入口、声音与隔离存读档诊断通过。独立解码八关峰值低于1，无非有限样本或削波；循环边界跳变为0.0015～0.0078。')
(Q/'HANDOFF.md').write_text(handoff,encoding='utf8');(P/'交接说明.md').write_text(handoff,encoding='utf8')
root=R/'HANDOFF.md';previous=root.read_text(encoding='utf8')
if '# v049 原曲交响摇滚加强' not in previous:root.write_text(previous+'\n\n---\n\n'+handoff,encoding='utf8')
agents=R/'AGENTS.md';previous=agents.read_text(encoding='utf8')
note='2026-11-28 v049：用户要求音乐再热血、大气。八关基于原曲事件加强双轨吉他/低音、重鼓/通鼓/镲片、弦乐与铜管合成配器，母带后修整循环边缘；主旋律时序、曲目代码和入关相位不变，菜单可回原版，Boss/结尾原生音乐保留。八关音频解码/暂停恢复/曲目切换/只读、404回退、实际鼠标开始和最终PC EXE隔离存读档诊断通过。仅电脑版v049；完整不可变原则及99命唯一例外在 verification-v049/HANDOFF.md。不是乐团录音，听感待用户验收；无新安卓/真机/八关全通，旧包、音轨、视频、素材、存档保留。\n\n'
if '2026-11-28 v049：' not in previous:agents.write_text(note+previous,encoding='utf8')
launcher=R/'launch-playtest.cmd';text=launcher.read_text(encoding='utf8')
if 'ContraHD-PC-v049' not in text:
 text=text.replace('if exist "dist\\ContraHD-PC-v048','if exist "dist\\ContraHD-PC-v049\\ContraHD.exe" (\n  start "" "dist\\ContraHD-PC-v049\\ContraHD.exe"\n) else if exist "dist\\ContraHD-PC-v048',1)
launcher.write_text(text,encoding='utf8')
(R/'launch-modern-v049.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v049\\ContraHD.exe"\n',encoding='utf8')
history=Q/'diagnostic-history';history.mkdir(exist_ok=True)
for name in ['source-error.txt','fallback-error.txt','package-error.txt']:
 p=Q/name
 if p.exists():shutil.move(str(p),str(history/(str(time.time_ns())+'-'+name)))
dest=R/'dist/ContraHD-PC-v049-99Lives-Test.zip'
assert not dest.exists(),'Keep existing releases'
files=sorted(p for p in P.rglob('*') if p.is_file());last=time.monotonic()
with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for i,p in enumerate(files):
  z.write(p,p.relative_to(P.parent).as_posix())
  if time.monotonic()-last>20:print(f'ZIP {i+1}/{len(files)} files',flush=True);last=time.monotonic()
with zipfile.ZipFile(dest) as z:
 assert z.testzip() is None
 assert set(z.namelist())=={p.relative_to(P.parent).as_posix() for p in files}
data=dict(path=str(dest),bytes=dest.stat().st_size,sha256=hashlib.file_digest(dest.open('rb'),'sha256').hexdigest(),files=len(files),crcPassed=True,fileListMatches=True)
(Q/'release.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(data,ensure_ascii=False),flush=True)
