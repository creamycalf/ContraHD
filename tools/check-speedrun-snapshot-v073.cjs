const c=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),n=c.core(),a=c.core(),j=JSON.parse(c.fs.readFileSync(c.path.join(c.O,'clear3.json')));
ContraJP.restoreState(n,structuredClone(j.state));ContraJP.restoreState(a,snapshot(n));
for(let f=0;f<100;f++){const h=[4,7,...(f<3?[0]:[]),...(f%2===0?[1]:[])];c.step(n,h);c.step(a,h);if(JSON.stringify(n.toJSON())!==JSON.stringify(a.toJSON()))throw Error('Mismatch '+f);}
console.log('100 native frames identical');
