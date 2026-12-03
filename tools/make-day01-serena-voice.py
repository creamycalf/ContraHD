"""Continue the selected Serena audition, preserving every generation receipt."""
from pathlib import Path
import sys, json, wave, shutil
import requests

ROOT = Path(__file__).resolve().parents[1]
V = ROOT / 'video/day01'
OUT = V / 'voice-serena-v2'
OUT.mkdir(exist_ok=True)
BASE = 'https://qwen-qwen3-tts.hf.space'
preview = json.loads((V / 'voice-qwen-preview/serena.json').read_text(encoding='utf-8'))
config = json.loads((V / 'narration.json').read_text(encoding='utf-8'))
style = preview['instruction']
report_path = OUT / 'report.json'
report = json.loads(report_path.read_text(encoding='utf-8')) if report_path.exists() else {
    'engine': 'Qwen3-TTS-12Hz-1.7B-CustomVoice', 'voice': 'Serena',
    'instruction': style, 'human_listening_accepted': False, 'segments': []}

def save():
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')

def duration(path):
    with wave.open(str(path)) as wav:
        assert wav.getframerate() == 24000 and wav.getnchannels() == 1
        return wav.getnframes() / wav.getframerate()

if not report['segments']:
    shutil.copyfile(V / 'voice-qwen-preview/serena.wav', OUT / '00.wav')
    report['segments'].append({'index': 0, 'start': .5, 'text': preview['text'],
        'duration': duration(OUT / '00.wav'), 'sample_rate': 24000,
        'status': 'completed', 'event_id': preview['event_id'], 'reused_audition': True})
    save()

for index, row in enumerate(config['segments'][2:], start=1):
    previous = next((s for s in report['segments'] if s['index'] == index), None)
    if previous:
        if previous['status'] == 'completed':
            continue
        raise RuntimeError('Prior request needs inspection; do not resubmit: ' + str(previous))
    entry = {'index': index, 'start': row['start'], 'text': row['text'], 'status': 'submitting'}
    report['segments'].append(entry)
    save()
    try:
        res = requests.post(BASE + '/gradio_api/call/generate_custom_voice',
            json={'data': [row['text'], 'Chinese', 'Serena', style, '1.7B']}, timeout=30)
        res.raise_for_status()
        entry.update(event_id=res.json()['event_id'], status='queued')
        save()
        print(json.dumps({'segment': index, 'event_id': entry['event_id']}), flush=True)
        with requests.get(BASE + '/gradio_api/call/generate_custom_voice/' + entry['event_id'],
                stream=True, timeout=(30, 180)) as stream:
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
                    path = OUT / f'{index:02}.wav'
                    path.write_bytes(audio.content)
                    entry.update(status='completed', duration=duration(path), sample_rate=24000)
                    save()
                    print(json.dumps({'segment': index, 'status': 'completed', 'duration': entry['duration']}), flush=True)
                    break
        if entry['status'] != 'completed':
            raise RuntimeError('Stream ended without completion')
    except Exception as exc:
        entry.update(status='failed', error=str(exc))
        save()
        raise
report['status'] = 'completed'
save()
print('ALL VOICE SEGMENTS COMPLETED', flush=True)
