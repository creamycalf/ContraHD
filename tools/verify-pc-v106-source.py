"""Compare delivered runtime/art against workspace and preserve old archive hashes."""
from pathlib import Path
import hashlib, json
R=Path(__file__).resolve().parents[1]
G=R/'dist/ContraHD-PC-v106-Release/resources/app/game'
sha=lambda p:hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
checks=[]
oldGame=R/'dist/ContraHD-PC-v104-Adaptive-Test/resources/app/game'
packagingMetadata={ 'art/v032-combat/production-manifest.json', 'art/v060-music/manifest.json', 'art/v077-app-icon/provenance.json' }
def approvedMetadata(source,package,relative):
    a=json.loads(source.read_text(encoding='utf8'));b=json.loads(package.read_text(encoding='utf8'))
    if relative=='art/v032-combat/production-manifest.json':
        a.pop('promptFile',None);a.get('cleanPlate',{}).pop('promptFile',None)
    elif relative=='art/v077-app-icon/provenance.json':a.pop('prompt',None)
    elif relative=='art/v060-music/manifest.json':
        for q in [*a['tracks'],*a['cues'].values()]:q['file']=Path(q['file']).stem+'.m4a'
        for q in [*b['tracks'],*b['cues'].values()]:
            asset=package.parent/q['file'];assert asset.is_file() and sha(asset)==sha(oldGame/asset.relative_to(G))
    return a==b and sha(package)==sha(oldGame/relative)
for p in (R/'pc-app').iterdir():
    if p.is_file() and p.suffix in ('.js','.css'):
        checks.append({'file':p.relative_to(R).as_posix(),'matches':sha(p)==sha(G/p.relative_to(R))})
for p in (G/'art').rglob('*'):
    source=R/p.relative_to(G)
    if p.is_file() and source.is_file():
        relative=p.relative_to(G).as_posix()
        normalized=relative in packagingMetadata
        checks.append({'file':relative,'matches':approvedMetadata(source,p,relative) if normalized else sha(p)==sha(source),'retainedV104PackagingMetadata':normalized})
p=Path('playtest/jp-core.js')
checks.append({'file':p.as_posix(),'matches':sha(R/p)==sha(G/p)})
old={
'ContraHD-PC-v100-Art-Test-20261208.zip':'fb47342d5e5bd31fb89719d20c16ebac163eda8ef3a38375083e62e9dac865c8',
'ContraHD-PC-v101-Widescreen-Test-20261208.zip':'6c8b7f6b1e93b21af04c73d95d5619b78226f54824128550a404a7f73477ef8c',
'ContraHD-PC-v102-World-Test-20261208.zip':'dd3f2fe1ed2b1602458d244437081f05db80216101bd143f9c0430806db0587d',
'ContraHD-PC-v103-Environment-Test-20261208.zip':'f324907ab28a6d6841ea25f0a85312e49bc37c1c3421d77ee1c892603eb71816',
'ContraHD-PC-v104-Adaptive-Test-20261208.zip':'a8bd11d4700cf9c1ad6b86293c7b8fbb47b2a3a5e19c043dc3f1125450d9f1a1'}
archives=[]
for name,expected in old.items():
    p=R/'dist'/name
    if not p.exists():
        matches=list((R/'dist').glob(name.replace('Art-Test','*')))
        assert len(matches)==1,(name,matches)
        p=matches[0]
    actual=sha(p);archives.append({'file':p.name,'sha256':actual,'unchanged':actual==expected})
result={'passed':all(x['matches'] for x in checks) and all(x['unchanged'] for x in archives),'compared':len(checks),'files':checks,'oldArchives':archives}
(R/'docs/PC_V106_SOURCE_CHECK.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({k:v for k,v in result.items() if k!='files'},ensure_ascii=False),flush=True)
assert result['passed'],[x for x in checks if not x['matches']]
