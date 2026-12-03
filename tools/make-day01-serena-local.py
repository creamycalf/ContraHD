"""CPU ONNX fallback for the selected built-in Serena voice (no cloning).

Uses the reviewed onnx-community inference implementation, while limiting CPU
threads and loading the waveform decoder only after text/code sessions unload.
"""
from pathlib import Path
import json, sys, importlib.util, gc, time, hashlib
import numpy as np
import onnxruntime as ort

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'build-cache/video-python'))
import soundfile as sf
from tokenizers import Tokenizer, models, pre_tokenizers, decoders, AddedToken, Regex

M = ROOT / 'build-cache/qwen-customvoice-int4'
V = ROOT / 'video/day01'
OUT = V / 'voice-serena-v2'
report_path = OUT / 'report.json'
report = json.loads(report_path.read_text(encoding='utf-8'))
config = json.loads((V / 'narration.json').read_text(encoding='utf-8'))
preview = json.loads((V / 'voice-qwen-preview/serena.json').read_text(encoding='utf-8'))
rows = [{'start': .5, 'text': preview['text']}] + config['segments'][2:]
spec = importlib.util.spec_from_file_location('qwen_onnx_reviewed', ROOT / 'build-cache/qwen-onnx-inference.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)

class LocalPipeline(module.Pipeline):
    def __init__(self):
        self.root = M
        self._cfg = json.loads((M / 'config.json').read_text(encoding='utf-8'))
        self._tok = None
        self.tts_dir = str(M)
        self.provider = 'CPUExecutionProvider'
        self.talker = self.tok_encoder = self.tok_decoder = self.speaker_encoder = None
        self.options = ort.SessionOptions()
        self.options.log_severity_level = 3
        self.options.intra_op_num_threads = 3
        self.options.inter_op_num_threads = 1
        self.options.enable_cpu_mem_arena = False
        for name in ['codec_embed', 'text_embed', 'residual_embed', 'code_predictor', 'talker_cache']:
            print('Loading ' + name, flush=True)
            setattr(self, name, ort.InferenceSession(str(M / (name + '.onnx')), sess_options=self.options, providers=['CPUExecutionProvider']))
        self._past_names = [i.name for i in self.talker_cache.get_inputs()][3:]
        tokenizer = Tokenizer(models.BPE.from_file(str(M / 'vocab.json'), str(M / 'merges.txt')))
        pattern = r"(?i:'s|'t|'re|'ve|'m|'ll|'d)|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+"
        tokenizer.pre_tokenizer = pre_tokenizers.Sequence([pre_tokenizers.Split(Regex(pattern), behavior='isolated'), pre_tokenizers.ByteLevel(add_prefix_space=False, use_regex=False)])
        tokenizer.decoder = decoders.ByteLevel()
        tok_config = json.loads((M / 'tokenizer_config.json').read_text(encoding='utf-8'))
        for key, value in sorted(tok_config['added_tokens_decoder'].items(), key=lambda x: int(x[0])):
            tokenizer.add_special_tokens([AddedToken(value['content'], special=True, normalized=False)])
            assert tokenizer.token_to_id(value['content']) == int(key)
        self.raw_tokenizer = tokenizer

    def _ids(self, text):
        return np.array([self.raw_tokenizer.encode(text, add_special_tokens=False).ids], dtype=np.int64)

pipe = LocalPipeline()
for i, row in enumerate(rows):
    prior = next((s for s in report['segments'] if s['index'] == i), None)
    if prior and prior['status'] == 'completed':
        continue
    codes_path = OUT / f'{i:02}-codes.npy'
    if not codes_path.exists():
        print(json.dumps({'generating_local_segment': i}), flush=True)
        started = time.monotonic()
        codes = pipe.generate(row['text'], language='Chinese', speaker='serena', instruct=preview['instruction'], max_new_tokens=240, seed=510 + i, verbose=True)
        assert 12 < len(codes) < 240, 'Generation empty or failed to stop'
        np.save(codes_path, codes)
        print(json.dumps({'codes_saved': i, 'frames': len(codes), 'seconds': time.monotonic() - started}), flush=True)
    if prior:
        prior['failed_online_attempt'] = {k: prior[k] for k in ['event_id', 'api_event', 'api_result', 'error'] if k in prior}
        prior.update(status='codes-ready', local_backend='onnx-community CPU int4')
    else:
        report['segments'].append(dict(row, index=i, status='codes-ready', local_backend='onnx-community CPU int4'))
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')

print('Unloading generation sessions before waveform decoder', flush=True)
for name in ['codec_embed', 'text_embed', 'residual_embed', 'code_predictor', 'talker_cache']:
    setattr(pipe, name, None)
gc.collect()
pipe.tok_decoder = ort.InferenceSession(str(M / 'tok_decoder.onnx'), sess_options=pipe.options, providers=['CPUExecutionProvider'])
for row in report['segments']:
    if row['status'] == 'completed':
        continue
    codes = np.load(OUT / f"{row['index']:02}-codes.npy")
    wav = pipe.decode_chunked(codes[None]).reshape(-1)
    assert np.isfinite(wav).all() and np.max(np.abs(wav)) > .01
    sf.write(OUT / f"{row['index']:02}.wav", wav, 24000)
    row.update(status='completed', duration=len(wav) / 24000, sample_rate=24000)
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'decoded_segment': row['index'], 'duration': row['duration']}), flush=True)
report.update(status='completed', fallback_backend='onnx-community CPU int4; original preset Serena model')
report['segments'].sort(key=lambda s: s['index'])
report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print('ALL LOCAL VOICE SEGMENTS COMPLETE', flush=True)
