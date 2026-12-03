from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
p=R/'pc-app/index.html';s=p.read_text(encoding='utf-8').replace('v0.26 · 远景视差预览','v0.27 · 立体环境背景预览').replace('远景视差（2.5D）','立体环境背景（2.5D）');s=s.replace('<script src="distant-scenery-v026.js"></script>','<script src="distant-scenery-v026.js"></script><script src="distant-scenery-v027.js"></script>') if 'src="distant-scenery-v027.js"' not in s else s;p.write_text(s,encoding='utf-8')
for name in ['preview-v026-depth.cjs','record-v026-depth.cjs','test-v026-recovery.cjs','build-v026.py','prepare-mobile-v026.py','transform-mobile-v026.cjs']:
 s=(R/'tools'/name).read_text(encoding='utf-8').replace('v026','v027').replace('0.26.0','0.27.0').replace('v0.26','v0.27');
 if name=='build-v026.py':
  s=s.replace("OLD=ROOT/'dist/ContraHD-PC-v021'","OLD=ROOT/'dist/ContraHD-PC-v026'")
  s=s.replace("APP=DEST/'resources/app'","APP=DEST/'resources/app'\nshutil.copytree(ROOT/'art/v027-depth',APP/'game/art/v027-depth',dirs_exist_ok=True)")
 (R/'tools'/name.replace('v026','v027')).write_text(s,encoding='utf-8')
p=R/'mobile/android/app/build.gradle';s=p.read_text(encoding='utf-8').replace('versionCode 26','versionCode 27').replace('0.26-99-mobile','0.27-99-mobile').replace('mobile-v026-assets','mobile-v027-assets');p.write_text(s,encoding='utf-8')
principles=(R/'PC-README-v026.txt').read_text(encoding='utf-8').split('不可变原则：',1)[1]
entry='''
## 2026-11-24 v027 立体环境背景预览

用户否定 v026 的远景效果：仍看不出纵深，希望有完整背景及次世代质感。因此接入独立的丛林峡谷、雪山林海、纵深工业大厅、异形洞穴背景，前方保留原版可走地形、人物、固定敌人与活动机关。主背景跟随原相机 18%，空气雾层 42%，近处地形保持 100% 原版卷屏；无自建相机或玩法逻辑。第一关从原版自然地形记录判断背景区，机器/BOSS 配置排除；其他横向关只处理原始普通配置，原版碰撞及 6 像素保护范围、动态机关、原生保留精灵和 HUD 不改。雪地近景白色树冠保留。室内及纵向关维持原样。背景为可关闭的独立选项；图片缺失不锁住开始或关闭全部高清，退回已有远景。

豆包 doubao_status 的本地服务连接被拒绝，未排队或重试；按既有交接中已授权的 imagegen 技能/内置生图备用通道生成。四宫格原件逐字节保留在 art/v027-depth，实际 1536×1024（每个环境 768×512），不能宣称原生 4K；运行时 Canvas 裁切分区，不改原 PNG。完整提示词和原件路径、尺寸、哈希、观察记录保存在 production-manifest.json。本次为高清背景/视差改造，不等于把原游戏转换成真实 3D 引擎，也不代表用户已认可画面、全八关通关或荣耀 WIN 真机验证。

不可变原则：'''+principles
for name in ['AGENTS.md','HANDOFF.md']:
 p=R/name;s=p.read_text(encoding='utf-8');
 if 'v027 立体环境背景预览' not in s:p.write_text(s+'\n'+entry,encoding='utf-8')
(R/'PC-README-v027.txt').write_text('魂斗罗 HD v027 · 99 命立体环境背景预览\n运行 ContraHD.exe；菜单“立体环境背景（2.5D）”开关对比，环境动态可独立关闭。原版地形、动作、机关与时序保持；保留旧存档，同签名升级安卓，无需卸载。尚未连接荣耀 WIN 真机。\n不可变原则：'+principles,encoding='utf-8')
print('v027 prepared')
