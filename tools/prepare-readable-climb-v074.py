from pathlib import Path
R=Path(__file__).resolve().parents[1]
helper="const O=path.join(R,'video/eight-speedrun-v074/source');function save(stage,n,inputs,extra={}){const m=n.cpu.mem,j={stage,completed:m[0x30]===stage,inputs,controllerOnly:true,state:n.toJSON(),final:{stage:m[0x30],routine:m[0x2c],screen:m[0x64],x:m[0x334],y:m[0x31a],reserves:m[0x32],over:m[0x38]},...extra};fs.writeFileSync(path.join(O,'clear'+stage+'.json'),JSON.stringify(j));return j;}\n"
s=(R/'tools/speedrun-waterfall-v073.cjs').read_text('utf8')
s=s.replace('{fs,path,O,core,step,enemies,save,movie,refs}','{fs,path,R,core,step,enemies,movie,refs}')
s=s.replace('const n=core(),previous=',helper+'const n=core(),previous=',1)
s=s.replace('if(m[0x64]>=8||m[0x30]!==2)break;','if(progress(m)>=1940||m[0x64]>=8||m[0x30]!==2)break;')
a=s.index('if(n.cpu.mem[0x64]>=8){');b=s.index("console.log('FINAL'",a);s=s[:a]+s[b:]
(R/'tools/readable-waterfall-v074.cjs').write_text(s,encoding='utf8')
s=(R/'tools/speedrun-waterfall-combat-v073.cjs').read_text('utf8')
s=s.replace('{fs,path,O,core,step,enemies,save}','{fs,path,R,core,step,enemies}')
s=s.replace(",snapshot=require('./speedrun-snapshot-v073.cjs'),n=core()", ",snapshot=require('./speedrun-snapshot-v073.cjs');"+helper+"const n=core()",1)
(R/'tools/readable-waterfall-combat-v074.cjs').write_text(s,encoding='utf8')
s=(R/'tools/speedrun-waterfall-beam-v073.cjs').read_text('utf8')
s=s.replace('{fs,path,O,core,step,save}','{fs,path,R,core,step}')
s=s.replace("const route=",helper+"const route=",1)
(R/'tools/readable-waterfall-beam-v074.cjs').write_text(s,encoding='utf8')
print('Prepared native climb and Boss controller planning tools.')
