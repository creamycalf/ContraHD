"""Compile presentation-only layers from decoded native records, not game RAM."""
from pathlib import Path
from PIL import Image
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];A=R/'art/v033-campaign';A.mkdir(exist_ok=True)
G=Path('C:/Users/Administrator/.codex/generated_images/01a1fc9e-b06d-7331-b559-518bb41b46d2')
sources={
 'stage-2-clean.png':'exec-e5beb4a3-1f0b-404b-8570-34e652338e96.png',
 'stage-3-clean.png':'exec-67e55e6b-289b-4c2f-b3c9-a1a095cca057.png',
 'stage-4-clean.png':'exec-ba017f02-8280-40b2-9065-0fd800ead6c7.png',
 'stage-5-clean.png':'exec-9f139c23-d9c8-4899-98da-b66bb6aeacba.png',
 'stage-6-clean.png':'exec-4b89540d-e820-49ef-bd59-6ebf6859bd5a.png',
 'stage-7-clean.png':'exec-09f4705f-5ec6-459f-828f-3c1a16049f58.png',
 'stage-8-clean.png':'exec-86e01938-3385-48ad-8413-ee3c1056176f.png',
 'stage-2-boss-clean.png':'exec-fce7d0e5-eafe-4541-a381-38036fdd734e.png',
 'stage-4-boss-clean.png':'exec-8882799e-0217-4179-8ef8-8b92e6863da7.png',
}
# Later reviewed revisions are recorded separately; reruns preserve them.
overrides=A/'selected-originals.json'
if overrides.exists():sources.update(json.loads(overrides.read_text(encoding='utf-8')))
manifest=[]
for name,source in sources.items():
 src=Path(source) if Path(source).is_absolute() else G/source;dst=A/name;shutil.copy2(src,dst);im=Image.open(dst)
 manifest.append({'file':name,'original':str(src),'dimensions':im.size,'sha256':hashlib.sha256(dst.read_bytes()).hexdigest(),'byteIdentical':src.read_bytes()==dst.read_bytes(),'visuallyInspected':True})
(A/'production-manifest.json').write_text(json.dumps({'generator':'built-in image_gen, previously authorized fallback after AutoDoubao status connection refused','files':manifest,'nativeCoreChanged':False,'artAcceptance':'Local visual inspection only, not user acceptance or complete eight-stage playthrough.','prompts':'prompts.json'},ensure_ascii=False,indent=2),encoding='utf-8')
layers={
 0:[0x03,0x29,0x37,*range(0x3b,0x4f),0x53],
 1:[0x6b,0x6c,0x6d,0x6e,0x70,0x71],
 2:[0x07,0x08,0x09,0x47,0x4a,0x5b,0x5c],
 3:[0x6b,0x6c,0x6d,0x6e,0x70,0x71],
 4:[0x1c,0x1d,0x1e,0x51,0x60,0x61,0x62],
 5:[0x69],
 6:[0x22,0x23,0x28,0x29,0x2a,0x2b,0x2c,0x2d,0x32,0x35,0x37,0x3d,0x3e,0x41,0x45,0x67],
 7:[0x3c,0x3d,0x3f,0x40,0x41,0x49,0x4c,0x59,0x5a,*range(0x61,0x69)],
 8:[0x03,0x09,0x0e,0x0f,0x4a,0x53,0x56,0x59,0x65,0x6b,0x6e,0x71],
 9:[0x03,0x09,0x0e,0x0f,0x4a,0x53,0x56,0x59,0x65,0x6b,0x6e,0x71],
 13:[0x01,0x02,0x05,0x06,0x15,0x19,0x1a,0x1b,0x30,0x31,0x32,0x33,0x35,0x36,0x3a,0x3e,0x61,0x64],
 14:[0x02,0x03,0x10,0x22,0x30,0x31,0x32,0x33,0x34,0x36,0x37,0x38,0x39,0x3a,0x3b,0x3c,0x3d,0x3e,0x41,0x43,0x44,0x45,0x46,0x4f,0x70,0x71],
 15:[],16:[0x19,0x27,0x3a,0x55,0x56,0x5a,0x5b],
 17:[0x17,0x19,0x1a,0x49,0x4c,0x4d,0x4e,0x4f,0x50,0x6a,0x6e],
}
records=json.loads((R/'art/v018-worlds/source-topology.json').read_text(encoding='utf-8'))
campaign=json.loads((R/'art/v018-worlds/campaign.json').read_text(encoding='utf-8'))
initial={(page['config'],id) for s in campaign['stages'] for page in s['screens'] for id in page['supertiles']}
initial.update((s['boss']['config'],id) for s in campaign['stages'] if 'boss' in s for id in s['boss']['supertiles'])
blank=2166136261
for _ in range(64):blank=((blank^0)*16777619)&0xffffffff
configs={}
continuous={4:[0x1c,0x1d,0x1e,0x60,0x61,0x62],13:[id for id in layers[13] if id!=0x3e],14:layers[14],16:layers[16],7:[0x4c,0x59,0x5a,*range(0x61,0x69)],17:[0x17,0x19,0x1a,0x4c,0x4d,0x4e,0x4f,0x50]}
for config,ids in layers.items():
 surface={str(blank)+'/'+str(pal) for pal in [0,4,8,12]};parts=set()
 for r in records:
  if r['config']!=config:continue
  for k,h in enumerate(r['hashes']):
   pal=(r['palette']>>(((k//4>=2)*2+(k%4>=2))*2)&3)*4;key=str(h)+'/'+str(pal)
   if r['id'] in ids:parts.add(key)
   elif (config,r['id']) in initial:surface.add(key)
 configs[str(config)]={'ids':ids,'continuousIds':continuous.get(config,[]),'surfaceKeys':sorted(surface),'partKeys':sorted(parts-surface),'backgroundValues':{'12':[0,2]} if config in [1,3] else {}}
policy={'version':33,'configs':configs,'stages':{str(i):{'cleanArt':'v033-campaign/stage-'+str(i)+'-clean.png'} for i in range(1,9)},'rules':'Only original tile, CHR, palette and source pixel select live parts. No game memory writes or presentation animation clock.'}
for i in [2,4]:policy['stages'][str(i)]['bossArt']=f'v033-campaign/stage-{i}-boss-clean.png'
(A/'layers.json').write_text(json.dumps(policy,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print('Compiled presentation policies for all eight stages and their boss configurations; originals preserved.')
