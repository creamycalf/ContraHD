from pathlib import Path
import hashlib,json,subprocess,sys,wave
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/music-python'));sys.path.insert(1,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
Q=R/'verification-v051-music';D=R/'art/v051-music-preview';ff=imageio_ffmpeg.get_ffmpeg_exe();SR=44100
production=json.loads((D/'production.json').read_text(encoding='utf8'));rows=[]
for p in [D/'第一关-重型吉他摇滚试听-v051.wav',D/'第一关-重型吉他摇滚试听-v051.mp3']:
 assert hashlib.sha256(p.read_bytes()).hexdigest()==production['outputs'][p.name]['sha256']
 raw=subprocess.check_output([ff,'-hide_banner','-loglevel','error','-i',str(p),'-f','f32le','-ar',str(SR),'-ac','2','-'])
 a=np.frombuffer(raw,'<f4').reshape(-1,2)
 rows.append(dict(file=p.name,duration=len(a)/SR,channels=2,peak=float(np.abs(a).max()),rms=float(np.sqrt(np.mean(a*a))),clipped=int((np.abs(a)>=1).sum()),nonfinite=int((~np.isfinite(a)).sum()),last10msRMS=float(np.sqrt(np.mean(a[-441:]**2)))))
source=json.loads((R/'verification-v048/state-music-1.json').read_text());a=np.zeros((2160,8),int)
for i,e in enumerate(source['events']):
 end=source['events'][i+1][0] if i+1<len(source['events']) else len(a)
 a[e[0]:end]=e[1:]
events=json.loads((Q/'melody-events.json').read_text());gates=[]
for ch in [0,1]:
 coverage=np.zeros(2160,bool)
 for ev in events:
  if ev['channel']==ch:coverage[ev['beginFrame']:ev['endFrame']]=True
 gates.append(dict(channel=ch,missingFrames=int(np.sum(((a[:,ch*2]>7)&(a[:,ch*2+1]>0))&~coverage)),extraFrames=int(np.sum(coverage&~((a[:,ch*2]>7)&(a[:,ch*2+1]>0))))))
old=json.loads((R/'verification-v050/release.json').read_text(encoding='utf8'))
report=dict(audio=rows,nativeMelodyGates=gates,referenceRecordingUsed=False,referenceAudioHeard=False,fullGameLoopTested=False,gameModified=False,oldReleaseRetained=(R/'dist/ContraHD-PC-v050-99Lives-Test.zip').stat().st_size==old['bytes'])
report['passed']=all(x['duration']==36 and x['peak']<1 and not x['clipped'] and not x['nonfinite'] and x['last10msRMS']<.02 for x in rows) and all(not x['missingFrames'] and not x['extraFrames'] for x in gates) and report['oldReleaseRetained']
(Q/'audio-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');assert report['passed']
principles=(R/'verification-v050/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
handoff='''# 第一关重型吉他摇滚试听 v051

2026-11-28。用户先提供SINjsb3plWI与fed7LP7KQRU两条视频作为热血摇滚参考，随后授权先做第一关短试听。本次只制作36秒独立音频，未替换游戏或发布新版八关包。v050及旧音轨、独立包、素材、视频和存档保留。两条参考只核实元数据，尚未直接听辨，不声称逐段模仿其演奏/混音，未下载、截取或使用参考录音。方向仍是原曲主旋律、重型吉他、扎实低音和鼓组推进；本版听感待用户反馈。

首次换用Karoryfer Emilyguitar的直接拾音电吉他多音高/多次录音采样，以逐帧APU音高路径重采样、交替选取不同录音；不把v050的GM主音再次加重命名为新作品。两侧节奏吉他有弦间拾音间隔、长和弦与短阻尼音交替；吉他放大处理为二倍过采样双级饱和与近似音箱频响，并不是真实音箱录制或某品牌IR。鼓组改用Karoryfer Big Rusty Drums的真实鼓组采样、不同力度层与多次录音；加入军鼓底部轨、闷镲、重拍和短通鼓过门。贝斯仍使用GeneralUser GS拨片贝斯。没有弦乐、铜管或合成铺底，未声称有新真人演奏录制。

采样原件缓存仅在build-cache/music-v051，下载文件逐个与作者Git blob SHA1校验，再记录SHA256。吉他及鼓库各自CC0许可证和贝斯音源许可证保存在art/v051-music-preview；仓库地址、精确提交、文件尺寸/哈希、实际使用样本、声部能量与输出哈希见production.json。工具为tools/fetch-guitar-v051.py、fetch-drums-v051.py与render-music-preview-v051.py。GitHub树API一次限流；公共Git树可正常读取，partial clone检出缺失blob后改从同一作者的公开raw提交地址读取，未使用令牌或登录。没有改动其他游戏目录。

主旋律仍来自verification-v048/state-music-1.json；不重写游戏运行代码/原生内存。verification-v051-music保留独立声部、母带前混音和旋律门控记录。音频检查在audio-check.json：WAV及MP3均解码为44.1kHz双声道36秒，无削波/非有限值，结尾有0.4秒淡出；原曲两个主音通道的有效门控覆盖无遗漏/新增帧。这不是完整可循环关卡音轨，也不是全关通关/游戏运行/手机真机验证。技术检查不等于听感认可。

## 高清重制不可变原则（每份交接继续保留）'''+principles
(Q/'HANDOFF.md').write_text(handoff,encoding='utf8')
agents=R/'AGENTS.md';before=agents.read_text(encoding='utf8')
note='2026-11-28 第一关音乐试听v051：用户提供两条摇滚参考后授权先做短试听。36秒独立音频在art/v051-music-preview，换Emilyguitar直接拾音多录音吉他与Big Rusty Drums录音鼓组，重编闷音/重拍/过门，贝斯沿用GeneralUser GS。原曲两个主音通道有效门控覆盖无漏/增帧，WAV/MP3解码峰值/有限数/结尾检查通过。参考音频未直接听到，未截取/使用，不声称等同参考演奏；本版听感待用户反馈。游戏和八关包未替换，无新安卓/真机/全关通关。完整原则及99命唯一例外见verification-v051-music/HANDOFF.md。\n\n'
if '2026-11-28 第一关音乐试听v051：' not in before:agents.write_text(note+before,encoding='utf8')
print(json.dumps(report,ensure_ascii=False,indent=2))
