"""New narration using our existing, entirely synthetic female reference."""
from pathlib import Path
import json, wave, requests
R=Path(__file__).resolve().parents[1]
O=R/'video/day02/voice'; O.mkdir(parents=True,exist_ok=True)
BASE='https://k2-fsa-text-to-speech.hf.space'
texts=[
'小时候卡住你的，是不是这道电网？一天一关，今天来到第二关，基地一。',
'从丛林走进室内，熟悉的节奏也变了。先打掉墙上的目标，才能继续往前。',
'房间一间接着一间，走廊的透视感，也得跟着原版一起推进。',
'我想做的，是给童年的画面换上更清晰的质感。怎么打，怎么躲，还是记忆里的规则。',
'近处的人物，远处的敌人，还有墙上的机关，要尽量像生活在同一个场景里。',
'到了关底，金属装甲和炮火放在一起，才更能看出这次重画的效果。',
'这仍然是边做边测试的开发版本。有些细节，还得在实际打斗里慢慢磨。',
'今天的基地一就看到这里。下一期，我们去瀑布，继续这趟童年冒险。']
P=O/'report.json'
report=json.loads(P.read_text(encoding='utf-8')) if P.exists() else {'status':'working','engine':'ZipVoice-distill-int8','voice':'温柔清晰女声','reference':'our own synthetic Qwen Serena audition','voice_reference_is_synthetic':True,'no_real_person_voice_used':True,'segments':[]}
def save(): P.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
preview=json.loads((R/'video/day01/voice-qwen-preview/serena.json').read_text(encoding='utf-8'))
if not report.get('reference_upload'):
    with (R/'video/day01/voice-qwen-preview/serena.wav').open('rb') as f:
        res=requests.post(BASE+'/gradio_api/upload',files={'files':('synthetic-female-reference.wav',f,'audio/wav')},timeout=60)
    res.raise_for_status(); report['reference_upload']=res.json()[0]; save()
for i,t in enumerate(texts):
    row=next((r for r in report['segments'] if r['index']==i),None)
    if row and row['status']=='completed':continue
    if row:raise RuntimeError('Existing generation needs inspection; do not duplicate')
    row={'index':i,'text':t,'status':'submitting'};report['segments'].append(row);save()
    try:
        data=['Voice Cloning (声音克隆)','sherpa-onnx-zipvoice-distill-int8-zh-en-emilia|Chinese+English voice cloning',t,'0',1,{'path':report['reference_upload'],'meta':{'_type':'gradio.FileData'}},None,'',preview['text']]
        res=requests.post(BASE+'/gradio_api/call/process_voice_clone',json={'data':data},timeout=30);res.raise_for_status()
        row.update(event_id=res.json()['event_id'],status='queued');save();print(json.dumps({'queued':i,'id':row['event_id']}),flush=True)
        with requests.get(BASE+'/gradio_api/call/process_voice_clone/'+row['event_id'],stream=True,timeout=(30,180)) as stream:
            stream.raise_for_status(); event=None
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
                        seconds=w.getnframes()/24000;assert 1<seconds<30
                    row.update(status='completed',duration=seconds,sample_rate=24000);save();print(json.dumps({'completed':i,'seconds':seconds}),flush=True);break
        if row['status']!='completed':raise RuntimeError('No completed event')
    except Exception as e:
        row.update(status='failed',error=str(e));save();raise
report['status']='completed';save()
