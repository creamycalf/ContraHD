from pathlib import Path
import json,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[1];A=R/'art/v017-whole-map';V=json.loads((A/'reference/source-verification.json').read_text(encoding='utf-8'));M=json.loads((A/'production-manifest.json').read_text(encoding='utf-8'));P=json.loads((A/'preview-report.json').read_text(encoding='utf-8'))
assert V['passed'] and len(V['decodedScreens'])==13 and all(r['matches']for r in V['decodedScreens'].values())
assert M['byte_identical'] and P['passed']
assert (A/'whole-level-master-draft.png').read_bytes()==Path(M['source']).read_bytes()
assert Image.open(A/'whole-level-unfolded-preview.png').size==(4347,314)
for old in (R/'build-cache/before-v017/pc-app').iterdir():
 if old.is_file():assert old.read_bytes()==(R/'pc-app'/old.name).read_bytes(),old.name
assert hashlib.sha256((R/'dist/ContraHD-PC-v016.zip').read_bytes()).hexdigest()=='1aadd5096c1f60d3dc54221b77ba71577a975f398cfb00d4927d05d60bc66f0c'
principle=(R/'build-cache/before-v017/HANDOFF.md').read_text(encoding='utf-8').split('\n# ')[0].strip()+'\n'
body='''# v017 工作交接：第一关完整原图反解与整关母稿

用户明确否定 v016 的割裂观感，要求直接生成完整地图，并询问能否反解原版图片资料。v016 虽有程序对照通过，但没有通过用户美术验收。本轮没有再发布一个“已修好”的运行包。

## 已完成的资料提取

直接从当前运行的日版 Contra ROM 提取第一关完整地图，而非把网图当成日版数据。ROM SHA1 为 376836361f404c815d404e1d5903d5d11f4eff0e。原版不是存一张完整 PNG：提取了原始 CHR 像素图案、调色板、32×32 超图块、各屏压缩布局表，并还原为完整地图。

art/v017-whole-map/reference/stage1-jp-complete-native.png 为 3328×240，13 屏，含原版桥梁、平台、岸线、机关框和关底基地；不含玩家、子弹、HUD。stage1-jp-layout.json 保存每屏指针、压缩数据偏移、728 个超图块 ID、绘制配置以及折行工作坐标。

tools/verify-v017-source.cjs 运行 6035 帧既有原版控制器输入，观察原版 CPU 自己解压超图块的写入（只读记录，不改变 CPU/RAM）。初始已预载屏从原始存档读出；所有 13×56=728 个图块与提取结果完全一致，并保持原版第一关通关进入第二关。source-verification.json 为最终证据。

同时记录了 146048 个实机背景像素索引抽样：布局图块/属性匹配 144968 个（99.2605%）；静态原图像素索引匹配 138424 个（94.7798%）。可见帧含原版树叶 CHR 动画、桥爆、墙炮展开和基地破坏，不应伪称和静态地图逐像素完全相同。完整布局验证依据原 CPU 解压前后的原始 728 项，不用放宽像素差异阈值冒充原图一致。

## 整关画稿的当前状态

使用 imagegen 技能与既有授权的内置 image_gen 渠道，一次绘制整关母稿。参考为同一张日版完整地图折成四行，各行保留 64 原版像素的重叠，以便生成器看到整关细节和同一光照。不是四次分别生成四套地形材质，也没有重新改敌人/人物动作。

whole-level-master-draft.png 为生成器未改动原件；最终提示词 whole-level-master-prompt.txt；production-manifest.json 记录来源和 SHA256。要求 2816×2816，但实际仅输出 1254×1254，所以尚不满足最终四倍地图的清晰度要求。PNG 与生成器返回原件逐字节相同，没有用程序改原件像素。

整图的光照、树林、岩壁和水面比此前分材质拼装更统一，但仍观察到台阶轮廓/岸线的局部偏移以及折行交接需要校准。这是工作母稿，不能直接覆盖原版游戏、不能宣称原版障碍点已经准确匹配。geometry_acceptance=false。

review.html 可横向滚动查看整张世界长图、缩放并叠加原版底图，显示原版世界坐标。whole-level-unfolded-preview.png 是按原工作坐标直接展开母稿得到的 4347×314 长图预览（浏览器 Canvas 正常采样，不新增细节、不冒充四倍高清资源）。原始折行母稿也直接展示，避免隐藏行间接缝或对齐问题。

## 当前运行状态与后续约束

游戏显示、核心、人物、地图逻辑、碰撞、输入、保存数据均未改；默认仍指向现有 v016，旧 v016 ZIP 哈希不变。没有把这张未校准母稿自动装进游戏，也没有沿用 v016 的 18152 帧检查声称新母稿通过。备份 build-cache/before-v017。

后续地图制作应围绕完整世界画稿和原版坐标约束：先校准整图台阶/岸线/桥梁/机关位置，提升整图细节；用世界卷屏坐标显示连续画面，避免继续每 32 像素独立贴材质。桥爆、墙炮、关门/BOSS 破坏作为原版状态驱动的动态层，不能把整图里的某一静态状态永久盖在其上。原树冠微风、水流保持环境显示用途。全游戏内容、难度、规则、动作时序、障碍点、跳跃点、伏兵以及其他文首原则继续适用。

该轮完成了原版完整资料反解、单次整关统一画稿和对照交付；高清游戏地图尚未完成接入与验收。下一轮不得把此稿称为最终高清地图或宣布用户认可画面。
'''
(R/'HANDOFF.md').write_text(principle+'\n'+body,encoding='utf-8');(R/'docs/HANDOFF-v017-WIP-2026-11-22.md').write_text(principle+'\n'+body,encoding='utf-8')
handoffs=[R/'HANDOFF.md']+list((R/'docs').glob('*HANDOFF*.md'))+list((R/'build-cache').rglob('HANDOFF*.md'))
for p in handoffs:assert all(w in p.read_text(encoding='utf-8')for w in ['只做高清化','障碍点','跳跃点','伏兵']),str(p)
report=dict(passed=True,native_layout_blocks=728,native_layout_exact=True,art_original_byte_identical=True,preview_size=[4347,314],runtime_unchanged=True,old_v016_zip_unchanged=True,handoffs_with_principle=len(handoffs),runtime_map_accepted=False)
(A/'delivery-report.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps(report))
