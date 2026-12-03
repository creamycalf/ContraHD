from pathlib import Path
root=Path(__file__).resolve().parents[1]
s=(root/'tools/finish-v013-stage1.cjs').read_text(encoding='utf-8')
s=s.replace("'climb-21.json'","'finish-12.json'").replace('iteration<180','iteration<360').replace('f<120','f<60').replace('f<30','f<15').replace("'finish-'+iteration","'finish2-'+iteration").replace("'finish-inputs.json'","'finish2-inputs.json'").replace("seed:'climb-21'","seed:'finish-12'")
(root/'tools/finish2-v013-stage1.cjs').write_text(s,encoding='utf-8')
