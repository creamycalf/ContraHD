"""Extend our own synthetic Serena audition through ZipVoice's public CPU demo."""
from pathlib import Path
import json, wave
import requests

ROOT = Path(__file__).resolve().parents[1]
V = ROOT / 'video/day01'
OUT = V / 'voice-serena-v2'
BASE = 'https://k2-fsa-text-to-speech.hf.space'
report_path = OUT / 'report.json'
report = json.loads(report_path.read_text(encoding='utf-8'))
config = json.loads((V / 'narration.json').read_text(encoding='utf-8'))
preview = json.loads((V / 'voice-qwen-preview/serena.json').read_text(encoding='utf-8'))
ref_url = preview['api_result'][0]['url']

def save():
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')

for i, row in enumerate(config['segments'][2:], start=1):
    entry = next((s for s in report['segments'] if s['index'] == i), None)
    if entry and entry['status'] == 'completed':
        continue
    if entry and entry.get('zipvoice_attempt'):
        raise RuntimeError('Existing ZipVoice request requires inspection')
    if not entry:
        entry = dict(row, index=i, status='submitting')
        report['segments'].append(entry)
    entry['zipvoice_attempt'] = {'status': 'submitting', 'reference_source': 'our synthetic Qwen Serena audition; no real-person voice'}
    save()
    try:
        data = ['Voice Cloning (声音克隆)', 'sherpa-onnx-zipvoice-distill-int8-zh-en-emilia|Chinese+English voice cloning', row['text'], '0', 1, None, None, ref_url, preview['text']]
        r = requests.post(BASE + '/gradio_api/call/process_voice_clone', json={'data': data}, timeout=30)
        r.raise_for_status()
        attempt = entry['zipvoice_attempt']
        attempt.update(status='queued', event_id=r.json()['event_id'])
        save()
        print(json.dumps({'zipvoice_segment': i, 'event_id': attempt['event_id']}), flush=True)
        with requests.get(BASE + '/gradio_api/call/process_voice_clone/' + attempt['event_id'], stream=True, timeout=(30, 180)) as stream:
            stream.raise_for_status()
            event = None
            for raw in stream.iter_lines():
                line = raw.decode('utf-8')
                if line.startswith('event: '):
                    event = line[7:]
                elif line.startswith('data: ') and event in ('complete', 'error'):
                    result = json.loads(line[6:])
                    attempt.update(api_event=event, result=result)
                    save()
                    if event == 'error' or not result or not isinstance(result[0], dict) or not result[0].get('url'):
                        raise RuntimeError(str(result))
                    url = result[0]['url']
                    if not url.startswith(BASE + '/'):
                        raise RuntimeError('Unexpected output host')
                    audio = requests.get(url, timeout=60)
                    audio.raise_for_status()
                    path = OUT / f'{i:02}.wav'
                    path.write_bytes(audio.content)
                    with wave.open(str(path)) as w:
                        assert w.getframerate() == 24000 and w.getnchannels() == 1
                        seconds = w.getnframes() / w.getframerate()
                        assert seconds > 1
                    attempt['status'] = 'completed'
                    entry.update(status='completed', duration=seconds, sample_rate=24000, backend='ZipVoice-distill-int8 using synthetic Serena reference')
                    save()
                    print(json.dumps({'completed_zipvoice': i, 'seconds': seconds}), flush=True)
                    break
        if attempt['status'] != 'completed':
            raise RuntimeError('No completed event')
    except Exception as exc:
        entry['zipvoice_attempt'].update(status='failed', error=str(exc))
        save()
        raise
report.update(status='completed', fallback_backend='ZipVoice-distill-int8 with own synthetic Serena reference')
report['engine'] = 'Qwen3-TTS-1.7B-CustomVoice Serena opening + ZipVoice-distill-int8 continuation using our synthetic Serena audition'
report['voice_reference_is_synthetic'] = True
report['no_real_person_voice_used'] = True
report['segments'].sort(key=lambda s: s['index'])
save()
print('ALL VOICE SEGMENTS COMPLETE', flush=True)
