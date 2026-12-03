from pathlib import Path
import os,json,subprocess,time
R=Path(__file__).resolve().parents[1];O=R/'video/eight-clear-v072/source';env=os.environ.copy();env['ELECTRON_RUN_AS_NODE']='1'
def run(tool,args,name):
 with (O/(name+'-stdout.log')).open('w')as out,(O/(name+'-stderr.log')).open('w')as err:
  subprocess.run([str(R/'pc-runtime/electron.exe'),str(R/'tools'/tool),*args],cwd=R,env=env,stdout=out,stderr=err,creationflags=subprocess.CREATE_NO_WINDOW,check=True,timeout=900)
def state():
 j=json.loads((O/'guided6.json').read_text());m=j['state']['cpu']['mem'];return j,m,m[0x64]*256+m[0x65]+m[0x334]
for i in range(10):
 j,m,p=state();print('ROUND',i,p,m[0x64],m[0x32],flush=True)
 if m[0x64]>=12 or m[0x30]!=5:break
 run('phase-energy-v072.cjs',[],f'energy-auto-phase-{i}')
 j,m,p2=state()
 if m[0x64]>=12 or m[0x30]!=5:break
 run('escape-energy-v072.cjs',[],f'energy-auto-escape-{i}')
 j,m,p3=state()
 if p3<=p and p2<=p:raise RuntimeError('No further controller-route progress; inspect native checkpoint')
j,m,p=state()
if m[0x64]<12 and m[0x30]==5:raise RuntimeError('Energy route incomplete')
run('finish-boss-v072.cjs',['--stage=6'],'energy-auto-boss')
j=json.loads((O/'clear6.json').read_text());assert j['completed'];print('COMPLETE',len(j['inputs']),j['final'],flush=True)
