from pathlib import Path
import json,zipfile,hashlib
R=Path(__file__).resolve().parents[1];W=R/'video/day02/landscape';D=R/'dist/video-day02-landscape'
s=json.loads((W/'delivery.json').read_text(encoding='utf-8'));check=json.loads((W/'verification.json').read_text(encoding='utf-8'));assert check['status']=='passed'
principles='''高清重制不可变原则（所有后续交接继续保留）
游戏内容、难度、规则、关卡顺序、敌人数量及 AI、生命、伤害、武器、弹道、命中、碰撞、卷屏和触发时机整体不改。仅界面、人物、地图、敌人、BOSS 和视觉特效高清化。
主角、敌人和 BOSS 的姿态、朝向、动作帧序、帧时长、移动和跳跃轨迹、翻滚、开枪及受击时机必须与原版相同，不用自行设计的动作替代原动作。
原地图障碍点、跳跃点、平台、悬崖、河岸、桥梁轮廓、伏兵位置与出现条件、机关触发与破坏时机不变。地图按原图构图、元素和风格统一重绘，不以任意材质拼接冒充忠实重绘。
可增加环境微风、水流和反光，不能改变玩法、遮挡危险点或伪造可走区域。第七关各种叉子机关与活动部件必须按原版状态驱动，不将活动叉尖、伸缩轴或可破坏侧刺墙烘进完整地图。
唯一授权玩法例外：99 条初始总生命测试版，仅新战役／练习开局一次赋予 98 备用生命加当前生命；死亡、加命、过关、存读档继续由原版处理，不每帧或每关补满。读取旧存档保留原剩余生命。99 命测试结果不能冒充原版生命规则通关验收。
范围仅 ports/contra-hd-jp。保留旧包、旧视频、旧存档。真实控制器输入和真实来源状态，不通过改武器、敌人、碰撞、位置或其他玩法状态伪造通关。资源接入、技术一致性、路线覆盖与用户美术／听感验收分别记录，未覆盖状态不称全游戏完成。
宣传实录标明 PC／手机来源与回放／剪辑／定格边界，不能假装手机已能运行，不能伪造未完成关卡通关。没有用户授权不向平台发布或安排自动发布。未连接荣耀 WIN 真机，不把浏览器或构建检查说成已在用户手机修好。所有交接保留以上原则与唯一 99 命例外。
'''
intro=f'''第二期：基地一 · 横版温柔女声

成片：day02-AI重制魂斗罗-横版女声.mp4
1920×1080，16:9，30fps，{s['duration']} 秒。中央保留完整 1024×960 游戏画面及原比例，两侧为系列信息和模糊背景，字幕在底部。温柔清晰的 AI 合成女声，与第一期同一份我们自己生成的合成女声参考，ZipVoice-distill-int8 续配八段；没有真人声音输入。未把技术检查当用户听感验收。

来源与剪辑：PC v025 高清开发版实际渲染，正常进入第二关练习模式时一次赋予用户授权的 99 条初始生命；之后均为原版控制器输入。实际打败 BOSS，并进入第三关，回放输入和记录留存在 video/day02/source。不是安卓录像，也不是原版三命通关证明。正片保持原速与事件顺序，裁去源实录 51.80–52.20 秒的入场装载黑场；成片 {s['freeze_after']:.2f} 秒后为真实关底画面的结尾定格，后续较长过场也裁去。原版 APU 音效同步剪辑，讲解时降低音量。完整无解说实录 {s['raw_duration']:.2f} 秒另附，未经内部剪辑，包含后续过场。完整实录 51.90 秒处仍有一帧入场人物未匹配到高清，不作为全部人物状态完成的证明；已在源码交接中记录，宣传片没有这段黑场。

文件：横版成片、无解说完整实录、女声旁白 MP3、SRT 字幕、真实画面封面。录制检查发现并修正基地关底主角回退像素画面的场景判定，仅改变高清动作资源匹配，不改变原版动作或其他玩法。没有重新构建 APK／EXE，旧游戏包保留。未对外发布，未安排自动发布。

建议标题：小时候，这道电网你卡过吗？｜AI 重画魂斗罗 Day 02

建议发布文案：
昨天走过丛林，今天进基地一。
我是个 AI 爱好者，想用现在的工具，重新走一遍童年的地图。第二期保留原来的电网、房间推进和关底战斗，让画面继续变清晰，也看看有哪些地方还需要打磨。
这是 PC 高清开发版的 99 命测试实录，除初始生命这一项测试例外，其余玩法沿用原版；配音为 AI 合成女声。画面还在测试，欢迎指出穿帮和不协调的地方。
下一关：瀑布。
#AI游戏开发 #魂斗罗 #童年游戏 #游戏重制 #一天一关

技术核对：全片音视频解码通过，尺寸、帧率与时长正确；旁白不重叠，音频有限且无数字削波；中央游戏区域与原实录对比仅有再编码误差。已查看开场、途中、关底与结束卡的实际抽帧。此核对不能代替用户对声音和画面的认可。

'''
(D/'制作说明与发布文案.txt').write_text(intro+principles,encoding='utf-8')
handoff=f'''# Day 02 横版温柔女声视频（最新视频交付）

用户要求继续制作第二关。交付 dist/video-day02-landscape/day02-AI重制魂斗罗-横版女声.mp4，1920×1080、30fps、{s['duration']} 秒，SHA-256 {s['sha256']}。同目录附无解说完整实录、AI 女声 MP3、SRT、真实画面封面及发布文案；整套 ZIP 为 dist/ContraHD-Day02-Landscape-VideoKit.zip。未发布或安排自动发布。

第二关为真实 PC v025 高清运行与控制器输入回放，入口来自正常 begin(1,true) 的练习模式，一次性赋予 99 命，后续无状态写入。6820 帧原版输入实际打败 BOSS、进入第三关，结束剩余 88 备用生命；不能称原版三命通关或手机实录。最初尝试接续第一期的单命状态未通关，没有将失败尝试当成品；另一次较长的真实通关保留 replay-long-clear.json，最终使用较紧凑的输入路线。正片保持原速与顺序，裁去源 51.80–52.20 秒入场黑场；{s['freeze_after']:.2f} 秒后定格真实关底画面。{s['raw_duration']:.2f} 秒完整实录保留全部过程和后续过场。

tools/export-day02-seed.cjs 从未修改的游戏练习入口导出，tools/route-day02.cjs 仅通过控制器推进；tools/record-stage2-video.cjs 等待 pcReady 与完整 hdReady 后捕获原始 RGBA 帧和真实 APU 音频，30fps。最初 PNG 传输效率较低而停止，最终从同一输入和状态重新完整录制 RGBA，不拼接两次录制。原版模拟速度与输入帧时序不改；离线导出用时不影响视频原速。准备脚本 tools/prepare-day02-recorder.py 可复现录制器。

首次完整抽帧发现关底主角会回退像素版，保留 stage2-before-player-fix.mp4 与 recording-before-player-fix.json，未将其作为最终交付。根因是原版基地关底场景字节变为 128，而人物资源选择仅判断 bit 0；仍沿用原版基地动作代码与图样，却被排除在基地高清匹配外。源码 pc-app/campaign-actors-v018.js 及 campaign-actors-v020.js 将单／双人的场景选择改为检查掩码 0x81，继续只匹配完全相同的原版 OAM 位置、图样哈希、朝向、帧序和帧时长，复用既有画稿，没有新画动作或写游戏状态。player-fix-check.json 四个正常关底状态均匹配高清，所有检查状态的完整 nes.toJSON 在绘制前后相同。另一个入场 f3114/code8 状态仍不匹配，尝试共享动作子集匹配无效，已撤回该额外匹配；本轮不声称修好这一帧。最终整关重录的 {check['boss_player_visible_frames']} 个关底主角候选视频帧有且仅有这一帧回退，位于源 51.90 秒黑场装载中，已查看 entrance-3114.png。宣传成片裁去 51.80–52.20 秒这一段，主角关底候选回退帧为零；完整实录保持不剪，不掩盖此未完成项。不能把“成片无回退”说成“游戏整关所有状态无回退”。本片只覆盖第二关单人路线，不据此声称基地二或双人完整验收。修复在工作区源码中，尚未重新打包到旧 APK／EXE；后续游戏构建须带上掩码修复并继续处理 f3114 的装载过渡。

女声由 k2-fsa 公开 CPU 演示的 ZipVoice-distill-int8 生成，上传的是我们自己生成的 Serena 合成试听及对应文字，不是真人声音，不绕过配额或权限。每段保存 event_id 后读取同一任务结果，无重复提交。八段原始 WAV 与回执在 video/day02/voice；新旁白没有复用已被否定的 Kokoro 男声。用户尚未对本片听感验收。

tools/compose-day02-video.py 合成；tools/audit-day02-video.py 核对，证据 video/day02/landscape/verification.json 与 review-contact.jpg。{check['decoded_frames']} 帧及全部音频解码通过，中央完整游戏区域与实录对比平均误差小于 5；声音无重叠和数字削波。发布说明详列来源与边界。本轮只修正上述显示资源选择并制作视频，没有改地图、原版核心、APK 或 EXE；荣耀 WIN 真机状况没有新证据。以下原则完整保留，且每份后续交接继续保留。

{principles}

'''
path=R/'HANDOFF.md';old=path.read_text(encoding='utf-8');marker='# v025：双端启动恢复与轻量环境动态（最新游戏交付）'
assert marker in old
if '# Day 02 横版温柔女声视频（最新视频交付）' not in old:path.write_text(old.replace(marker,handoff+marker,1),encoding='utf-8')
z=R/'dist/ContraHD-Day02-Landscape-VideoKit.zip'
with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=1) as f:
 for p in D.iterdir():f.write(p,p.relative_to(D.parent))
with zipfile.ZipFile(z) as f:assert f.testzip() is None
receipt={'file':str(z),'sha256':hashlib.sha256(z.read_bytes()).hexdigest(),'bytes':z.stat().st_size,'crc':'passed'}
(W/'package.json').write_text(json.dumps(receipt,indent=2),encoding='utf-8');print(json.dumps(receipt),flush=True)
