from pathlib import Path
import hashlib,json,subprocess,sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
Q=R/'verification-v054-music';D=R/'art/v054-music-preview';P=R/'verification-v053-music'
prod=json.loads((D/'production.json').read_text(encoding='utf8'));rows=[]
for name,meta in prod['outputs'].items():
 p=D/name;assert hashlib.sha256(p.read_bytes()).hexdigest()==meta['sha256']
 raw=subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-i',str(p),'-ar','44100','-ac','2','-f','f32le','-'])
 x=np.frombuffer(raw,'<f4').reshape(-1,2)
 rows.append(dict(file=name,duration=len(x)/44100,peak=float(np.max(np.abs(x))),rms=float(np.sqrt(np.mean(x*x))),clipped=int(np.sum(np.abs(x)>=1)),nonfinite=int(np.sum(~np.isfinite(x))),last10msRMS=float(np.sqrt(np.mean(x[-441:]**2)))))
same={name:(Q/(name+'.wav')).read_bytes()==(P/(name+'.wav')).read_bytes() for name in prod['unchangedBandStems']}
inherited=json.loads((P/'audio-check.json').read_text(encoding='utf8'))
measurements=[]
for p in [D/'第一关-热血摇滚推进版-v054.mp3',R/'art/v053-music-preview/第一关-架子鼓加强摇滚试听-v053.mp3']:
 result=subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-i',str(p),'-af','loudnorm=I=-14:TP=-2:LRA=9:print_format=json','-f','null','-'],capture_output=True,check=True)
 log=result.stderr.decode('utf8',errors='replace');data=json.loads(log[log.rfind('{'):log.rfind('}')+1])
 measurements.append(dict(file=p.name,integratedLUFS=float(data['input_i']),truePeakDBTP=float(data['input_tp']),loudnessRangeLU=float(data['input_lra'])))
events=json.loads((Q/'drum-events.json').read_text());keys=[('snare' if e['kind'] in ['snare','rim'] else e['kind'],e['frame']) for e in events]
report=dict(audio=rows,unchangedBandStems=same,melodyEventsUnchanged=(Q/'melody-events.json').read_bytes()==(P/'melody-events.json').read_bytes(),inheritedNativeMelodyGateCheck=inherited['inheritedNativeMelodyGateCheck'],drumGainRelativeToV053DB=prod['drumGainRelativeToV053DB'],loudnessComparison=measurements,duplicateInstrumentHits=len(keys)-len(set(keys)),gameModified=False,listeningApproved=False,fullLoopTested=False,referenceAudioHeard=False)
report['passed']=all(r['duration']==36 and r['peak']<1 and not r['clipped'] and not r['nonfinite'] and r['last10msRMS']<.02 for r in rows) and all(same.values()) and report['melodyEventsUnchanged'] and inherited['passed'] and not report['duplicateInstrumentHits'] and abs(measurements[0]['integratedLUFS']-measurements[1]['integratedLUFS'])<.6
(Q/'audio-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');assert report['passed']
principles=(R/'verification-v050/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
handoff='''# 第一关热血摇滚推进试听 v054

2026-11-28。用户反馈v053“这版要好多了，再继续加强”，这是方向认可，不是授权把所有关卡音乐宣称验收通过。本轮基于v053继续36秒试听：底鼓对齐已有吉他的六帧切分网格，主题发展后每四小节安排短双踩；保留前段空间，四小节末强化军鼓/高中低通鼓过门，增加开镲变化。移除同一乐器同帧重复触发，避免叠击造成虚假冲击。底鼓/军鼓分别调整低频身体与中高频敲击，干声旁路保留瞬态，少量并行压缩增强鼓身。

鼓组沿用Big Rusty Drums多录音/多力度真实采样，CC0许可证及实际文件来源/哈希保存在art/v054-music-preview。短立体声空间反射由程序合成，不是新录制房间麦克风。鼓声部RMS相对v053只提高约0.30dB；母带按相同-14LUFS目标处理，并测量成品与v053的实际LUFS及真峰值。主音、和声与贝斯三份WAV直接复制，与v053逐字节相同；双节奏吉他仅提升约0.38dB并在底鼓敲击时短暂最多衰减约0.77dB让出空间，音高/音符时序不变。ROM主音事件记录不变。未改游戏、八关包、地图、玩法或控制，旧音轨/包/视频/存档保留。

吉他/贝斯与音箱模型来源继承v052，相关许可证在试听目录；模型及渲染依赖不加入游戏。0xFX所附IR的public domain声明仍是维护者对原贡献者的转述，原始页面未独立核实，详见v052交接，不能冒称本次补齐核实。两条YouTube参考仍未获得音轨，未使用其录音、未完成真实听辨对比。

检查见audio-check.json：WAV/MP3均为36秒双声道、可解码、无削波或非有限值、结尾平滑；三份乐队声部及主音事件与v053一致，继承其原曲主音门控技术检查，鼓事件无同乐器同帧叠击，成品与v053响度差不超过0.6LU。技术通过不等于本版用户听感认可、完整循环测试、八关通关或手机真机验证。本版仅独立试听，尚未替换游戏运行音轨。

## 高清重制不可变原则（每份交接继续保留）'''+principles
(Q/'HANDOFF.md').write_text(handoff,encoding='utf8')
agents=R/'AGENTS.md';before=agents.read_text(encoding='utf8')
note='2026-11-28 v054推进试听：用户明确反馈v053好多了并要求继续加强，沿认可方向重编切分底鼓/短双踩/军鼓与通鼓过门，并行压缩鼓身、去除同帧同乐器叠击；主音/和声/贝斯WAV及主音事件与v053一致，节奏吉他轻微增益/底鼓让位。36秒在art/v054-music-preview，解码/峰值/声部一致与响度对照通过仅属技术检查，本版听感待判断。未换游戏/八关包，旧包/素材/音轨/视频/存档保留，无新安卓/全通。完整原则与99命唯一例外见verification-v054-music/HANDOFF.md。\n\n'
if '2026-11-28 v054推进试听：' not in before:agents.write_text(note+before,encoding='utf8')
print(json.dumps(report,ensure_ascii=False,indent=2))
