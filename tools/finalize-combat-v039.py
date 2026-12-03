from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v039';P=R/'dist/ContraHD-PC-v039'
d=json.loads((Q/'delivery.json').read_text(encoding='utf-8'));assert d['passed'] and d['packageUIStartPassed']
assert d['candidate']['nativeMismatch']==d['candidate']['paintMutations']==d['candidate']['glErrors']==0
assert d['artFilesUnchanged']==241
latest=(R/'pc-app/combat-shapes-v039.js').stat().st_mtime
for mode in ['effects','targets','focused','ui','package-ui']:
    assert (Q/f'{mode}-report.json').stat().st_mtime>=latest,mode+' report is stale'
d.update(visuallyReviewed=True,visualReviewScope='Viewed actual same-frame fire/ring alpha composites, full Boss frame comparisons and eight-stage recorded-frame contact. Other late-stage states remain outside this inspection.',defaultLauncherUpdated=True)
(Q/'delivery.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf-8')
p=Q/'HANDOFF.md';text=p.read_text(encoding='utf-8')
if '## 最终结果' not in text:
    text+='\n\n## 最终结果\n\n'
    text+=f'八关 v038 基线输入共 {d["baseline"]["inputFrames"]:,} 帧，实际状态对照检查点 {d["baseline"]["pairedCheckpoints"]:,} 个；v039 针对性复测输入 {d["candidate"]["inputFrames"]:,} 帧、状态对照检查点 {d["candidate"]["pairedCheckpoints"]:,} 个。检查点原生差异、绘制修改和 WebGL 错误均为 0。'
    text+='代码 58 消散帧在同一真实状态下，alpha 大于 32 的像素从 0 恢复为 651；测试的五个真实火团／圆环姿态均未越出原生包围矩形，居中实体火团的像素统计保持一致。'
    text+='241 个既有画稿文件逐项哈希与 v038 包相同，原生核心／ROM 及动作匹配相关文件未修改。源页面与实际打包页面均经鼠标事件启动，开局为 98 条备用生命。\n\n'
    text+='已查看火团／圆环实际同帧透明对照、Boss 画面与八关抽帧。旧包和旧视频保留，默认电脑启动入口指向 v039；原版精灵容量导致的密集人群分片仍存在，未宣称已解决全部贴图问题或用户美术验收。手机包未更新。\n'
    p.write_text(text,encoding='utf-8')
root=R/'HANDOFF.md';old=root.read_text(encoding='utf-8')
if '# v039 共用爆炸扩散形状与八关回查' not in old:root.write_text(old+'\n\n'+text,encoding='utf-8')
shutil.copy2(p,P/'交接说明.md');shutil.copy2(Q/'delivery.json',P/'修正版检查.json')
print(json.dumps(dict(complete=True,version='v039',package=str(P),candidateInputFrames=d['candidate']['inputFrames'],pairedCheckpoints=d['candidate']['pairedCheckpoints']),ensure_ascii=True))
