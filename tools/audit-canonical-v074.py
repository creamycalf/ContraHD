from pathlib import Path
R=Path(__file__).resolve().parents[1];p=R/'tools/prepare-pipelines-v074.py';s=p.read_text('utf8')
# Compare the same public serialized format used by saved route files.
# Tile.toJSON deliberately serializes only persistent pix/opaque fields.
if 'storedState(value)' in s or 'complete serialized native save-state' in s:
 print('Canonical serialization is already configured.');raise SystemExit(0)
a=s.index('s=s.replace("function differences(');b=s.index("(R/'tools/audit-speedrun-v074.cjs')",a)
s=s[:a]+'''s=s.replace('differences(n.toJSON(),seed)', 'differences(JSON.parse(JSON.stringify(n.toJSON())),seed)')
s=s.replace('const state=n.toJSON(),diff=', 'const state=JSON.parse(JSON.stringify(n.toJSON())),diff=')
s=s.replace("continuousCampaign:true,normalInitialLives:3,", "continuousCampaign:true,normalInitialLives:3,stateComparison:'complete serialized native save-state, including CPU/PPU/APU/mapper/controllers',")
s=s.replace("fs.writeFileSync(path.join(O,`audio-native-gain-${stage}.json`),JSON.stringify(row));", "fs.writeFileSync(path.join(O,`audio-native-gain-${stage}.json.tmp`),JSON.stringify(row));fs.renameSync(path.join(O,`audio-native-gain-${stage}.json.tmp`),path.join(O,`audio-native-gain-${stage}.json`));")
'''+s[b:]
p.write_text(s,encoding='utf8')
