from pathlib import Path
import json,time
R=Path(__file__).resolve().parents[1];V=R/'video/eight-clear-v072';p=V/'delivery-final.json'
while not p.exists():time.sleep(3)
j=json.loads(p.read_text('utf8'));assert j['decodePassed'] and len(j['stages'])==8 and all(r['completed'] and r['audioNativeSamplesMatched']for r in j['stages'])
old=(V/'HANDOFF.md').read_text('utf8');principles=old[old.rfind('\n## 高清重制不可变原则'):]
text=f'''# 八关游戏通关实录：已完成

用户要求整体八关游戏实录，不加其他内容。最终文件：`{j['file']}`。时长 {j['duration']:.2f} 秒，1920×1080，30fps，文件大小 {j['bytes']} 字节，SHA256 `{j['sha256']}`。实际游戏速度1倍，保留原画比例及左右黑边；只有游戏画面、游戏原生音效和当前包内音乐，没有旁白、额外字幕或包装片头片尾。游戏内已有结尾和制作人卡保留。

八关分别从真实关卡入口进行控制器输入回放，再按1–8顺序合成；不是一次连续新建战役、不是人工手打的竞速纪录。前两关原生3命入口，其余关卡使用用户授权99命测试入口。死亡和分数加命照常计算，不逐帧补命，不改HP、武器、敌人、地图、碰撞或阶段触发。八关均在原生核心中击败Boss并推进下一关；第八关进入原生结尾。规划搜索可以回滚，录制实例只向前执行最终输入。

## 来源与音画

画面由已交付PC v072实际高清渲染生成，v073仅增加秘籍/改键，录制未改游戏包。移动规划参考 Mars608 与 aiqiyou 的 Contra Japan 单人TAS（https://tasvideos.org/4623M）；仅使用公开FM2输入数据，未取用原站视频或音频。本地核心随机数不同，路线经过原生控制器重新规划。出处写入成片元数据，无屏幕叠加。

音频为同步的原生APU采样及游戏内v060改编曲，按实际音乐事件/循环/偏移对齐。后期发现固定原生音量不符合游戏混音政策，已通过独立只读回放重建音效活动，匹配原生采样数，再按游戏0.24背景/0.72音效/0.10特殊曲/1.0原版回退及20毫秒过渡还原；改编曲增益0.70。最终逐关防削波归一化，原始固定音量版和所有素材仍保留。

## 验证与边界

source/stageN-recording.json 八份报告均completed=true，无生命耗尽，绘制只读抽查和WebGL检查均通过；source/audio-native-gain-N.json 完整原生回放与录制的采样数逐关匹配。原合成视频完整解码通过，最终版视频流SHA与完整解码版一致；新容器和新音轨解码、分辨率/帧率/时长检查通过。八关及结尾画面抽查完成。技术音频同步和峰值已检查，不冒称人工完整听审。

游戏现存美术问题仍按实况保留。例如第六关Boss战抽查仍观察到人物边缘分片，此轮录制没有修补游戏，也不声称全关贴图问题清零。用户可用本视频继续检查游戏。没有新增安卓包、没有发布/上传，不读取或修改玩家真实存档。所有录制和检查使用隔离profile，旧包、原画、旧视频、音乐和存档保留。

最终交付机器报告为 delivery-final.json；较早 delivery.json 是固定音量原合成版，仅用于已解码视频流对照，不应作为最终链接。重建工具：record-all-clear-v072.py、compose-clear-v072.py、audit-audio-native-v072.cjs、finalize-eight-audio-v072.py。
'''
(V/'HANDOFF.md').write_text(text+principles,encoding='utf8')
summary='2026-11-30 video v072 complete: eight native stage clears recorded separately and concatenated in order; controller replay, game visuals/audio only, no added voice/subtitles/intro. Final dist/video-eight-clear-v072/魂斗罗HD-八关游戏通关实录.mp4; delivery-final.json verifies native audio sample identity, actual game gain policy, unchanged fully decoded video stream, container/audio decode and duration. Original3-life first two entries, authorized99 for later six; no full continuous campaign or human speedrun claim. Existing visual defects remain visible. Full principles/sources/boundaries video/eight-clear-v072/HANDOFF.md. PC v073 cheat and key customization unchanged.\n\n'
a=R/'AGENTS.md';s=a.read_text('utf8');a.write_text(summary+s,encoding='utf8')
print('FINAL HANDOFF READY',j['duration'],j['file'],flush=True)
