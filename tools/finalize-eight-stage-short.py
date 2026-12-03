from pathlib import Path
import json,shutil,hashlib
R=Path(__file__).resolve().parents[1];V=R/'video/eight-stage-short';D=R/'dist/video-eight-stage-90s'
q=V/'audit/report.json';a=json.loads(q.read_text(encoding='utf-8'))
assert a['passed'] and a['decoded_frames']==2700 and a['original_long_video_preserved']
m=json.loads((D/'制作清单.json').read_text(encoding='utf-8'));p=Path(m['file'])
assert hashlib.sha256(p.read_bytes()).hexdigest()==a['sha256']==m['sha256']
# Called only after the actual generated chapter contact sheet has been viewed.
a.update(chapter_contact_visually_reviewed=True,visual_review_scope='Ten chapter stills and the opening frame; no text clipping, stretched framing or subtitles over the gameplay rectangle observed. Full export decoded separately. This is not user acceptance of voice or art.')
q.write_text(json.dumps(a,ensure_ascii=False,indent=2),encoding='utf-8')
handoff=V/'HANDOFF.md';text=handoff.read_text(encoding='utf-8')
if '## 最终导出检查' not in text:
    text+='\n\n## 最终导出检查\n\n'
    text+=f'实际导出 {a["duration"]:.2f} 秒，1920×1080、30fps，完整解码 2700 帧，无解码错误。文件 {p.stat().st_size:,} 字节，SHA256 为 `{a["sha256"]}`。'
    text+=f'混音综合响度 {a["audio_loudness"]["input_i"]} LUFS、真峰值 {a["audio_loudness"]["input_tp"]} dBTP；十段旁白全部在本段结束前留出余量。'
    text+='已查看十个章节联系表与开头画面，无文字裁切、拉伸或字幕压住游戏区域的可见问题；另外生成全部转场前后抽帧。旧 196 秒成片哈希保持一致。技术检查和抽帧审阅不代表用户已认可配音听感或全关美术。\n'
    handoff.write_text(text,encoding='utf-8')
root=R/'HANDOFF.md';old=root.read_text(encoding='utf-8')
if '# 八关开发实测：90 秒横版重剪' not in old:root.write_text(old+'\n\n'+text,encoding='utf-8')
legacy=R/'video/eight-stage-dev/HANDOFF.md';old=legacy.read_text(encoding='utf-8')
if '## 后续 90 秒重剪' not in old:
    legacy.write_text(old+'\n\n## 后续 90 秒重剪\n\n用户在 2026-11-25 要求更短的成片和新文案，已另行交付 `dist/video-eight-stage-90s`，交接见 `video/eight-stage-short/HANDOFF.md`。本目录的旧长片、文案和配音原件保留，不覆盖历史结果；以上全部原则与 99 命唯一例外继续适用。\n',encoding='utf-8')
shutil.copy2(handoff,D/'交接说明.md');shutil.copy2(q,D/'检查报告.json')
print(json.dumps(dict(complete=True,seconds=a['duration'],bytes=p.stat().st_size,sha256=a['sha256']),ensure_ascii=True))
