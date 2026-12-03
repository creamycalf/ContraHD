'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const Kernel=require('../pc-app/native-projectile-v089.js');const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v089'),rom=fs.readFileSync(path.join(R,'private/local-game.nes')),kernel=new Kernel(jsnes,rom,ContraJP.loadJapan);
const cases=[];let compared=0;
for(const location of [0,1,128])for(const vertical of [0,1])for(let type=1;type<=5;type++)for(let aim=0;aim<10;aim++){
 let a=new Uint8Array(2048),b=new Uint8Array(2048);a[0x40]=location;a[0x41]=vertical;a[0x388]=type;a[0x3c8]=a[0x478]=128;a[0x3b8]=a[0x488]=120;a[0x438]=type===5?0:1;a[0x418]=20;a[0x408]=3;a[0x3f8]=255;a[0x3e8]=128;a[0x3d8]=192;a[0x428]=aim;a[0x458]=1;a[0x468]=17;a[0x488]=120;b.set(a);
 let x=400,y=120,centerX=400,centerY=120;
 for(let frame=0;frame<12;frame++){
  const p=kernel.execute(a,0),q=kernel.execute(b,0,{world:{x:272,y:0,width:1000,height:240},x,y,centerX,centerY});
  assert.equal(q.active,p.active,`alive ${location}/${vertical}/${type}/${aim}/${frame}`);assert.equal(q.x,p.x+272);assert.equal(q.y,p.y);for(let i=0;i<p.fields.length;i++)if(![5,6,...(type===3?[17,18]:type===4&&location===1?[17]:[])].includes(i))assert.equal(q.fields[i],p.fields[i],`field ${i}: ${location}/${vertical}/${type}/${aim}/${frame}`);
  Kernel.fields.forEach((address,i)=>{a[address]=p.fields[i];b[address]=q.fields[i];});x=q.x;y=q.y;centerX=q.centerX;centerY=q.centerY;compared++;if(!p.active)break;
 }
 cases.push({location,vertical,type,aim});
}
const m=new Uint8Array(2048);m[0x388]=1;m[0x438]=1;m[0x3c8]=250;m[0x3b8]=120;m[0x408]=4;
const outside=kernel.execute(m,0,{world:{x:0,y:0,width:426.75,height:240},x:400,y:120});assert.equal(outside.active,true);assert.equal(outside.x,404);assert.equal(outside.worldCulls,1);
const retired=kernel.execute(m,0,{world:{x:0,y:0,width:426.75,height:240},x:420,y:120});assert.equal(retired.active,false);
m[0x59]=128;let queried=null;const blocked=kernel.execute(m,0,{world:{x:0,y:0,width:426.75,height:240},x:400,y:120,terrain:(x,y)=>{queried={x,y};return 3;}});assert.deepEqual(queried,{x:400,y:120});assert.equal(blocked.fields[13],2);assert.equal(blocked.fields[11],6);assert.equal(blocked.worldQueries,1);
const report={passed:true,scope:'Native routine translation invariance fixtures, not game combat acceptance',cases:cases.length,pairedSteps:compared,outsideNativeWindow:{x:outside.x,active:outside.active},wideBoundaryRetirement:!retired.active,worldCollision:{query:queried,routine:blocked.fields[13],timer:blocked.fields[11]},weapons:[1,2,3,4,5],locations:[0,1,128],deliveryReady:false};fs.writeFileSync(path.join(Q,'projectile-world-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
