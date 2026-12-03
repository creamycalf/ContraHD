from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];V=R/'video/eight-speedrun-v074';O=V/'source';V.mkdir(parents=True,exist_ok=True)
principles=(R/'verification-v073/HANDOFF.md').read_text('utf8').split('## 高清重制不可变原则',1)[1]
routes=[];recordings=[]
for stage in range(1,9):
 p=O/f'clear{stage}.json'
 if p.exists():
  r=json.loads(p.read_text('utf8'));routes.append(f"第{stage}关 {len(r['inputs'])} 输入帧，完成={r['completed']}")
 p=O/f'stage{stage}-recording.json'
 if p.exists():
  r=json.loads(p.read_text('utf8'));recordings.append(f"第{stage}关 {r['outputFrames']} / {r['encodedPackets']} 输出/编码帧，60fps，CPU一致={r['nativeCpuMatched']}")
text='''# 射击可见性与速通复核 v074（进行中，未交付新的八关成片）

用户再次否定 v073 的 9 分 34 秒视频，认为第一关开头没开枪敌人就死、所有 Boss 三枪就死，像无敌通关。旧片保留，不能继续称为用户认可或合格交付。此前仅验证通关/零死亡/完整解码不足以验收射击可见性。必须明确：既有路线是脚本逐帧按键辅助回放，不是人工操作 EXE 的现场速通，不能称为人工手打或世界纪录。

已完成的核对：
- 八关分别用同一实际种子、相同移动但移除开火回放，均出现原生死亡；第1关去掉开火后第150帧死亡，敌人没有扣血；有开火时第149帧按下B，第一只敌人在枪口附近被击中，子弹同帧消耗，没有飞行距离。
- 原片只采集偶数帧，149/151等单帧开火不进视频。不能把固定隔帧采样的控制器按键漏采，武断等同于全部子弹或开枪姿态漏采；贴身极限射击本身也导致视觉因果不清楚，单纯提高帧率不是全部修复。
- 第1关核心实际有32次逐点扣血，3133帧32→31，3363帧1→0，约3.83秒，并非三颗子弹。第6关机械Boss记录到87次逐点扣血。原生散弹与连射会产生多发命中。
- 八关不开火对照和逐帧证据在 video/shooting-audit-v074；all-stage-shooting-summary.json中的其他类型HP下降计数不能未经分类当作Boss命中数。第8关B屏障由原生拾取获得：1093帧从0→128，2110帧结束；不应把原版B道具当成脚本无敌。第一关屏障为0。
- 当前包ROM去除16字节头后的MD5与参考FM2头内checksum一致（0wbFTM/fXLT47FiPGbPjPQ==），本轮没有修改ROM、伤害、血量、位置、碰撞或生命。

核对片段 dist/video-shooting-review-v074/ContraHD-shooting-60fps-preview.mp4：18.1秒，原有第一关路线的开头10秒＋50～58.1秒Boss部分，原声、60fps、没有新字幕；这是复核样片，保留旧路线，不能冒称已经修好的八关实录。

新路线工作在 tools/plan-readable-campaign-v074.cjs：第一枪提前24个控制器帧，目标是实际子弹在接触前飞行，再用原生等待/开火/跳跃校准原成功路线。只保存真实成功输入；失败的预测、存档回滚不进入视频，不改原生状态。原版武器/伤害保留。当前完成路线：
'''+('\n'.join(routes) or '无')+'''

第三关已通过实际跳跃规划和Boss瞄准完成，工具为 readable-waterfall-v074.cjs、readable-waterfall-beam-v074.cjs、readable-waterfall-combat-v074.cjs；第六关用 readable-mechanical-v074.cjs 重做Boss瞄准，原生S/R武器击败机械Boss。八关已通过连续回放。第七关由 readable-beam7-v074.cjs 通过实际原生方向/开火/跳跃寻找通过机关的路线，ref7-positions.json 只提供旧成功按键路线的位置参考；最后成功日志为 video/readable-last4-v074-stdout.log，亦包含第八关和原生结尾完成。不能拿未来/独立测试状态拼接。第2关种子曾因toJSON数组别名在初始化期间被改成入关状态，已改为从第1关实际state写入；这是规划文件问题，连续审核负责拦截。后续种子必须structuredClone。旧错误保留为 audit-error-old-seed-alias.txt。

审核曾发现实时Tile类与JSON普通对象的scantile缓存序列化标记不同。当前 audit-speedrun-v074.cjs 对两端均应用原生Tile的公开pix/opaque保存格式，CPU、PPU保存数据、APU、映射器、控制器仍逐项严格比较，不采用忽略RAM地址的规则。当前有效日志 video/speedrun-audit6-v074-stdout.log，八关全部通过；source/campaign-verified.json 为连续审核结果，之前的序列化错误日志保留作排查记录。

录制改为每个原生帧采集，WebCodecs H264 AnnexB / 1920×1080 / 60fps / 10Mbps variable，序列时间戳和输出包数逐一检查，完整CPU内存与已审路线比较。10秒旧路线技术样本600个原生帧对应600个编码包，完整解码通过；不是新路线通关证据。新版开头的真实证据见 source/opening-shooting-proof.json：125帧按开火，126帧出现子弹，133帧敌人在x169被击中，主角x128；PNG见 opening-visible-bullet.png，已视觉检查。新版第一关完整片段 edit/scene-1.mp4 已分享供核验。当前完成采集：
'''+('\n'.join(recordings) or '无')+'''

后台：audit-speedrun-v074.cjs（同一实例八关连续审核）、record-speedrun-all-v074.py（等候每关审核后采集）、compose-speedrun-v074.py（视频流复制合并，原生声与现有游戏摇滚音乐按原生时钟重建）。最终目标 dist/video-eight-speedrun-v074/ContraHD-8-stage-speedrun-60fps.mp4；必须所有实际路线、包数/时间戳、CPU、原生声采样、最终完整解码与射击画面复核通过，才能交付。新路线仍为控制器脚本辅助，不能因为变成60fps便称真人现场手打。

旧包、素材、音乐、旧视频、实际玩家存档全部保留。本轮只改 tools 和 video 内的规划/采集/审核文档及输出，没有新生图、PC游戏包或安卓包，也没有发布。

## 高清重制不可变原则'''+principles
(V/'HANDOFF.md').write_text(text,encoding='utf8')
p=R/'AGENTS.md';old=p.read_text('utf8');prefix='2026-12-01 v074 ACTIVE USER REJECTION:'
if not old.startswith(prefix):
 p.write_text(prefix+' User rejects v073 574.22s video as looking invincible: opening enemies die without visible shots and Bosses appear to die in three shots. Do not re-offer it as accepted. Investigated native first-shot/HP causality and no-fire controls; evidence rules out permanent invincibility, but 30fps fixed-parity capture plus TAS-style point-blank shots obscures shooting. Earlier visible first-shot route and 60fps capture are in progress under video/eight-speedrun-v074, not yet a new full delivery. Explicitly disclose controller-script assistance, never claim manual live human play. Preserve native HP/damage/weapons/lives, packages and actual saves. Full evidence, process state and inherited principles: video/eight-speedrun-v074/HANDOFF.md.\n\n'+old,encoding='utf8')
print('Shooting handoff updated',len(routes),len(recordings))
