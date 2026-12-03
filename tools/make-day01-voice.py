from pathlib import Path
import asyncio,json,edge_tts
ROOT=Path(__file__).resolve().parents[1];folder=ROOT/'video/day01';dest=folder/'voice';dest.mkdir(exist_ok=True)
config=json.loads((folder/'narration.json').read_text(encoding='utf-8'))
async def main():
 for i,segment in enumerate(config['segments']):
  if (dest/f'{i:02}.mp3').exists():continue
  tts=edge_tts.Communicate(segment['text'],config['voice'],rate=config['rate'],pitch=config['pitch'],boundary='WordBoundary')
  timing=[]
  with (dest/f'{i:02}.mp3').open('wb') as file:
   async for part in tts.stream():
    if part['type']=='audio':file.write(part['data'])
    elif part['type']=='WordBoundary':timing.append({k:v for k,v in part.items() if k!='type'})
  (dest/f'{i:02}.json').write_text(json.dumps(timing,ensure_ascii=False,indent=2),encoding='utf-8')
  print(json.dumps({'segment':i,'bytes':(dest/f'{i:02}.mp3').stat().st_size}),flush=True)
asyncio.run(main())
