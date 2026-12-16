"""v107 full workspace release; explicit user authorization, gate failures recorded separately."""
from pathlib import Path
import shutil,json,hashlib,re
R=Path(__file__).resolve().parents[1]
OUT=R/'dist/ContraHD-PC-v107-Full'
def build():
 assert not OUT.exists(), 'Refuse to overwrite existing package'
 old=R/'dist/ContraHD-PC-v104-Adaptive-Test'
 required=['stage1-crown.png','stage1-patch.webp','stage1-halo.png','stage1-water.png','stage1-canopy.json','stage1-shore.json','stage3-water-mask-hd.png','stage3-water-tex.webp','stage3-foam-hd.json']
 for f in required: assert (R/'art/fx-claude'/f).is_file(), f
 assert (R/'pc-app/fx-claude.js').is_file()
 # Copy runtime shell only. Never inherit an old game tree.
 shutil.copytree(old,OUT,ignore=lambda p,n:['game'] if Path(p)==old/'resources/app' else [])
 shell=OUT/'resources/app';game=shell/'game';game.mkdir()
 for name in ['pc-app','playtest','art']:
  shutil.copytree(R/name,game/name,ignore=lambda p,n:['stage6-fx.json'] if Path(p)==R/'art/fx-claude' else [])
 html=(R/'pc-app/preview.html').read_text(encoding='utf8')
 flags='<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script>'
 html=html.replace('<head>','<head>'+flags,1).replace('v0.93 · 宽屏开发测试版','v107 · PC 完整版')
 for n in ['index.html','preview.html']:(game/'pc-app'/n).write_text(html,encoding='utf8')
 assert re.findall(r'<script[^>]+src="([^"]+)',html)==re.findall(r'<script[^>]+src="([^"]+)',(R/'pc-app/preview.html').read_text(encoding='utf8'))
 for src in re.findall(r'<script[^>]+src="([^"]+)',html):assert (game/'pc-app'/src).is_file(),src
 main=(shell/'main.cjs').read_text(encoding='utf8').replace('ContraHD-PC-v104-Adaptive','ContraHD-PC-v107-Full').replace('v104 自适应宽屏测试','v107 PC 完整版')
 (shell/'main.cjs').write_text(main,encoding='utf8')
 pkg=json.loads((shell/'package.json').read_text(encoding='utf-8-sig'));pkg['version']='0.107.0';(shell/'package.json').write_text(json.dumps(pkg,indent=2),encoding='utf8')
 shutil.copy2(R/'tools/release-smoke-v107.cjs',shell/'widescreen-smoke.cjs')
 shutil.copy2(R/'tools/release-smoke-v106.cjs',shell/'legacy-smoke-v106.cjs')
 shutil.copy2(R/'tools/release-regression-v107.cjs',shell/'regression-v107.cjs')
 shutil.copy2(R/'tools/acceptance-controller-v106.js',shell/'acceptance-controller-v106.js')
 shutil.copy2(R/'tools/release-fx-proof-v107.cjs',shell/'fx-proof-v107.cjs')
 (game/'docs').mkdir(exist_ok=True);(game/'tools').mkdir(exist_ok=True)
 shutil.copy2(R/'docs/SEVEN_GATES.json',game/'docs/SEVEN_GATES.json')
 shutil.copy2(R/'tools/release_seven_gates.py',game/'tools/release_seven_gates.py')
 readme='''魂斗罗 HD PC 完整版 v107 / 0.107.0
完整解压后双击 ContraHD.exe，勿单独移动 exe。Windows PC 本地运行。
方向键移动/瞄准，Z 射击，X/空格跳跃，Enter 暂停，Esc 菜单，F11 全屏。支持标准手柄，设置可改键。
主菜单“选择关卡”进入八关练习；“开始游戏”进入战役。“继续游戏”读取最近进度。
设置中的显示模式默认“场景拉伸”(stretch)，可切换“原比例”(original)。魂1按拉伸模式发布。
新版美术与 Claude 动效默认开启。存档目录 ContraHD-PC-v107-Full，与旧包隔离。
本次按用户授权出包，七门槛不等于通过；详细验证与未验证项见随包 HANDOFF。已知第一关旋转炮黑方块、武器箱/碉堡重影、桥面旧图、矩形背景、底部发糊、月亮倒影重复、关底三态与清晰度限制保留。
署名：魔杰【大的魔杰座】
'''
 (OUT/'PC-README.txt').write_text(readme,encoding='utf-8-sig')
 manifest=[]
 for p in sorted(game.rglob('*')):
  if p.is_file():manifest.append({'file':p.relative_to(OUT).as_posix(),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
 (shell/'v107-source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
 print(json.dumps({'out':str(OUT),'files':len(manifest),'bytes':sum(p['bytes'] for p in manifest)}),flush=True)
if __name__=='__main__':build()
