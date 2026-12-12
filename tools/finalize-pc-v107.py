from pathlib import Path
import json,hashlib,shutil,zipfile
R=Path(__file__).resolve().parents[1];O=R/'dist/ContraHD-PC-v107-Full';S=O/'resources/app';Q=R/'verification-current'
def finalize():
 j=json.loads((Q/'v107-full-integration-r3/report.json').read_text());b=json.loads((Q/'v107-full-regression/report.json').read_text());fx=json.loads((Q/'v107-full-fx-proof-r2/report.json').read_text())
 text='''# PC 完整版 v107 交接（2026-12-12）
版本 0.107.0，按本次明确授权出包；不是七门槛通过声明。未 push，未提交图片/ROM；旧包保留。未改玩法、Claude 文件或检查阈值。

构建：`py -3 tools/build-pc-v107.py`。本机 python 命中 Windows 空别名，使用 py -3。首次构建在 utf8-sig 无效编码处失败，修成 utf-8-sig 后补全本次新目录，未删除、移动或重拷旧包。脚本拒绝对已存在的输出目录重跑。
归档：`py -3 tools/finalize-pc-v107.py`，zip 独占创建，拒绝覆盖。

文件：dist/ContraHD-PC-v107-Full/ContraHD.exe；resources/app/game 下 pc-app、playtest、art 全量来自当前工作区。只继承 v104 Electron 外壳，game 没有继承旧包。9307 项逐文件 SHA256 对比无差异（入口两个 HTML 除外，仅注入默认开关和版本文案）；完整文件清单见 resources/app/v107-source-manifest.json 与 package-files.json。
入口脚本 src 列表与当前 preview 完全一致，保留未提交 preview、surface-detail 改动。默认 CONTRA_NEW_ART_TRIAL_DEFAULT、CONTRA_WIDE_LAYOUT_DEFAULT、CONTRA_PC_FULL_ATLAS=true；新档默认 stretch，original 可切换。第一关 r6，其他关现有画稿。Claude 的 fx-claude.js 及九项指定资源完整原样复制；stage6-fx.json 排除。独立存档 ContraHD-PC-v107-Full。PC-README.txt 为本包说明，继承外壳中的旧版说明仅属历史。

验证均使用发布目录 exe / game 文件；未用开发预览替代。
- 原版 tools/release-smoke-v106.cjs：失败。第一关 uniformOriginalArtStages 为 undefined，不满足历史 [1,8] 断言；未删断言，报告 v107-full-v106-smoke/report.json。
- tools/release_seven_gates.py：直接运行包内复制的原脚本，退出 1。七项全未通过，见下表；未改 releaseAllowed 或阈值。
'''
 gates=json.loads((R/'docs/SEVEN_GATES.json').read_text(encoding='utf8'))
 text+='\n|门槛|结果|\n|---|---|\n'+''.join('|'+g['name']+'|未通过|\n' for g in gates['gates'])
 text+='''
八关练习菜单 1920×1080 stretch：各开场+1800帧普通输入推进各一张，共16张；第1/3关 original 各一张。均是包内 exe。报告 v107-full-integration-r3/report.json，联系表 contact-full.jpg。自动输入推进不等于关卡中段：第3关镜头仍在 y=1920；第2/4关仍是初房间；其余关的横向原点见表，也不能据此宣称各关完整中段验收。第2/4关第一张包含原生入场黑屏过渡，后续房间正常，有补拍 fx-proof。截图未见全屏资源丢失；第1关已知黑块/重影仍保留，不能宣称无黑块、无错位。original 第1关有侧边留白；第3关背景抽查仍铺宽，原比例背景一致性待复核。
'''
 text+='\n|关|推进原点|Claude audit|GL / 页面错误|\n|---|---|---|---|\n'
 for c in j['cases']:
  if c.get('point')=='progress':text+=f"|{c['requestedStage']}|{c['origin']}|stage={c.get('fx',{}).get('stage')}, drawn={c.get('fx',{}).get('drawn')}|{c['gl']} / {len(c['pageErrors'])}|\n"
 text+='\n第6～8关没有 Claude handler，audit 是第5关的旧值，不能作这些关动效证据。第1关开场 crowns=3；第2/4关推进 barriers=2 drawn=true；第3/5关 drawn=true。全部 fxError=null。补拍第1/2关两个相邻时刻图片；直接连续 c.start 切到第3关两次等待不完成，停止补拍，此工具路径有问题；不等于菜单进关失败（八关菜单路径已完成）。第3/4/5关未取得补拍差分，动效只以最终八关 audit 和截图为依据；未对主观视觉品质宣称通过。包内没有临时关闭 Claude。\n'
 text+=f"\n第一关从头普通按键寻路：BossReached={b['bossReached']}，BossDefeated={b['bossDefeated']}；共 {len(b['marks'])} 次采样，最后状态 {b['marks'][-1] if b['marks'] else None}。没有注入位置、生命或敌人状态；寻路预测只在独立模拟器中进行。自身存档读取验证：{json.dumps(b.get('saveLoad'),ensure_ascii=False)}。Boss 标志检测未命中，但路线记录到 x=3072 后自然进入第2关，证明第1关自然过关；缺少战斗阶段截图，标志结果保留不篡改。节奏和判定尚未经人工全程对照。\n"
 text+='\n|关|10秒显示回调平均ms|最差ms|\n|---|---|---|\n'
 for c in j['cases']:
  if 'performance' in c:text+=f"|{c['stage']}|{c['performance']['averageMs']:.3f}|{c['performance']['worstMs']:.3f}|\n"
 text+='\n显示器约120Hz，以上为实际 RAF 回调间隔，不能冒称60fps游戏帧。隐藏窗口 r2 出现约1000ms回调，废弃。另测游戏 tick（目标60fps，每关10秒，含游戏及渲染调用）：\n'
 text+='\n|关|tick耗时平均/最差ms|tick间隔平均/最差ms|\n|---|---|---|\n'
 for c in b.get('frameTiming',[]):text+=f"|{c['stage']}|{c['tickWork']['averageMs']:.3f} / {c['tickWork']['worstMs']:.3f}|{c['tickInterval']['averageMs']:.3f} / {c['tickInterval']['worstMs']:.3f}|\n"
 text+='''
已知问题沿用 docs/AUDIT_魂1美术宽屏动效_2026-12-12.md：第1关旋转炮黑方块；墙上武器箱/碉堡重影与方形补丁；桥面旧图与细横线残片；树冠/岩壁矩形背景；底部地面发糊；月亮倒影多屏重复；关底 r9 三态未配齐；清晰度未达到既定4.5。此次冻结美术，未修这些问题。
未验证/未通过：八关全中段覆盖、全部Boss/完整通关、人工原版节奏判定逐项对照、完整48例两分钟性能矩阵、十分钟exe/GPU内存浸泡、所有显示器/手柄/重新启动跨进程续档。10秒性能采样不能替代七门槛。动效如需调整交 Claude，本次未修改其所有权文件。

证据：verification-current/v107-full-v106-smoke、v107-full-integration（工具返回不可克隆对象，已修测试）、v107-full-integration-r2（隐藏窗口限频，废弃）、v107-full-integration-r3（最终八关）、v107-full-regression、v107-full-fx-proof-r2、v107-source-parity.json、v107-seven-gates.txt。包内 RELEASE-VERIFICATION 保留最终报告与图片；工作区保留所有失败尝试。未将失败改成通过。
'''
 name='HANDOFF_PC完整版v107_2026-12-12.md';(R/'docs'/name).write_text(text,encoding='utf8');(O/'HANDOFF.md').write_text(text,encoding='utf8')
 status=R/'STATUS.md';status.write_text('# PC 完整版 v107（2026-12-12）\n\n已安装：按用户授权生成独立 v107 Full 和日期 zip，版本0.107.0，新美术和Claude动效默认开启，默认stretch。八关包内开场/推进截图已完成；完整中段、全部Boss及七门槛未通过。验证详情见 docs/'+name+'。未push，未提交图片/ROM，旧包保留。\n\n'+status.read_text(encoding='utf8'),encoding='utf8')
 for src,dst in [('release-smoke-v107.cjs','widescreen-smoke.cjs'),('release-smoke-v106.cjs','legacy-smoke-v106.cjs'),('release-regression-v107.cjs','regression-v107.cjs'),('acceptance-controller-v106.js','acceptance-controller-v106.js'),('release-fx-proof-v107.cjs','fx-proof-v107.cjs')]:shutil.copy2(R/'tools'/src,S/dst)
 evidence=O/'RELEASE-VERIFICATION';evidence.mkdir(exist_ok=True)
 for n in ['v107-full-v106-smoke','v107-full-integration-r3','v107-full-regression','v107-full-fx-proof-r2']:
  d=evidence/n;d.mkdir(exist_ok=True)
  for p in (Q/n).iterdir():
   if p.is_file():shutil.copy2(p,d/p.name)
 for n in ['v107-source-parity.json','v107-seven-gates.txt']:shutil.copy2(Q/n,evidence/n)
 manifest=[{'file':p.relative_to(O).as_posix(),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in sorted((S/'game').rglob('*')) if p.is_file()]
 (S/'v107-source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
 files=[{'file':p.relative_to(O).as_posix(),'bytes':p.stat().st_size} for p in sorted(O.rglob('*')) if p.is_file()];(O/'package-files.json').write_text(json.dumps(files,ensure_ascii=False,indent=2),encoding='utf8')
 z=R/'dist/ContraHD-PC-v107-Full-2026-12-12.zip'
 with zipfile.ZipFile(z,'x',zipfile.ZIP_DEFLATED,compresslevel=1,allowZip64=True) as archive:
  for p in sorted(O.rglob('*')):
   if p.is_file():archive.write(p,p.relative_to(O.parent))
 with zipfile.ZipFile(z) as archive:assert archive.testzip() is None
 print(json.dumps({'zip':str(z),'bytes':z.stat().st_size,'sha256':hashlib.sha256(z.read_bytes()).hexdigest()}),flush=True)
if __name__=='__main__':finalize()
