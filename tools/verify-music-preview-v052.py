"""Decode checks, source event coverage, model parity, and truthful handoff."""
from pathlib import Path
import hashlib,json,shutil,subprocess,sys
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/music-python'));sys.path.insert(2,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
from neural_amp_v052 import network,reference,WI,WH,BIAS,WO,BO,cabinet
Q=R/'verification-v052-music';D=R/'art/v052-music-preview';SR=44100
production=json.loads((D/'production.json').read_text(encoding='utf8'));rows=[]
for name,meta in production['outputs'].items():
 p=D/name;assert hashlib.sha256(p.read_bytes()).hexdigest()==meta['sha256']
 raw=subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-i',str(p),'-f','f32le','-ar',str(SR),'-ac','2','-'])
 x=np.frombuffer(raw,'<f4').reshape(-1,2)
 rows.append(dict(file=name,duration=len(x)/SR,peak=float(np.max(np.abs(x))),rms=float(np.sqrt(np.mean(x*x))),clipped=int(np.sum(np.abs(x)>=1)),nonfinite=int(np.sum(~np.isfinite(x))),last10msRMS=float(np.sqrt(np.mean(x[-441:]**2)))))
source=json.loads((R/'verification-v048/state-music-1.json').read_text());a=np.zeros((2160,8),int)
for i,e in enumerate(source['events']):a[e[0]:min(2160,source['events'][i+1][0] if i+1<len(source['events']) else 2160)]=e[1:]
events=json.loads((Q/'melody-events.json').read_text());gates=[]
for ch in [0,1]:
 cover=np.zeros(2160,bool)
 for ev in events:
  if ev['channel']==ch:cover[ev['beginFrame']:ev['endFrame']]=True
 expected=(a[:,ch*2]>7)&(a[:,ch*2+1]>0)
 gates.append(dict(channel=ch,missingFrames=int(np.sum(expected&~cover)),extraFrames=int(np.sum(cover&~expected))))
probe=np.random.default_rng(52).normal(0,.05,512)
error=float(np.max(np.abs(network(probe,WI,WH,BIAS,WO,BO)-reference(probe))))
cabs=[]
for name in ['4x12_straight.wav','4x12_slant.wav']:
 ir=cabinet(name);cabs.append(dict(file=name,samples=len(ir),peakSample=int(np.argmax(np.abs(ir))),finite=bool(np.isfinite(ir).all())))
old=json.loads((R/'verification-v050/release.json').read_text(encoding='utf8'))
report=dict(audio=rows,nativeMelodyGates=gates,neuralInferenceMaxAbsoluteError=error,cabinetIRs=cabs,referenceRecordingUsed=False,referenceAudioHeard=False,gameModified=False,fullLoopTested=False,listeningApproved=False,oldReleaseRetained=(R/'dist/ContraHD-PC-v050-99Lives-Test.zip').stat().st_size==old['bytes'])
report['passed']=all(r['duration']==36 and r['peak']<1 and not r['clipped'] and not r['nonfinite'] and r['last10msRMS']<.02 for r in rows) and all(not g['missingFrames'] and not g['extraFrames'] for g in gates) and error<1e-9 and report['oldReleaseRetained']
(Q/'audio-check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');assert report['passed']
for src,name in [(R/'build-cache/music-v052/Chameleon/LICENSE.txt','Chameleon-GPL-3-LICENSE.txt'),(R/'build-cache/music-v052/0xFX/resources/ir/bundled/README.md','Cabinet-IR-SOURCE.md')]:shutil.copy2(src,D/name)
principles=(R/'verification-v050/HANDOFF.md').read_text(encoding='utf8').split('## 高清重制不可变原则（每份交接继续保留）',1)[1]
text='''# 第一关音箱建模摇滚试听 v052

2026-11-28。用户否定v051“没有视频那个热血”，并明确要求子agent查GitHub提取工具，主agent继续音乐。v051应记为听感未通过，保留旧文件，不能当作已验收成品。本轮交付36秒独立试听，未替换游戏音乐或八关独立包；不声称达到用户参考视频的演奏品质。

音乐改用GuitarML Chameleon Red的32单元LSTM高增益音箱建模，按照上游44.1kHz、PyTorch门顺序与输入残差推理，接4x12音箱脉冲响应。GitHub精确提交、文件Git blob验证和SHA256在production.json；模型与离线处理依赖只放build-cache。模型GPL-3许可证及音箱IR来源说明随试听保存；IR的public domain声明来自0xFX维护者转述的原贡献者zoyd，原始musical-artifacts页面本次返回403，不能冒称另行核实原贡献者授权。吉他/鼓采样仍为v051已有CC0库，贝斯沿用GeneralUser GS，许可证保留。未安装系统插件、未使用收费服务，未新增真人演奏录音。

配器改为单轨主音及低音量和声，两侧独立取样节奏吉他；半小节选择原生贝斯最持久音级作和弦，四小节轮换切分节奏，底鼓呼应节奏并在段尾短连击。军鼓/镲片按瞬态峰值定电平，降低原版试听的贝斯占比；主旋律与原生音高、音符门控仍来自ROM事件。仍是采样编排，不能声称真实吉他手录制。

子agent检查yt-dlp、FFmpeg、Tartube、NewPipeExtractor与pytubefix。隔离新版yt-dlp2026.11.23/EJS0.8.0，确认已有Electron的Node24.22.3识别正常后，以普通匿名方式重试SINjsb3plWI，仍LOGIN_REQUIRED；停止，不读cookies、不变更代理或尝试规避。两条参考至今没有音轨可供听辨。报告build-cache/audio-extraction-research/result.json，未把视频标题当作实际音乐分析，也未将参考录音加入游戏。

audio-check.json覆盖WAV/MP3双声道36秒解码、削波/非有限值/收尾，原曲两个主音通道门控，以及优化LSTM与独立逐步实现的512样本数值对照。技术检查不是听感验收、完整循环、全关测试或安卓真机测试。原游戏规则、动作、地图和现有包不变。

## 高清重制不可变原则（每份交接继续保留）'''+principles
(Q/'HANDOFF.md').write_text(text,encoding='utf8')
agents=R/'AGENTS.md';before=agents.read_text(encoding='utf8')
note='2026-11-28 v052音乐试听：用户明确认为v051仍不够热血，v051听感未通过。本轮改用Chameleon Red音箱LSTM/4x12 IR，重编节奏吉他/鼓配合，36秒独立试听在art/v052-music-preview；音频与主音门控、LSTM数值对照通过仅属技术检查。子agent更新yt-dlp/EJS并补齐JS运行时后仍遇YouTube登录墙，未取得/听到两条参考音轨，未使用参考录音。游戏/八关包/旧音轨/视频/存档保留，无新安卓或全通。完整原则、许可证来源限制与测试边界见verification-v052-music/HANDOFF.md。\n\n'
if '2026-11-28 v052音乐试听：' not in before:agents.write_text(note+before,encoding='utf8')
refs=R/'art/music-references.json';obj=json.loads(refs.read_text(encoding='utf8'))
obj['status']='v051用户反馈仍缺乏参考视频的热血感；v052为新的独立音箱建模试听，待用户听感判断，未替换游戏。'
obj['extractionAttempt']=json.loads((R/'build-cache/audio-extraction-research/result.json').read_text(encoding='utf8'))
obj['nextEvaluation']='尚未取得参考音轨，无法作真实节奏/音色/混音对比；不能把v052技术检查当成参考匹配或听感通过。'
refs.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False,indent=2))
