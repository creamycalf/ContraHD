from pathlib import Path
import sys,json,os,time
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'build-cache/video-python'))
import onnxruntime as ort,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from misaki import zh
folder=ROOT/'video/day01';dest=folder/'voice-local';dest.mkdir(exist_ok=True)
config=json.loads((folder/'narration.json').read_text(encoding='utf-8'))
phonemizer=zh.ZHG2P(version='1.1')
options=ort.SessionOptions();options.intra_op_num_threads=3;options.inter_op_num_threads=1
session=ort.InferenceSession(str(ROOT/'build-cache/video-tts-model/kokoro-v1.1-zh.onnx'),sess_options=options,providers=['CPUExecutionProvider'])
tts=Kokoro.from_session(session,str(ROOT/'build-cache/video-tts-model/voices-v1.1-zh.bin'))
report={'engine':'Kokoro 82M v1.1-zh ONNX','voice':'zm_010','speed':.98,'segments':[]}
for i,row in enumerate(config['segments']):
 # Spell English letters for the Chinese model rather than dropping them.
 text=row['text'].replace('AI','诶爱').replace('BOSS','关底首领')
 phonemes,_=phonemizer(text)
 samples,sr=tts.create(phonemes,voice=report['voice'],speed=.98,is_phonemes=True)
 sf.write(str(dest/f'{i:02}.wav'),samples,sr)
 report['segments'].append({'index':i,'start':row['start'],'text':row['text'],'duration':len(samples)/sr,'sample_rate':sr,'peak':float(np.max(np.abs(samples)))})
 (dest/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report['segments'][-1],ensure_ascii=True),flush=True)
