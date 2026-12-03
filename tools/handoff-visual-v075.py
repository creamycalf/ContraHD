from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];Q=R/'verification-v075';V=R/'video/eight-speedrun-v075';V.mkdir(parents=True,exist_ok=True)
principles=(R/'verification-v073/HANDOFF.md').read_text('utf8').split('## 高清重制不可变原则',1)[1]
text='''# v075：机械 Boss 可读性与刺墙破坏状态

用户观看 v074 后反馈第五关 Boss 缺失、第六关仍太黑、第七关刺墙破坏贴图未修。本轮只在既有 v073 PC 包上增加 visual-v075.js、game-modern-v075.js、preview-v075.html；旧包、ROM、原生核心、素材、音乐、按键与秘籍、实际存档均保留。没有新生图，不调用图片生成器。

第五关：使用 v074 的同一条成功原生按键路线实战复现。v074 已交付视频在约5分31秒（第五关片段96.33秒、原生输入6500帧）清楚显示大Boss本体；baseline-native-s5-f6500.png 与 baseline-s5-f6500.png 为同帧原版/HD。该段属于原生20号飞碟敌人，6500帧例程7/HP27，6512至6592帧进入原生例程9并擦除本体，6608帧回到例程4并恢复；不是按高清计时擅自隐藏。不能为了让本体常亮而改原版瞬移/淡出/擦除时机。本轮第五关显示代码不改，最终包6500帧画面与baseline逐像素一致。用户随后澄清为“出现一下又消失”，而非整场未显示；这与已核对的原生瞬移/擦除/重新出现过程一致。保留原版机制，不据此声称其他尚未定位的显示问题均已排除。旧v070同样保留原生隐去时段。

第六关：此前v071初始化提亮仍偏暗，原生受击暗色又覆盖48%深色。新类从未二次提亮的v065机械画稿重新计算钢甲中间色与红甲反光，保持全部alpha字节、尺寸、姿态、位置和攻击时钟；受击暗色改18%，仍在原生原有时机变化。实际4400帧对比有27215个明显变化像素，变化区域平均亮度48.85→89.76，背景/人物没有独立改色。

第七关：高清整幅画稿烘入了完整侧刺墙。旧逻辑识别空白/破损后重新使用整幅画稿，实际又把尖刺画回来；纯空白110号还会在大量无关位置匹配。本轮将108/110/114/115破损模板限定于原始地图80/59/58号刺墙、原生32px对齐位置。实时原生CHR判定整格是否破坏：未破坏时保留完整既有画稿；擦除部分采样左侧同高度的既有通道表面；底座非空部分使用现有实时HD图块，不能留下旧尖刺片段。只在经原始地图证明的刺墙范围处理，固定取样不按时间移动纹理、不修改地形/碰撞/危险时机。

源/包各用同一v074原生路线完整执行第五至七关，共20707原生输入帧；各170处实际绘制采样，CPU终态与原已审路线一致，绘制前后完整序列化状态无写入、WebGL错误0、控制台错误0。第七关1560/1620帧保留4096/4352个完整刺墙像素；1680帧同时存在完整和擦除区域，1800帧已破坏的三堵墙不再显示。3200帧完整刺墙画面与baseline逐像素相同。采样检查与逐帧录制分别记录，不能将170处检查冒称逐帧全图对比。实际EXE沿用的13项加载/选关/存档/生命检查通过，测试profile隔离；报告内部继承v073版本标签，实际包版本0.75.0。

新电脑版：dist/ContraHD-PC-v075-99Lives/ContraHD.exe，独立ZIP同名。普通测试默认99命、原生分数加命与死亡扣减、标题秘籍新开30命、挑战固定3命、八关默认开放、自定义按键和既有存档profile ContraHD-99Life-Test-v064 全部保留。942份前版游戏文件逐字节保留；原v073 ZIP哈希保持。

新视频：正在 video/eight-speedrun-v075 重录第六、七关，沿用v074完全相同的原生输入和真实连续种子，CPU终态与原生音频字节必须一致；其他六关画面和全部游戏音轨保留。保持1080p60、正常速度、游戏画面/原声、无解说/新增字幕/贴片。仍为按键脚本辅助回放，不是人工手打、世界纪录或全美术验收。最终完整解码和画面复核通过才交付。

已有其他贴图、人物分片/原生容量回退等历史缺点不在本轮冒称清零。没有新Android包、真机验收或外部发布。

## 高清重制不可变原则'''+principles
(Q/'HANDOFF.md').write_text(text,encoding='utf8');(V/'HANDOFF.md').write_text(text,encoding='utf8')
p=R/'AGENTS.md';old=p.read_text('utf8');prefix='2026-12-01 v075 ACTIVE VISUAL FIX:'
if not old.startswith(prefix):p.write_text(prefix+' User reports v074 stage5 missing Boss, stage6 too dark and stage7 spike wall remnants. Stage5 is actually visible at about5:31 in v074, and native teleport/erase timings are retained; user clarified it appears then disappears, consistent with the audited native teleport cycle; retain native timing. New visual-v075.js brightens authored mechanical steel and preserves alpha/pose/flash timing; native CHR selects intact/destroyed side walls and live floor art rather than reintroducing baked spikes. Source/package actual stages5-7 inputs pass CPU and read-only draw audits; EXE13 checks pass. Independent PC v075 retains all942 old game files and old saves/99-life test/30-code/keys. Stage6/7 re-record and final v075 movie pending. Full principles and scope: verification-v075/HANDOFF.md.\n\n'+old,encoding='utf8')
(R/'launch-test99-v075.cmd').write_text('@echo off\ncd /d "%~dp0"\nset ELECTRON_RUN_AS_NODE=\nstart "" "dist\\ContraHD-PC-v075-99Lives\\ContraHD.exe"\n',encoding='utf8')
print('Handoff ready')
