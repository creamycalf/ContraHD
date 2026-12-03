from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];V=R/'video/eight-speedrun-v074';S=V/'source'
d=json.loads((V/'delivery.json').read_text('utf8'))
review=json.loads((V/'visual-review.json').read_text('utf8'))
assert d['decodePassed'] and d['fps']==60 and d['controllerAssisted'] and len(d['stages'])==8
assert review['openingShotReviewed'] and review['bossShotsReviewed'] and review['endingReviewed']
for stage in range(1,9):
 r=json.loads((S/f'stage{stage}-recording.json').read_text('utf8'))
 assert r['completed'] and r['nativeCpuMatched'] and r['encodedPackets']==r['outputFrames'] and r['fps']==60
p=V/'HANDOFF.md';text=p.read_text('utf8')
text=text.replace('# 射击可见性与速通复核 v074（进行中，未交付新的八关成片）','# 八关60帧视频 v074（技术交付完成，等待用户观看反馈）',1)
head,tail=text.split('\n\n后台：',1);_,tail=tail.split('\n\n',1)
summary=f"""最终输出：{d['file']}，{d['duration']}秒，1920×1080 / 60fps，{d['bytes']}字节，SHA256 {d['sha256']}。八关连续原生按键路线，分关执行同一条连续路线的实际前向采集后合并；正常游戏速度，省略自动入/出关帧，保留原生结尾至字幕开始。仅游戏画面与现有游戏原声/摇滚配乐，无旁白、附加字幕或贴片。完整音视频解码通过，所有关卡原生声采样数、CPU终态、输出包数及每个时间戳均通过。控制器脚本辅助路线，不是人工手打或世界纪录。

最终音轨先拼接PCM再连续编码AAC，避免独立AAC首尾延迟造成的拼接时间戳警告；最终final.log无Non-monotonic DTS，旧排查日志保留。

画面复核：开头真实飞行子弹、第一/三/六/七/八关Boss射击和原生直升机结尾已查看；证据 visual-review-contact.png、visual-review.json。新版已知Boss核对在 source/new-route-boss-shooting.json：第一关32次、第六关87次、第七关32次逐点扣血。本次解决开头射击可见性及固定隔帧采样，不声称每颗贴身子弹都有飞行距离，也不声称既有所有贴图/人物分片已修复。用户尚未验收新版成片。

规划、审核、录制与合并工具及中间数据全部保留，前述在进行中的记录为排查历史。"""
text=head+'\n\n'+summary+'\n\n'+tail;p.write_text(text,encoding='utf8')
p=R/'AGENTS.md';old=p.read_text('utf8');rest=old.split('\n\n',1)[1]
top=f"2026-12-01 v074 VIDEO COMPLETE (user review pending): dist/video-eight-speedrun-v074/ContraHD-8-stage-speedrun-60fps.mp4, {d['duration']}s / 1080p60, full decode passed. All eight native stages continuously audited from normal three initial lives, then captured in stage segments with every native frame and matching CPU state. Opening actual shot moved earlier; native Boss damage/HP/weapons unchanged. Controller-script assisted, never claim manual play, a world record, complete art repair, or user acceptance. No new package/ROM/art/music/save changes; old rejected v072/v073 videos retained. Full evidence and inherited principles: video/eight-speedrun-v074/HANDOFF.md."
p.write_text(top+'\n\n'+rest,encoding='utf8')
print('FINALIZED',d['file'],d['duration'])
