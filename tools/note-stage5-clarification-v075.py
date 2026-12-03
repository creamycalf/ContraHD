from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
replacements={
 '已向用户异步询问其所指视频和时间点，尚未获得回答，不能声称所有可能的缺失报告均被复现或修复。':'用户随后澄清为“出现一下又消失”，而非整场未显示；这与已核对的原生瞬移/擦除/重新出现过程一致。保留原版机制，不据此声称其他尚未定位的显示问题均已排除。',
 '具体缺失报告仍等待用户提供位置，不改原生显示/擦除时机。':'用户已澄清为“出现一下又消失”，与本片核对的原生瞬移过程一致，不改原生显示/擦除时机。',
 'exact reported missing segment still unconfirmed.':'user subsequently clarified that it appears then disappears, consistent with the audited native teleport/erase/reappearance cycle.',
 'asked for exact missing segment, no reply yet, do not claim every missing report resolved.':'user clarified it appears then disappears, consistent with the audited native teleport cycle; retain native timing.',
 'Stage5 missing-report location still awaits user clarification; native teleport/erase timing unchanged.':'User clarified stage5 appears then disappears, consistent with the audited native teleport/erase/reappearance cycle; native timing unchanged.'
}
for rel in ['AGENTS.md','verification-v075/HANDOFF.md','video/eight-speedrun-v075/HANDOFF.md','video/eight-speedrun-v075/visual-review.json','tools/handoff-visual-v075.py','tools/finalize-visual-v075.py']:
 p=R/rel;text=p.read_text('utf8')
 for old,new in replacements.items():text=text.replace(old,new)
 p.write_text(text,encoding='utf8')
(R/'verification-v075/user-clarification.json').write_text(json.dumps({'date':'2026-12-01','userAnswer':'出现一下又消失','finding':'Consistent with previously audited native Boss teleport/erase/reappearance cycle. No gameplay or display timing change authorized or made.','packageAndVideoUnchanged':True},ensure_ascii=False,indent=2),encoding='utf8')
print('Stage5 clarification recorded; game and media unchanged.')
