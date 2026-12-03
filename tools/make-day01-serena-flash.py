"""Use Qwen's public API-backed demo after the GPU demo's null error.

This is a different official backend (Flash). All lines use it consistently.
No account tokens, private keys, retry loops, or GPU quota workarounds.
"""
from pathlib import Path
import json, wave
import requests

ROOT = Path(__file__).resolve().parents[1]
V = ROOT / 'video/day01'
OUT = V / 'voice-serena-flash-v2'
OUT.mkdir(exist_ok=True)
BASE = 'https://qwen-qwen3-tts-demo.hf.space'
report_path = OUT / 'report.json'
config = json.loads((V / 'narration.json').read_text(encoding='utf-8'))
rows = [{'start': .5, 'text': ''.join(r['text'] for r in config['segments'][:2])}] + config['segments'][2:]
report = json.loads(report_path.read_text(encoding='utf-8')) if report_path.exists() else {
    'engine': 'qwen3-tts-flash-2025-11-27', 'voice': 'Serena',
    'provider': BASE, 'human_listening_accepted': False, 'segments': [],
    'fallback_reason': 'CustomVoice GPU demo returned event:error data:null; no diagnostic reason provided. No retry of that failed generation.'}

def save():
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')

for i, row in enumerate(rows):
    prior = next((s for s in report['segments'] if s['index'] == i), None)
    if prior:
        if prior['status'] == 'completed':
            continue
        raise RuntimeError('Prior request requires inspection; not submitting twice')
    entry = dict(row, index=i, status='submitting')
    report['segments'].append(entry)
    save()
    try:
        res = requests.post(BASE + '/gradio_api/call/tts_interface', json={'data': [row['text'], 'Serena / 苏瑶', 'Chinese / 中文']}, timeout=30)
        res.raise_for_status()
        entry.update(event_id=res.json()['event_id'], status='queued')
        save()
        print(json.dumps({'segment': i, 'event_id': entry['event_id']}), flush=True)
        with requests.get(BASE + '/gradio_api/call/tts_interface/' + entry['event_id'], stream=True, timeout=(30, 180)) as stream:
            stream.raise_for_status()
            event = None
            for raw in stream.iter_lines():
                line = raw.decode('utf-8')
                if line.startswith('event: '):
                    event = line[7:]
                elif line.startswith('data: ') and event in ('complete', 'error'):
                    data = json.loads(line[6:])
                    entry.update(api_event=event, api_result=data)
                    save()
                    if event == 'error' or not data or not isinstance(data[0], dict) or not data[0].get('url'):
                        raise RuntimeError(str(data))
                    url = data[0]['url']
                    if not url.startswith(BASE + '/'):
                        raise RuntimeError('Unexpected output host')
                    audio = requests.get(url, timeout=60)
                    audio.raise_for_status()
                    path = OUT / f'{i:02}.wav'
                    path.write_bytes(audio.content)
                    with wave.open(str(path)) as wav:
                        assert wav.getframerate() == 24000 and wav.getnchannels() == 1
                        seconds = wav.getnframes() / wav.getframerate()
                        assert seconds > 1
                    entry.update(status='completed', duration=seconds, sample_rate=24000)
                    save()
                    print(json.dumps({'segment': i, 'status': 'completed', 'duration': seconds}), flush=True)
                    break
        if entry['status'] != 'completed':
            raise RuntimeError('Stream ended without completion')
    except Exception as exc:
        entry.update(status='failed', error=str(exc))
        save()
        raise
report['status'] = 'completed'
save()
print('ALL FLASH SEGMENTS COMPLETED', flush=True)
