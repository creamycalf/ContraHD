from pathlib import Path
R=Path(__file__).resolve().parents[1]
t=(R/'tools/test-v029-recovery.cjs').read_text(encoding='utf-8').replace('ContraHD-PC-v029','ContraHD-PC-v030').replace("'verification-v029'","'verification-v030'").replace('v029-profile-','v030-profile-')
t='\n'.join(line for line in t.splitlines() if 'distantScenery' not in line and 'depth menu switch works' not in line)
anchor="  if(fault.startsWith('hd-')){"
extra='''  check(await js("!document.getElementById('depth')&&!renderer.distantScenery"),'added scenery and its settings are removed');
  check(await js("!performance.getEntriesByType('resource').some(e=>/distant-scenery-|stage-1-background\\\\.png|v027-depth/.test(e.name))"),'no rejected scenery assets or scripts are requested');
'''
t=t.replace(anchor,extra+anchor)
(R/'tools/test-v030-recovery.cjs').write_text(t,encoding='utf-8')
