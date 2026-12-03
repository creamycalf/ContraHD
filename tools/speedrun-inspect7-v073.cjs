const {fs,path,O,core,step,movie,refs,enemies}=require('./speedrun-core-v073.cjs');
const n=core(),r=JSON.parse(fs.readFileSync(path.join(O,'hangar-forward-checkpoint.json'))),seed=JSON.parse(fs.readFileSync(path.join(O,'clear7-seed.json')));
ContraJP.restoreState(n,seed);
const rew=Number(process.argv[2]||0);if(!rew)ContraJP.restoreState(n,r.state);else for(const h of r.inputs.slice(0,r.inputs.length-rew))step(n,h);
step(n,[]);let pixels=n.ppu.buffer;
const out=Buffer.alloc(256*240*3);for(let i=0;i<256*240;i++){out[i*3]=pixels[i]&255;out[i*3+1]=(pixels[i]>>8)&255;out[i*3+2]=(pixels[i]>>16)&255;}
fs.writeFileSync(path.join(O,'hangar-view.ppm'),Buffer.concat([Buffer.from('P6\n256 240\n255\n'),out]));
const m=n.cpu.mem,p=m=>m[0x64]*256+m[0x65]+m[0x334];console.log('ACTUAL',r.inputs.length-rew,p(m),m[0x31a],m[0xc6],enemies(n));
for(let f=24639;f<28800;f++){const a=refs(f);if(Math.abs(p(a)-p(m))<3)console.log('REF',f,f-24639,p(a),a[0x31a],a[0xa0],a[0xa4],a[0xc6],movie[f]);}
