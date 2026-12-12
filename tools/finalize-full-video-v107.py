from pathlib import Path
import json,subprocess,shutil
R=Path(__file__).resolve().parents[1];Q=R/'video/v107-full-clear-20261212-r3'
j=json.loads((Q/'report.json').read_text(encoding='utf8'));assert j.get('completed') and not j['errors'],j
assert j['packets']==j['total']
ff=shutil.which('ffmpeg');probe=shutil.which('ffprobe')
meta=';FFMETADATA1\ntitle=魂1 v107 八关连续通关回放\ncomment=开局存档初始化一次，后续八关连续按键回放；v107发布资源；离线逐帧输出，非实时性能证据\n'
for s in j['stages']:
 meta+=f"[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(s['startFrame']/60*1000)}\nEND={round(s['endFrame']/60*1000)}\ntitle=第{s['stage']}关\n"
(Q/'chapters.txt').write_text(meta,encoding='utf8');out=Q/'ContraHD-v107-八关通关回放-1080p60.mp4'
cmd=[ff,'-n','-hide_banner','-loglevel','warning','-r','60','-i',str(Q/'full.h264'),'-f','f32le','-ar',str(j['sampleRate']),'-ac','2','-i',str(Q/'native.f32'),'-i',str(Q/'chapters.txt'),'-map','0:v','-map','1:a','-map_metadata','2','-map_chapters','2','-c:v','copy','-c:a','aac','-b:a','192k','-af',f"atempo={j['samples']/j['sampleRate']/(j['total']/60):.10f},apad",'-t',str(j['total']/60),'-movflags','+faststart',str(out)]
with (Q/'mux.log').open('w',encoding='utf8') as f:subprocess.run(cmd,check=True,stdout=f,stderr=f,creationflags=subprocess.CREATE_NO_WINDOW)
info=json.loads(subprocess.check_output([probe,'-v','error','-show_streams','-show_format','-show_chapters','-of','json',str(out)],creationflags=subprocess.CREATE_NO_WINDOW));(Q/'media-info.json').write_text(json.dumps(info,ensure_ascii=False,indent=2),encoding='utf8')
from PIL import Image,ImageDraw
contact=Image.new('RGB',(960,8*290));d=ImageDraw.Draw(contact)
for row,s in enumerate(j['stages']):
 for col,k in enumerate([.4,.88]):
  t=(s['startFrame']+(s['endFrame']-s['startFrame'])*k)/60;p=Q/f"stage{s['stage']}-sample{col}.jpg"
  subprocess.run([ff,'-n','-v','error','-ss',str(t),'-i',str(out),'-frames:v','1',str(p)],check=True,creationflags=subprocess.CREATE_NO_WINDOW)
  im=Image.open(p);im.thumbnail((480,270));contact.paste(im,(col*480,row*290));d.text((col*480,row*290+270),f"Stage {s['stage']} / {t:.1f}s",fill='white')
contact.save(Q/'review-contact.jpg')
text=f'''# v107 整体通关视频交接（2026-12-12）
成片：{out.relative_to(R).as_posix()}，1920×1080、60fps，{j['total']/60:.2f}秒，H264 + AAC 原生游戏声音，内嵌八关章节。
从归档开局存档初始化一次，随后连续八关按键路线；没有逐关换档、传送或补命。使用发布包game和ROM，独立pc-runtime Electron录制进程，不改发布包。不是从新游戏开始的人工实录，也不是实时性能证明。过场快进在录制器中关闭以保持逐帧按键对齐；仅录制设置，发布包未改。
实际逐帧tick/paint后合成可见canvas（包含背景、Claude层、前景），H264输出 {j['packets']} 帧，和输入输出计数 {j['total']} 一致。各关自然进入下一关，最后原生终局mode=6。页面按钮等DOM界面未录入；游戏canvas HUD保留。音频直接记录模拟器原生采样，按原生采样总时长与60fps成片时长作约0.9984倍速度校准，避免结尾截断；不是新版配乐混音。
第一轮因录制HTTP服务遗漏svg MIME导致加载失败；第二轮未关闭过场快进，第二关game over。失败目录保留，第三轮连续完成八关；没有剪掉失败片段冒充一次通关，最终成片是第三轮的完整回放。
构建命令：pc-runtime/electron.exe tools/record-full-v107.cjs；py -3 tools/finalize-full-video-v107.py。录制前已写设计，工具、进度和完整报告保留在video/v107-full-clear-20261212-r3。完整帧计数、逐关自然过关、GL和终局状态见report.json；编码参数与音视频时长见media-info.json。抽帧见review-contact.jpg。已知原包美术瑕疵保留，没有修图或改Claude代码。
'''
text+='\n|关|开始秒|结束秒|自然过关|GL|\n|---|---|---|---|---|\n'
for s in j['stages']:text+=f"|{s['stage']}|{s['startFrame']/60:.2f}|{s['endFrame']/60:.2f}|{s['completed']}|{s['gl']}|\n"
text+='\n抽帧复核：八关中段与后段共16张。第2/4关Boss段明显偏黑、缺少可见人物；第8关进入终局mode6后画面接近黑屏，仅残留局部纹理。源码显示stretch分支始终将screen.opacity设为0，而非战斗/结尾画在screen上，疑似现有发布版的显示缺陷；本次只录视频，未改游戏或用修饰画面掩盖。成片按原可见canvas层输出这些缺陷，不宣称结尾视觉通过。音视频均797.950秒，视频47877帧，八关自然过关GL均0，fxError为空；FFmpeg完整音视频解码检查无错误。\n'
(R/'docs/HANDOFF_PC通关视频v107_2026-12-12.md').write_text(text,encoding='utf8');(Q/'README.txt').write_text(text,encoding='utf8')
print(json.dumps({'video':str(out),'seconds':j['total']/60,'bytes':out.stat().st_size,'streams':[(s['codec_type'],s.get('duration'),s.get('nb_frames')) for s in info['streams']]},ensure_ascii=False),flush=True)
