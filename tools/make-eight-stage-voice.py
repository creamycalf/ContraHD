"""Reuse the earlier entirely synthetic female reference; keep generation receipts."""
from pathlib import Path
import json, wave, requests, argparse
R=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--project',default='video/eight-stage-dev')
args=parser.parse_args()
project=(R/args.project).resolve()
assert project.is_relative_to(R/'video')
O=project/'voice'; O.mkdir(parents=True,exist_ok=True)
BASE='https://k2-fsa-text-to-speech.hf.space'
config=json.loads((O.parent/'narration.json').read_text(encoding='utf-8'))
preview=json.loads((R/'video/day01/voice-qwen-preview/serena.json').read_text(encoding='utf-8'))
P=O/'report.json'
report=json.loads(P.read_text(encoding='utf-8')) if P.exists() else {'status':'working','engine':'ZipVoice-distill-int8','reference':'existing synthetic Serena reference from day01','voice_reference_is_synthetic':True,'no_real_person_voice_used':True,'human_listening_accepted':False,'segments':[]}
def save(): P.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
if not report.get('reference_upload'):
    with (R/'video/day01/voice-qwen-preview/serena.wav').open('rb') as f:
        res=requests.post(BASE+'/gradio_api/upload',files={'files':('synthetic-female-reference.wav',f,'audio/wav')},timeout=60)
    res.raise_for_status();report['reference_upload']=res.json()[0];save()
for i,segment in enumerate(config['segments']):
    row=next((r for r in report['segments'] if r['index']==i),None)
    if row and row['status']=='completed':continue
    if row:raise RuntimeError('Inspect existing generation before resubmission')
    row=dict(segment,index=i,status='submitting');report['segments'].append(row);save()
    try:
        data=['Voice Cloning (声音克隆)','sherpa-onnx-zipvoice-distill-int8-zh-en-emilia|Chinese+English voice cloning',row['text'],'0',1,{'path':report['reference_upload'],'meta':{'_type':'gradio.FileData'}},None,'',preview['text']]
        res=requests.post(BASE+'/gradio_api/call/process_voice_clone',json={'data':data},timeout=30);res.raise_for_status()
        row.update(event_id=res.json()['event_id'],status='queued');save();print(json.dumps({'queued':i}),flush=True)
        with requests.get(BASE+'/gradio_api/call/process_voice_clone/'+row['event_id'],stream=True,timeout=(30,240)) as stream:
            stream.raise_for_status();event=None
            for raw in stream.iter_lines():
                line=raw.decode('utf-8')
                if line.startswith('event: '):event=line[7:]
                elif line.startswith('data: ') and event in ('complete','error'):
                    result=json.loads(line[6:]);row['api_result']=result;save()
                    if event=='error' or not result or not isinstance(result[0],dict) or not result[0].get('url'):raise RuntimeError(str(result))
                    url=result[0]['url'];assert url.startswith(BASE+'/')
                    audio=requests.get(url,timeout=60);audio.raise_for_status();p=O/f'{i:02}.wav';p.write_bytes(audio.content)
                    with wave.open(str(p)) as w:
                        assert w.getframerate()==24000 and w.getnchannels()==1
                        seconds=w.getnframes()/24000;assert 4<seconds<45
                    row.update(status='completed',duration=seconds,sample_rate=24000);save();print(json.dumps({'completed':i,'seconds':seconds}),flush=True);break
        if row['status']!='completed':raise RuntimeError('No completed event')
    except Exception as e:
        row.update(status='failed',error=str(e));save();raise
report['status']='completed';save()
