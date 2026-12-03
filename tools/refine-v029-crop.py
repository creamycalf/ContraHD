from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1]
old=R/'dist/v029-previews/stage-1-playtest.mp4';evidence=R/'verification-v029/rejected-clamped-preview.mp4'
if old.exists() and not evidence.exists():shutil.copy2(old,evidence)
old=R/'verification-v029/capture-forest.png';evidence=R/'verification-v029/rejected-clamped-forest.png'
if old.exists() and not evidence.exists():shutil.copy2(old,evidence)
for name in ['AGENTS.md','HANDOFF.md','tools/prepare-v029.py','tools/finalize-v029.py']:
    p=R/name;t=p.read_text(encoding='utf-8').replace('76%','66%').replace('*.76','*.66')
    p.write_text(t,encoding='utf-8')
note='\n\nv029 视觉复查修正：棕榈林深坑曾因远景高度仅156原生像素，底行被CLAMP延伸成竖条。第一关改为232原生像素覆盖；取景收紧至原件上部66%，排除近岸和河面。保留原地形保护，未使用会挖空岩体的全列取消方案。初版录像和缺陷静帧作为 rejected-clamped 证据保留；最终录像及试玩包需重新导出并核对。\n'
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name;t=p.read_text(encoding='utf-8')
    if 'v029 视觉复查修正：' not in t:p.write_text(t+note,encoding='utf-8')
print('Updated crop documentation and preserved the rejected preview.')
