"""Finalize after inspecting the actual exported chapter sheet and first frame."""
from pathlib import Path
import json, hashlib, shutil, re, subprocess
import imageio_ffmpeg
R=Path(__file__).resolve().parents[1]
V=R/'video/eight-stage-short-v2'; D=R/'dist/video-eight-stage-90s-v2'
a=json.loads((V/'audit/report.json').read_text(encoding='utf8'))
m=json.loads((D/'制作清单.json').read_text(encoding='utf8'))
assert a['passed'] and a['decoded_frames']==2700 and a['previous_90_second_video_preserved']
assert a['sha256']==m['sha256']==hashlib.sha256(Path(m['file']).read_bytes()).hexdigest()
old=json.loads((R/'video/eight-stage-short/audit/report.json').read_text(encoding='utf8'))
assert a['source_scene_hashes']==old['source_scene_hashes']
text=(D/'90秒字幕.srt').read_text(encoding='utf8')
for s in ['不舒服','再聊一轮','不满意','拆问题','豆包','怎么做的','搭背景','组图','保留原版']:
    assert s not in text,s
subs=re.findall(r'(\d\d):(\d\d):(\d\d),(\d\d\d)',text)
times=[int(h)*3600+int(m)*60+int(s)+int(ms)/1000 for h,m,s,ms in subs]
assert times and all(0<=x<=90 for x in times)
assert all(times[i+1]>=times[i] for i in range(len(times)-1))
scan=subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-i',m['file'],'-an','-vf','blackdetect=d=0.25:pic_th=0.98:pix_th=0.06','-f','null','-'],capture_output=True,text=True,encoding='utf8',errors='replace',check=True)
(V/'audit/blackdetect.log').write_text(scan.stderr,encoding='utf8')
assert not re.search(r'black_start:',scan.stderr),'Inspect sustained black frames before finalizing'
a.update(chapter_contact_visually_reviewed=True,opening_frame_visually_reviewed=True,visual_review_scope='Actual ten exported chapter stills and first frame; no observed overlay clipping or aspect stretch. Not a full artistic or voice acceptance.',source_scenes_unchanged=True,subtitle_times_valid=True,no_black_segments_over_quarter_second=True)
(V/'audit/report.json').write_text(json.dumps(a,ensure_ascii=False,indent=2),encoding='utf8')
handoff=V/'HANDOFF.md'; h=handoff.read_text(encoding='utf8')
if '## 最终导出检查' not in h:
    h+=f'\n\n## 最终导出检查\n\n成片实际时长 {a["duration"]:.2f} 秒，1920×1080、30fps，完整解码 2700 帧，无解码错误。综合响度 {a["audio_loudness"]["input_i"]} LUFS，真峰值 {a["audio_loudness"]["input_tp"]} dBTP；无超过 0.25 秒的整屏黑场，字幕时间均在片内，旁白没有越过章节结尾。已查看十段实际导出抽帧与开头画面，未见排版裁切或比例拉伸。旧 90 秒视频、长片和八关源录像哈希保持不变。\n\nSHA256：`{a["sha256"]}`。技术与抽帧检查不代表用户已认可配音或美术，未对外发布。\n'
    handoff.write_text(h,encoding='utf8')
shutil.copy2(handoff,D/'交接说明.md');shutil.copy2(V/'audit/report.json',D/'检查报告.json')
root=R/'HANDOFF.md'; previous=root.read_text(encoding='utf8')
if '# 八关 90 秒视频：并肩协作文案重剪 v2' not in previous:
    root.write_text(previous+'\n\n'+h,encoding='utf8')
agents=R/'AGENTS.md'; previous=agents.read_text(encoding='utf8')
note='2026-11-26 八关视频 90 秒 v2：按用户要求删除不舒服、再聊一轮、开发流程与工具品牌话术，围绕与 AI 并肩协作和童年心愿。新开场动作组合，八关逐步推进，重配温柔合成女声与字幕。交付 dist/video-eight-stage-90s-v2/和AI并肩-八关90秒横版女声.mp4，来源仍为 v036 PC 实际运行分关节选，非连续完整通关，非 v045 新画面或安卓实录。未修改游戏，旧视频、素材、包与存档保留，未发布。新交接 video/eight-stage-short-v2/HANDOFF.md 含完整原则与 99 命唯一例外。\n\n'
if '八关视频 90 秒 v2：' not in previous:
    agents.write_text(previous.replace('# 高清重制的不可变原则\n\n','# 高清重制的不可变原则\n\n'+note,1),encoding='utf8')
print(json.dumps(dict(complete=True,file=m['file'],seconds=a['duration'],sha256=a['sha256'],bytes=Path(m['file']).stat().st_size),ensure_ascii=True))
