from pathlib import Path
import hashlib,json,subprocess,sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
Q=R/'verification-v053-music';D=R/'art/v053-music-preview';P=R/'verification-v052-music'
prod=json.loads((D/'production.json').read_text(encoding='utf8'));rows=[]
for name,meta in prod['outputs'].items():
 p=D/name;assert hashlib.sha256(p.read_bytes()).hexdigest()==meta['sha256']
 raw=subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-i',str(p),'-ar','44100','-ac','2','-f','f32le','-'])
 x=np.frombuffer(raw,'<f4').reshape(-1,2)
 rows.append(dict(file=name,duration=len(x)/44100,peak=float(np.max(np.abs(x))),rms=float(np.sqrt(np.mean(x*x))),clipped=int(np.sum(np.abs(x)>=1)),nonfinite=int(np.sum(~np.isfinite(x))),last10msRMS=float(np.sqrt(np.mean(x[-441:]**2)))))
same={name:(Q/(name+'.wav')).read_bytes()==(P/(name+'.wav')).read_bytes() for name in prod['unchangedBandStems']}
inherited=json.loads((P/'audio-check.json').read_text(encoding='utf8'))
report=dict(audio=rows,unchangedBandStems=same,melodyEventsUnchanged=(Q/'melody-events.json').read_bytes()==(P/'melody-events.json').read_bytes(),inheritedNativeMelodyGateCheck=inherited['nativeMelodyGates'],drumGainRelativeToV052DB=prod['drumGainRelativeToV052DB'],gameModified=False,listeningApproved=False,fullLoopTested=False,referenceAudioHeard=False)
report['passed']=all(r['duration']==36 and r['peak']<1 and not r['clipped'] and not r['nonfinite'] and r['last10msRMS']<.02 for r in rows) and all(same.values()) and report['melodyEventsUnchanged'] and inherited['passed']
(Q/'audio-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');assert report['passed']
principles=(R/'verification-v050/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
handoff='''# 第一关架子鼓加强试听 v053

2026-11-28。用户要求“再加入架子鼓”。基于v052的36秒独立试听，将已存在但不够突出的鼓组重新编排为前景架子鼓：四拍摇滚反拍、底鼓呼应吉他、军鼓/鼓底双麦混合、开合踩镲、左右碎音镲、分声像高/中/低通鼓及两/四小节过门。鼓组相对乐队声部能量提高约3.72dB，母带仍按-14LUFS目标处理；不把提高全曲音量当作增强鼓组。

鼓组沿用Big Rusty Drums多录音/多力度真实采样，CC0许可证及实际文件来源/哈希保存在art/v053-music-preview。短立体声空间反射由程序合成，不是新录制房间麦克风。原吉他、和声、双节奏吉他、贝斯的五份WAV直接复制，与v052逐字节相同；源ROM旋律事件记录不变。保留原主旋律与时序，未改游戏、八关包、地图、玩法或控制，旧音轨/包/视频/存档保留。

吉他/贝斯与音箱模型来源继承v052，相关许可证在试听目录；模型及渲染依赖不加入游戏。0xFX所附IR的public domain声明仍是维护者对原贡献者的转述，原始页面未独立核实，详见v052交接，不能冒称本次补齐核实。两条YouTube参考仍未获得音轨，未使用其录音、未完成真实听辨对比。

检查见audio-check.json：WAV/MP3均为36秒双声道、可解码、无削波或非有限值、结尾平滑；五份乐队声部及主音事件与v052一致，继承其原曲主音门控技术检查。技术通过不等于用户听感认可、完整循环测试、八关通关或手机真机验证。本版仅独立试听，尚未替换游戏运行音轨。

## 高清重制不可变原则（每份交接继续保留）'''+principles
(Q/'HANDOFF.md').write_text(handoff,encoding='utf8')
agents=R/'AGENTS.md';before=agents.read_text(encoding='utf8')
note='2026-11-28 v053架子鼓试听：用户要求再加入架子鼓，重编并突出底鼓/军鼓/踩镲/碎音镲/高中低通鼓，鼓相对乐队能量约+3.72dB；五个吉他/和声/贝斯WAV及原旋律事件与v052逐字节相同。36秒试听在art/v053-music-preview，解码/峰值/收尾检查通过仅属技术检查，听感待用户判断。未改游戏/八关包，无新安卓/全通，旧包/素材/音轨/视频/存档保留。完整不可变原则、99命例外和验证边界见verification-v053-music/HANDOFF.md。\n\n'
if '2026-11-28 v053架子鼓试听：' not in before:agents.write_text(note+before,encoding='utf8')
print(json.dumps(report,ensure_ascii=False,indent=2))
