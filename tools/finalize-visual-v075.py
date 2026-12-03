from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];Q=R/'verification-v075';V=R/'video/eight-speedrun-v075';d=json.loads((V/'delivery.json').read_text('utf8'));z=json.loads((Q/'release.json').read_text('utf8'))
assert d['decodePassed'] and d['fps']==60 and d['nativeAudioIdentical'] and z['crcPassed'];assert json.loads((V/'visual-review.json').read_text('utf8'))['reviewed']
for mode in ['source','package']:
 j=json.loads((Q/f'{mode}-report.json').read_text('utf8'));assert not j['paintWrites'] and not j['glErrors'] and not j['consoleErrors'];assert all(j[f'cpuMatched{s}'] for s in [5,6,7])
for stage in [6,7]:
 j=json.loads((V/f'source/stage{stage}-recording.json').read_text('utf8'));assert j['nativeCpuMatched'] and j['encodedPackets']==j['outputFrames'] and j['completed']
assert json.loads((Q/'executable-final/pc-verification.json').read_text('utf8'))['passed']
status=f"""最终状态：新电脑版及ZIP已完成，ZIP {z['bytes']}字节，SHA256 {z['sha256']}，CRC检查通过。新版完整八关视频 {d['file']}，{d['duration']}秒，1080p60，{d['bytes']}字节，SHA256 {d['sha256']}，完整音视频解码及最终画面取样检查通过。第六、七关为新包真实逐帧重录，分别4084/4693个输出与编码包，原生音频与v074逐字节相同；其余六关视频和全部游戏音轨沿用v074，不声称八关美术全部重新录制或所有历史缺陷已修复。原生输入链、Boss血量/伤害/AI/碰撞/生命规则不改，仍为按键脚本辅助路线。

第五关提供无字幕/解说的15.43秒游戏原声核对片段 dist/video-eight-speedrun-v075/Stage5-Boss-proof.mp4，直接取自当前v074第五关89秒至关卡结束。它显示大Boss本体及原版瞬移隐去过程；用户已澄清为“出现一下又消失”，与本片核对的原生瞬移过程一致，不改原生显示/擦除时机。最终取样证据 video/eight-speedrun-v075/final-review.png、visual-review.json；游戏同帧前后对照 verification-v075/before-after.png。用户美术/听感/新版视频验收仍待反馈，没有外部发布。"""
for p in [Q/'HANDOFF.md',V/'HANDOFF.md']:
 text=p.read_text('utf8');text=text.replace('# v075：机械 Boss 可读性与刺墙破坏状态','# v075：机械 Boss 与刺墙修复已交付（用户验收待定）',1)
 a=text.index('新视频：正在');b=text.index('\n\n',a);text=text[:a]+status+text[b:];p.write_text(text,encoding='utf8')
p=R/'AGENTS.md';text=p.read_text('utf8');text=text.split('\n\n',1)[1];p.write_text('2026-12-01 v075 COMPLETE (user review pending): PC dist/ContraHD-PC-v075-99Lives/ContraHD.exe and ZIP ready/CRC passed. Mechanical Boss authored steel/red material visibly brighter with alpha/poses/native flash timing retained; stage7 native CHR now removes destroyed baked spike walls and uses live floor states, while intact walls remain identical. Stage5 Boss is present in v074 at about5:31; proof clip provided, original teleport/erase retained, user subsequently clarified that it appears then disappears, consistent with the audited native teleport/erase/reappearance cycle. New 580.8s 1080p60 eight-stage movie dist/video-eight-speedrun-v075/ContraHD-8-stage-speedrun-60fps.mp4 replaces stages6/7 with actual new-package recordings, retains other six and exact native audio. Full decode, source/package actual stages5-7 CPU/read-only draw checks and EXE13 checks passed; controller-script assisted, no manual/world-record/full-art-acceptance claim. Old packages/videos/art/music/ROM/saves and942 old game files preserved; default99 testing/30-code/keys/challenge unchanged. Full principles: verification-v075/HANDOFF.md.\n\n'+text,encoding='utf8')
print('FINALIZED',d['file'])
