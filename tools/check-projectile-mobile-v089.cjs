'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),babel=require('./vendor/babel-standalone.cjs'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v089'),O=path.join(R,'build-cache/projectile-v089-chrome61');fs.mkdirSync(O,{recursive:true});
const load=source=>{const context={module:{exports:{}}};vm.runInNewContext(source,context);return context.module.exports;};
const classes={};for(const name of ['native-projectile-v089.js','projectile-world-v089.js']){const source=fs.readFileSync(path.join(R,'pc-app',name),'utf8'),compiled=babel.transform(source,{presets:[['env',{targets:{chrome:'61',safari:'15'},modules:false}]],sourceType:'script',comments:true}).code;fs.writeFileSync(path.join(O,name),compiled);classes[name]=load(compiled);}
const Native=require('../pc-app/native-projectile-v089.js'),Mobile=classes['native-projectile-v089.js'],rom=fs.readFileSync(path.join(R,'private/local-game.nes')),a=new Native(jsnes,rom,ContraJP.loadJapan),b=new Mobile(jsnes,rom,ContraJP.loadJapan);let steps=0;
for(const location of [0,1,128])for(let type=1;type<=5;type++){
 const m=new Uint8Array(2048);m[0x40]=location;m[0x388]=type;m[0x438]=type===5?0:1;m[0x418]=8;m[0x3c8]=m[0x478]=128;m[0x3b8]=m[0x488]=120;m[0x408]=2;m[0x3f8]=255;m[0x3e8]=128;m[0x3d8]=64;m[0x428]=3;m[0x468]=15;
 let x=300,y=120,centerX=300,centerY=120;
 for(let f=0;f<60;f++){
  const options={world:{x:0,y:0,width:800,height:240},x,y,centerX,centerY,terrain:()=>0},p=a.execute(m,0,options),q=b.execute(m,0,options);assert.equal(JSON.stringify(q),JSON.stringify(p));Native.fields.forEach((address,i)=>m[address]=p.fields[i]);x=p.x;y=p.y;centerX=p.centerX;centerY=p.centerY;steps++;if(!p.active)break;
 }
}
const Pool=classes['projectile-world-v089.js'],pool=new Pool(b),m=new Uint8Array(2048);m[0x388]=1;m[0x438]=1;m[0x3c8]=248;m[0x3b8]=120;m[0x408]=4;pool.spawn(0,m,{x:0,y:0});for(let i=0;i<16;i++)pool.advance(m,{x:0,y:0,width:426.75,height:240},()=>0);assert.equal(pool.slots.get(0).x,312);const resumed=new Pool(b);resumed.restore(JSON.parse(JSON.stringify(pool.snapshot())));assert.equal(JSON.stringify(resumed.snapshot()),JSON.stringify(pool.snapshot()));
const report={passed:true,target:'Chrome61/Safari15 syntax',babel:babel.version,matchedWorldSteps:steps,compiledPoolContinuesBeyond255:true,compiledPoolSnapshotRestore:true,apkBuilt:false,deviceTested:false};fs.writeFileSync(path.join(Q,'projectile-mobile-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
