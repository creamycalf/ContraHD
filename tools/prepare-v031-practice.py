from pathlib import Path
import shutil,json

R=Path(__file__).resolve().parents[1];V=R/'verification-v031';V.mkdir(exist_ok=True)
p=R/'pc-app/index.html';t=p.read_text(encoding='utf-8')
t=t.replace('v0.30 · 原高清地图恢复版','v0.31 · 选关高清加载修正')
if 'practice-ready-v031.js' not in t:t=t.replace('<script src="game.js"></script>','<script src="game.js"></script><script src="practice-ready-v031.js"></script>')
p.write_text(t,encoding='utf-8')
p=R/'pc-app/style.css';t=p.read_text(encoding='utf-8')
if '#practice-ready' not in t:t+='\n#practice-ready{margin:0 0 12px;padding:10px 12px;border:1px solid #77644b;border-radius:4px;background:#19201e}#practice-ready[hidden]{display:none}#practice-ready p{margin:0 0 8px;font-size:12px;line-height:1.5;color:#ead5b3}.practice-ready-actions{display:flex;gap:8px;flex-wrap:wrap}.practice-ready-actions button{padding:7px 10px;font-size:12px}\n'
if '.practice-quality' not in t:t+='\n.mission .practice-quality{color:#dfb779}.mission .practice-quality[data-ready="true"]{color:#9fcda3}\n'
p.write_text(t,encoding='utf-8')
principles=(R/'AGENTS.md').read_text(encoding='utf-8').split('不可变原则：')[-1].split('\n\n')[0].strip()
note='\n\n## 2026-11-24 v031 手机版选关高清加载修正\n\n用户报告关卡练习除第一关外地图和人物都像原版。正常资源就绪条件下，v030 APK同资产的实际CDP触屏选关八关均能显示高清，不能据此否定手机现象；延迟高清母图索引读取后，已复现第二关在高清选项勾选时无提示进入全像素兼容会话。修正选关入口：请求高清时等待window.hdReady完成再初始化关卡；等待、失败及重新加载提示在选关面板可见，手动兼容进入独立明确标示；返回或另选关卡取消旧请求，避免迟到的加载结果启动已取消关卡。战役原有兼容入口保留，不因高清失败永久锁住程序。该问题是可复现的入口缺陷，未证明为荣耀WIN唯一根因，必须保留真机未验证说明。不得重新添加已被否定的远景。\n\n不可变原则：'+principles+'\n'
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name;t=p.read_text(encoding='utf-8')
    if '## 2026-11-24 v031 手机版选关高清加载修正' not in t:p.write_text(t+note,encoding='utf-8')
(V/'HANDOFF.md').write_text('# v031 选关高清加载修正交接\n'+note,encoding='utf-8')
dest=R/'dist/ContraHD-PC-v031';shutil.copytree(R/'dist/ContraHD-PC-v030',dest,dirs_exist_ok=True)
app=dest/'resources/app';game=app/'game'
for p in (R/'pc-app').iterdir():
    if p.is_file():shutil.copy2(p,game/'pc-app'/p.name)
for name in ['AGENTS.md','HANDOFF.md']:shutil.copy2(R/name,game/name)
p=app/'package.json';data=json.loads(p.read_text(encoding='utf-8'));data['version']='0.31.0';p.write_text(json.dumps(data,indent=2),encoding='utf-8')
source=(R/'tools/prepare-mobile-v030.py').read_text(encoding='utf-8')
source=source.replace('v030','v031').replace('v0.30','v0.31').replace('versionCode 30','versionCode 31').replace("0.30-99-mobile","0.31-99-mobile")
source=source.replace(".replace('v0.31 · 原高清地图恢复版','手机 v0.31 · 原高清地图恢复版')",".replace('v0.31 · 选关高清加载修正','手机 v0.31 · 选关高清加载修正')")
source=source.replace("R/'tools/test-v031-recovery.cjs'","R/'tools/test-v030-recovery.cjs'")
source=source.replace("versionCode 升至30","versionCode 升至31")
source=source.replace('横屏触控 · 99 条生命 · 原高清地图','v0.31 · 关卡练习高清版 · 99 条生命')
(R/'tools/prepare-mobile-v031.py').write_text(source,encoding='utf-8')
print('Practice readiness guard installed; native gameplay and restored map unchanged.')
