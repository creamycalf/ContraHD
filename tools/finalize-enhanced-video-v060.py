from pathlib import Path
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];V=R/'video/enhanced-v060';D=R/'dist/video-enhanced-v060'
audit=json.loads((V/'edit/audit.json').read_text(encoding='utf8'));delivery=json.loads((V/'edit/delivery.json').read_text(encoding='utf8'));assert audit['passed']
sources={i:json.loads((V/f'source/stage{i}-recording.json').read_text())for i in [1,2]}
assert all(r['completed']and r['initialLives']==3 and not r['final']['gameOver']for r in sources.values())
zipfile=R/'dist/ContraHD-PC-v060.zip';release=json.loads((R/'verification-v060/release.json').read_text())
with zipfile.open('rb')as f:assert hashlib.file_digest(f,'sha256').hexdigest()==release['sha256']
principles=(R/'verification-v060/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
handoff='''# v060 从主菜单到第二关的画面增强实录

2026-11-29，用户要求重新录制初始界面至第一、二关结束，并构思分享文案。延续横版、温柔清晰女声与“和AI并肩协作、完成童年想法”的方向，交付90秒分享版及两关完整分关实录。未使用“哪里不舒服、再聊一轮、搭背景、组图、原版一点不动”等旧文案，不提工具品牌。开场为：“小时候只想着通关，长大后，我想把它重新做出来。这一次，我的队友是AI。”

实际素材来自已交付PC v060包的运行渲染。菜单与蓝色人物选择为实际窗口操作捕获；第一关从原生关卡起点存档加载后回放已验证的控制器输入，第二关从原生关卡入口状态独立录制。两关各初始三条命，第一关通关剩一条、第二关剩两条，保留实际死亡；没有战斗中补命、锁血、传送、改武器/敌人/碰撞。第二关先在离线状态回滚搜索中规划输入，再在录制实例里不回滚地完整回放，原生阶段递增确认真实击败关底。本片是分关录制/输入回放，不能宣传为从新建战役一路连续两关无剪辑通关或手机实录。

两关战斗素材保持正常60原生帧/秒，视频取30帧/秒。完整版保留两关战斗、胜利及出口移动，剪掉原生结束后已有授权跳过的过场/加载尾段；90秒版另取分段节选，末尾四秒冻结来自最后实录画面。无AI生成的假战斗、替换的关底结果或后期新增假游戏特效。录制用途的入口状态加载/镜头编辑须与运行中的控制器推进区分。首帧原生存档显示和旧局部贴图问题未在本轮修复，不以监测字段或本次视频检查代表全部美术已通过。

声音：使用当前包内片头、关卡、Boss和胜利音乐，在记录的原生帧/音轨事件处重建混音；原生APU音效来自录制回调，为同步帧时间做轻微保调时长校准。音轨重建及旁白是后期制作，不称系统声卡原封不动实收。沿用先前完全合成的女声参考，通过ZipVoice生成七段约51秒普通话旁白，无真人声纹，视频注明合成女声。声音技术检查与用户实际听感验收分开。

完整文案与段落收据：narration.json、voice/report.json；实际帧、阶段/生命/音轨标记与输入SHA在source/stage1-recording.json和stage2-recording.json；离线路线在source/stage2-route-fast.json。compose-enhanced-v060.py保存镜头/文案安排，edit/delivery.json和audit.json保存输出哈希、规格及解码检查。完成两份视频全帧解码、1920×1080/30fps、90秒长度/全片长度、持续黑帧和音频峰值检查；edit/contact-sheet.jpg供画面复核。没有发布视频。

本轮修改仅视频及录制/剪辑/检查工具，PC v060压缩包SHA与原release.json一致，原包、音乐、素材、旧视频与用户存档保留。最新生命/续关规则继续按v059授权执行。以下完整不可变原则继续保留。

## 高清重制不可变原则（每份交接继续保留）'''+principles
(V/'HANDOFF.md').write_text(handoff,encoding='utf8');(D/'交接说明.md').write_text(handoff,encoding='utf8')
(D/'观看说明.txt').write_text('画面增强版：和AI并肩-画面增强版-90秒.mp4\n完整分关实录：从主菜单到第二关-完整分关实录.mp4\n横版1920×1080，30fps，温柔合成女声。菜单操作及两关画面来自PC v060实际运行，分关录制/控制器输入回放，非连续新建战役通关、非手机实录。完整版仅衔接掉过场等待；90秒版为节选，结尾4秒为实录定格。旁白文案及SRT字幕同目录。\n',encoding='utf8')
shutil.copy2(V/'edit/audit.json',D/'成片检查.json')
agents=R/'AGENTS.md';agents.write_text('2026-11-29 v060两关视频：重新录制已交付PC v060菜单及第一/二关，正常三命、控制器输入回放，分别通关；分关素材非连续新建战役通关。交付横版90秒分享版及完整分关实录，温柔合成女声，文案讲与AI并肩和童年想法。全片解码/黑帧/峰值及联系图复核，听感待用户；游戏包SHA不变，旧素材/视频/存档保留，未发布。完整最新原则与真实边界见video/enhanced-v060/HANDOFF.md。\n\n'+agents.read_text(encoding='utf8'),encoding='utf8')
root=R/'HANDOFF.md';root.write_text(root.read_text(encoding='utf8')+'\n\n---\n\n'+handoff,encoding='utf8')
print(json.dumps(dict(files=[r['file']for r in delivery['results']],durations=[r['seconds']for r in delivery['results']],passed=True),ensure_ascii=False),flush=True)
