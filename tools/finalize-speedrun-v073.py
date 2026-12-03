from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
d=json.loads((R/'video/eight-speedrun-v073/delivery.json').read_text('utf8'))
assert d['decodePassed'] and d['continuousNativeRoute'] and len(d['stages'])==8 and all(r['deaths']==0 for r in d['stages'])
p=R/'AGENTS.md';text=p.read_text('utf8')
prefix='2026-12-01 v073 SPEEDRUN COMPLETE:'
if not text.startswith(prefix):
 line=f"{prefix} New video dist/video-eight-speedrun-v073/ContraHD-8-stage-speedrun.mp4, {d['duration']:.2f}s / 1920x1080 30fps, eight native stages cleared in one audited zero-death controller route, normal initial 3 lives and legitimately acquired spread/rapid carried forward. Stage captures concatenated at normal game speed; only automatic entry/exit scenes omitted, game ending retained; game visuals/audio only, no voice or added overlays. Full decode passed, SHA256 {d['sha256']}. Reference FM2 used for input planning only; not a human-play/world-record claim. Old rejected v072 video, PC v073 package, ROM, art, music and actual saves unchanged. Existing rare clipped-pose render fallbacks retained and documented, not declared repaired. Full principles and evidence: video/eight-speedrun-v073/HANDOFF.md.\n\n"
 p.write_text(line+text,encoding='utf8')
print(d['file'],d['duration'],d['bytes'])
