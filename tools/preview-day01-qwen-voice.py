"""Generate a short voice audition through Qwen's public Gradio API.

Uses the documented /call endpoint once per audition. Does not retry quota,
authentication, GPU allocation, or generation errors.
"""
from pathlib import Path
import argparse, json, sys, time
import requests

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://qwen-qwen3-tts.hf.space'
OUT = ROOT / 'video/day01/voice-qwen-preview'
OUT.mkdir(parents=True, exist_ok=True)
parser = argparse.ArgumentParser()
parser.add_argument('--voice', default='Dylan', choices=['Dylan', 'Serena', 'Vivian'])
args = parser.parse_args()
text = '如果用现在的 AI，把小时候的魂斗罗重新画一遍，会是什么样？我是个 AI 爱好者，最近想试一件事：一天一关，重新走一遍童年的地图。'
style = '用普通话，像和朋友聊自己最近做的游戏项目一样，亲切、放松，有一点回忆童年的兴奋。自然的口语交流，句子有轻重和停顿，语速适中，不要播音腔，不要朗诵，不要刻意压低声音。'
payload = {'data': [text, 'Chinese', args.voice, style, '1.7B']}
record = {'provider': BASE, 'model': 'Qwen3-TTS-12Hz-1.7B-CustomVoice', 'voice': args.voice, 'text': text, 'instruction': style, 'status': 'submitting', 'human_listening_accepted': False}
report = OUT / (args.voice.lower() + '.json')

def save():
    report.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding='utf-8')

save()
try:
    response = requests.post(BASE + '/gradio_api/call/generate_custom_voice', json=payload, timeout=30)
    response.raise_for_status()
    event_id = response.json()['event_id']
    record.update(event_id=event_id, status='queued')
    save()
    print(json.dumps({'event_id': event_id, 'voice': args.voice}), flush=True)
    with requests.get(BASE + '/gradio_api/call/generate_custom_voice/' + event_id, stream=True, timeout=(30, 180)) as stream:
        stream.raise_for_status()
        event = None
        for raw in stream.iter_lines():
            line = raw.decode('utf-8')
            if line.startswith('event: '):
                event = line[7:]
            elif line.startswith('data: ') and event in ('complete', 'error'):
                data = json.loads(line[6:])
                record.update(api_event=event, api_result=data)
                save()
                if event == 'error':
                    raise RuntimeError(str(data))
                if not data or not isinstance(data[0], dict) or not data[0].get('url'):
                    raise RuntimeError(str(data))
                url = data[0]['url']
                if not url.startswith(BASE + '/'):
                    raise RuntimeError('Unexpected output host: ' + url)
                output = OUT / (args.voice.lower() + '.wav')
                audio = requests.get(url, timeout=60)
                audio.raise_for_status()
                output.write_bytes(audio.content)
                record.update(status='completed', output=str(output), bytes=len(audio.content))
                save()
                print(json.dumps({'status': 'completed', 'output': str(output)}), flush=True)
                sys.exit(0)
    raise RuntimeError('Event stream ended without a result')
except Exception as exc:
    record.update(status='failed', error=str(exc))
    save()
    print(json.dumps({'status': 'failed', 'error': str(exc)}, ensure_ascii=True), flush=True)
    sys.exit(1)
