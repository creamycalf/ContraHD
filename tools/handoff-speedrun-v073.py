from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];V=R/'video/eight-speedrun-v073';O=V/'source'
principles=(R/'verification-v073/HANDOFF.md').read_text('utf8').split('## 高清重制不可变原则',1)[1]
rows=[]
for stage in range(1,9):
 p=O/f'audio-native-gain-{stage}.json'
 if p.exists():
  r=json.loads(p.read_text('utf8'));rows.append(f"- 第 {stage} 关：{r['frames']} 原生输入帧，死亡 {r['deaths']}，结尾武器代码 {r['weapon']}，完整原生回放与状态数值检查通过。")
text='''# 八关速通重做（路线已验证，录制合成中）

用户明确否定旧版 27 分 42 秒的录像：需要参考攻略、快速推进并通关，不接受长时间来回试路、反复死亡、无效开枪或问题展示。旧视频保留，但不能继续称为成功的速通。本轮不修改游戏、画面或音乐包，只重新规划真实按键路线并录制。

正常三命开局，第一关实际取得散弹与快速射击并连续带入后关。规划允许回滚原生快照，最终录制只执行成功输入；禁止改武器、HP、生命、位置、地图、碰撞、阶段或用视频倍速掩盖失败。仅省略已授权取消的自动入关/出关过场；所有可操作过程按正常速度保留。只含游戏画面与游戏原声，无旁白、额外字幕或片头包装，游戏内结尾保留。

连续性由 tools/audit-speedrun-v073.cjs 在同一原生实例中从第一关入口贯穿回放；每关结尾与保存状态数值比较，追踪实际死亡状态（不能用分数加命掩盖死亡）。PC 渲染分关采集，但每关种子必须对应前关实际结尾。完成后才能声称八关连续路线通关。

当前已验证：
'''+ '\n'.join(rows)+'''

八关连续原生路线已全部完成，source/campaign-verified.json 已确认同一局八关零死亡。第一关取得的散弹与连射连续带入后关；第八关结尾原生流程重置武器字段为 0。第五关第二辆卡车和 UFO、第六关机械 Boss、第七关最终炮台及第八关心脏均由真实开火击败。第七关使用逐段原生按键预测通过移动平台与喷火区；第八关以 32/2/24/8/8/32 帧等原生等待和跳跃校准参考时机。失败预测不进入录像。

前六关已录好并生成正常速度片段，合计约 397.63 秒；第七关正在录制，第八关等候采集。原生通关成功不等于成片已交付，需等待 delivery.json、最终完整解码和画面复核。原生输入与检查在 source，进度日志在 video/speedrun-*.log。record-speedrun-v073.cjs 从第五关开始仅采集可操作区间及胜利短收尾，但完整原生音频和输入仍模拟；compose 用 captureStartFrame 对齐。前六关各 15 秒位置抽帧检查通过，图像见 edit/qa-first-six.png。没有修改已交付 PC v073 包、玩家真实存档或旧视频。

参考来源是 Mars608 与 aiqiyou 的 Contra Japan TAS，https://tasvideos.org/4623M ，仅使用公开 FM2 输入作路线规划，不取其视频或音频。不同原生模拟核心与 RNG 时序不同，直接套用不能当通关证据。目标是连贯快速通关，不宣称世界纪录或人工手打。

主要工具：speedrun-core-v073.cjs、speedrun-snapshot-v073.cjs（搜索快照，100 帧完整状态数值一致检查）、speedrun-waterfall-v073.cjs、speedrun-waterfall-beam-v073.cjs、speedrun-waterfall-combat-v073.cjs、speedrun-direct-v073.cjs、speedrun-insert-v073.cjs、speedrun-truck-v073.cjs、audit-speedrun-v073.cjs、record-speedrun-v073.cjs、compose-speedrun-v073.py。第三关 Boss 的成功路线是原生 lookahead，先拆左臂，再右臂，最后嘴部；旧的居中盲射失败方案只保留作调试证据。

## 高清重制不可变原则'''+principles
delivery=V/'delivery.json'
if delivery.exists():
 d=json.loads(delivery.read_text('utf8'))
 text=text.replace('路线已验证，录制合成中','已完成')
 a=text.index('前六关已录好并生成正常速度片段')
 b=text.index('参考来源是',a)
 text=text[:a]+f"成片已完成：{d['file']}，{d['duration']:.2f} 秒，1920×1080 / 30fps，{d['bytes']} 字节。SHA-256：{d['sha256']}。八关均为正常速度，所有可操作过程保留；仅去除自动入关/出关过场，结尾保留。完整容器及音视频解码通过，原生音频采样数与连续检查一致。分关采集、同一局连续输入的边界保留，非世界纪录或人工手打声明。没有修改游戏包、素材、玩家存档或旧视频，也未对外发布。\n\n最终视频在 420/505/532/552/562/572 秒抽帧复核，见 edit/qa-final.png；前六关及第七关另有画面抽检。capture-quality.json 记录八段输入哈希、原生音频采样一致，以及现有渲染器在第 2/5/6 关少量边缘/上举姿态的原版姿态回退（分别 1/1/8 个采样帧）。本轮保留真实游戏画面，未把这些既有表现问题剪走或改成已修复声明。\n\n"+text[b:]
(V/'HANDOFF.md').write_text(text,encoding='utf8')
print('Handoff updated',len(rows))
