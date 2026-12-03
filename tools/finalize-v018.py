from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];O=R/'verification-v018';G=R/'dist/ContraHD-PC-v018/resources/app/game';read=lambda p:json.loads(p.read_text(encoding='utf-8'));sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
reports={n:read(O/(n+'-report.json'))for n in ['stage1','campaign','transitions','assets']}
assert all(r['passed']for r in reports.values());assert read(O/'review-smoke.json')['passed']
files=['pc-app/game.js','pc-app/index.html','pc-app/campaign-whole-v018.js','pc-app/campaign-actors-v018.js','pc-app/campaign-presentation-v018.js','HANDOFF.md','AGENTS.md']
files.extend(str(p.relative_to(R)).replace('\\','/')for p in (R/'art/v018-worlds').rglob('*')if p.is_file())
identical=all((R/f).read_bytes()==(G/f).read_bytes()for f in files);assert identical
build=read(R/'dist/build-v018.json');archive=Path(build['zip']);assert sha(archive)==build['sha256']
with zipfile.ZipFile(archive)as z:assert z.testzip()is None
smoke=O/'packaged-smoke-final';assert(smoke/'pc-window.png').is_file()and not(smoke/'error.txt').exists()
report=dict(kind='v018-complete-map-integration-preview',passed=True,build=build,paired_frames=sum(reports[n]['frames']for n in ['stage1','campaign','transitions']),asset_checks=len(reports['assets']['checks']),packaged_files_identical=identical,packaged_files_checked=len(files),zip_crc_passed=True,packaged_startup_passed=True,offline_review_cases=len(read(O/'review-smoke.json')['cases']),full_campaign_clear=False,geometry_accepted=False,remaining=['native resolution and local ledge/corner registration review','unobserved boss/room states','remaining JP cinematics and two-player acceptance'])
(O/'delivery.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps({k:v for k,v in report.items()if k not in ['build','remaining']},indent=2))
