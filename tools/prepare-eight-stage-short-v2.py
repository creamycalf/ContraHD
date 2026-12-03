"""Create an isolated editorial revision; never overwrite the original film."""
from pathlib import Path
import hashlib, json
R=Path(__file__).resolve().parents[1]
V=R/'video/eight-stage-short-v2'
V.mkdir(parents=True,exist_ok=True)
old=R/'dist/video-eight-stage-90s/和AI一起重做童年-90秒横版女声.mp4'
receipt=V/'preservation.json'
if not receipt.exists():
    receipt.write_text(json.dumps({'original':str(old),'sha256':hashlib.sha256(old.read_bytes()).hexdigest()},ensure_ascii=False,indent=2),encoding='utf8')
s=(R/'tools/compose-eight-stage-short.py').read_text(encoding='utf8')
s=s.replace('video/eight-stage-short','video/eight-stage-short-v2').replace('dist/video-eight-stage-90s','dist/video-eight-stage-90s-v2')
s=s.replace("NAMES=['一个童年游戏梦'", "NAMES=['把童年，重新玩一次'")
a=s.index('NOTES='); b=s.index('\n',a)
s=s[:a]+"NOTES=['这次，和 AI 并肩','一个念头，变成一场冒险','想法，有了回应','一路向上，找回闯关的心跳','并肩，完成一个心愿','记忆里的雪地，又见面了','危险渐近，冒险继续','这些机关，你还记得吗？','八关画面，一段共同的记忆','你最想完成哪个童年心愿？']"+s[b:]
a=s.index('frames=[max(270,n)');b=s.index('\nassert sum(frames)==2700',a)
s=s[:a]+'''targets=[225,285,270,285,270,270,270,285,300,240]
frames=[max(targets[i],minimum[i]) for i in range(10)]
while sum(frames)>2700:
    choices=[i for i in range(10) if frames[i]>minimum[i]]
    assert choices, (durations,minimum)
    j=max(choices,key=lambda k:frames[k]-minimum[k]);frames[j]-=1
while sum(frames)<2700:
    j=max(range(10),key=lambda k:targets[k]-frames[k]);frames[j]+=1
'''+s[b:]
s=s.replace("assert all(frames[i]<=300 for i in range(1,9)),frames","assert all(frames[i]<=330 for i in range(1,9)),frames")
s=s.replace("'小时候的\\n游戏梦，'","'把童年，\\n重新玩一次'").replace("'现在能实现吗？'","'这次，和 AI 并肩'")
s=s.replace("'我和 AI，认真试了一次。'","'90 秒，八关冒险。'")
s=s.replace("'和 AI 一起\\n重做童年'","'和 AI 并肩\\n把童年点亮'").replace("'一个想法，一起动手。'","'陪一个童年心愿，走远一点。'").replace("'一个游戏梦' if i==0", "'八关，等你认出' if i==0")
s=s.replace("t(1525,410,'八关，等你认出' if i==0 else '轮到你了',47", "t(1525,410,'八关，等你认出' if i==0 else '轮到你了',37")
s=s.replace("T=frames[i]/30;start=.35", "T=frames[i]/30;start=.18")
s=s.replace('adelay=350:all=1','adelay=180:all=1')
s=s.replace("[(7,13),(3,6),(1,13)]", "[(1,16),(7,4),(8,12)]")
s=s.replace("[(1,13),(5,11),(8,8)]", "[(1,13),(5,11),(8,14)]")
s=s.replace("    else:\n        # The old scene switches", "    elif i==7:\n        src=broll(i,[(7,3.5),(7,15)])\n        source_ranges.append(dict(index=i,stage=i,edited_montage=True,scene_starts=[(7,3.5),(7,15)]))\n    else:\n        # The old scene switches")
s=s.replace("source_start=10 if i in (1,2,5,7) else 5", "source_start=(20-T) if i==8 else (10 if i in (1,2,5) else 5)")
s=s.replace("source_ranges=[]\nfor i in range(10):\n    T=frames[i]/30", "source_ranges=[]\nrerender=next((int(x.split('=')[1]) for x in sys.argv[1:] if x.startswith('--rerender=')),None)\nprior=json.loads((D/'制作清单.json').read_text(encoding='utf8')) if rerender is not None else None\nfor i in range(10):\n    T=frames[i]/30\n    if rerender is not None and i!=rerender:\n        assert (W/f'chapter-{i}.mp4').exists() and prior['timeline'][i]==timeline[i]\n        source_ranges.append(prior['source_ranges'][i]);continue")
s=s.replace('小时候的游戏梦，我和 AI 认真试了一次','把童年重新玩一次，这次和 AI 并肩')
s=s.replace('和AI一起重做童年-90秒横版女声.mp4','和AI并肩-八关90秒横版女声.mp4')
s=s.replace("'原版状态','硬塞'", "'原版状态','硬塞','不舒服','再聊一轮','不满意','拆问题','豆包','怎么做的'")
(R/'tools/compose-eight-stage-short-v2.py').write_text(s,encoding='utf8')
a=(R/'tools/audit-eight-stage-short.py').read_text(encoding='utf8')
a=a.replace('video/eight-stage-short','video/eight-stage-short-v2').replace('dist/video-eight-stage-90s','dist/video-eight-stage-90s-v2')
begin=a.index("share='''");end=a.index("(D/'分享文案.txt')",begin)
a=a[:begin]+'''share='''+"'''"+'''分享标题：把童年重新玩一次，这次和 AI 并肩

如果有个 AI 伙伴，你最想一起完成什么童年心愿？
我选了魂斗罗。这几天，我们并肩协作，让一个想法慢慢有了样子。
90 秒，看看八关里，哪一幕能唤起你的记忆。

#AI协作 #童年游戏 #魂斗罗 #游戏开发记录

素材说明：PC 开发版真实运行片段，八关分关节选，非连续完整通关；沿用 v036 录像，非当前 v045 画面展示；AI 合成女声；非官方爱好者项目。仅制作本地文件，未发布。
'''+"'''\n"+a[end:]
a=a.replace("original_long_video_preserved=True,original_sha256=original_sha", "original_long_video_preserved=True,original_sha256=original_sha,previous_90_second_video_preserved=hashlib.sha256(Path(json.loads((V/'preservation.json').read_text(encoding='utf8'))['original']).read_bytes()).hexdigest()==json.loads((V/'preservation.json').read_text(encoding='utf8'))['sha256']")
(R/'tools/audit-eight-stage-short-v2.py').write_text(a,encoding='utf8')
principles=(R/'verification-v045/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
handoff='''# 八关 90 秒视频：并肩协作文案重剪 v2

## 本轮要求与落地

删除不舒服、再聊一轮、制作流程与工具品牌说明。只讲 AI 伙伴、并肩协作与童年心愿；以游戏动作开场，画面标题“把童年，重新玩一次”，八关逐步推进到异形巢穴，结尾邀请观众说童年心愿。保持横版 1920×1080、30fps、90 秒，沿用此前完全合成的温柔女声音色，逐段重新生成旁白、字幕和混音。不能保证实际平台完播率。

## 来源与边界

素材是已有 v036 PC 实际运行录像的八关分段节选，非连续完整通关，非当前 v045 的新画面展示，非安卓真机录像。保持完整游戏画面的原比例，不以静态图冒充实录。旁白不讲解制作技术，不提工具品牌，也不编造评论区提问或回答。旧 90 秒及长版视频、源素材与游戏包保留。本轮仅制作本地视频，不修改游戏或对外发布。

配音继续通过原有 ZipVoice 服务生成，参考是项目已有纯合成 Serena 女声，不使用真人声纹。原始 WAV、生成事件与设置在 voice/report.json。技术音频检查与抽帧检查不等同用户认可听感或完整艺术验收。

## 复现

准备：tools/prepare-eight-stage-short-v2.py；生成：tools/make-eight-stage-voice.py --project video/eight-stage-short-v2；剪辑：tools/compose-eight-stage-short-v2.py；检查：tools/audit-eight-stage-short-v2.py。脚本全部在本端口目录内。生成中与失败状态不得盲目重复提交；先确认收据。

## 高清重制不可变原则（每份交接继续保留）
'''+principles
(V/'HANDOFF.md').write_text(handoff,encoding='utf8')
print('Prepared isolated v2 scripts and full handoff principles.')
